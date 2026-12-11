import { getTopic } from "@/lib/topics";
import { MODELS, chat, fail, guard } from "@/lib/nim";

type Explanation = { overview: string; steps: { from: number; to: number; explain: string }[] };

// The code never changes between deploys, so each explanation is made once per server instance
// ponytail: in-memory cache, move to Vercel KV or prebuilt JSON if cold starts make it miss too often
const cache = new Map<string, Explanation>();

// Explains the code of one question, line by line. The browser sends only the question id,
// so this route can't be used as a free chat proxy for any code.
export async function POST(req: Request) {
  const key = guard(req, "explain", 40);
  if (key instanceof Response) return key;

  const { topic, id } = await req.json().catch(() => ({}));
  const t = getTopic(String(topic));
  const q = t?.group === "Coding Problems" ? t.questions.find((x) => x.id === id) : undefined;
  if (!q?.code) return fail(400, "This question has no code to explain.");
  const cacheKey = `${topic}/${id}`;
  const hit = cache.get(cacheKey);
  if (hit) return Response.json(hit);

  const lines = q.code.trim().split("\n");
  const numbered = lines.map((l, i) => `${i + 1}| ${l}`).join("\n");
  const options = {
    max_tokens: 4000,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "explanation",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["overview", "steps"],
          properties: {
            overview: { type: "string" },
            steps: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["from", "to", "explain"],
                properties: { from: { type: "integer" }, to: { type: "integer" }, explain: { type: "string" } },
              },
            },
          },
        },
      },
    },
  };
  const messages = [
    {
      role: "system",
      content: [
        "You explain code to a developer who is preparing for interviews and finds this code hard to follow.",
        "The code comes with line numbers. Walk through it in order, top to bottom.",
        "Make one step per line, or per small group of lines that belong together, like a short if block. Skip blank lines and lines with only a brace.",
        "For each step give from and to, the first and last line number it covers, and explain in one or two short sentences what happens there and why. Use real values when it helps, like 'i starts at 0'.",
        "overview: two short sentences on what the whole code does. If it is an algorithm, add its time and space complexity.",
        "Write to the reader as \"you\". Use short, simple English and no markdown.",
      ].join("\n"),
    },
    { role: "user", content: `Interview question:\n${q.q}\n\nCode:\n${numbered}` },
  ];

  for (let attempt = 0; attempt < 3; attempt++) {
    const content = await chat(key, MODELS.score, messages, options);
    if (content === null) continue;
    try {
      const r = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
      const steps = (Array.isArray(r.steps) ? r.steps : [])
        .map((s: { from: unknown; to: unknown; explain: unknown }) => ({ from: Number(s.from), to: Number(s.to), explain: String(s.explain ?? "").trim() }))
        .filter((s: Explanation["steps"][number]) => s.explain && s.from >= 1 && s.to >= s.from && s.to <= lines.length)
        .sort((a: Explanation["steps"][number], b: Explanation["steps"][number]) => a.from - b.from);
      if (!steps.length || typeof r.overview !== "string") throw new Error("empty");
      const result = { overview: r.overview.trim(), steps };
      cache.set(cacheKey, result);
      return Response.json(result);
    } catch {
      console.error("nim explain bad reply", JSON.stringify(content).slice(0, 300));
    }
  }
  return fail(502, "Could not explain this code right now. Try again.");
}
