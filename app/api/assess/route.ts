import { getTopic } from "@/lib/topics";

const SARVAM = "https://api.sarvam.ai";
const MAX_PARTS = 4; // Sarvam sync speech to text takes 30 seconds at most, so the browser sends 25 second parts (1:30 in all)
const MAX_PART_BYTES = 2 * 1024 * 1024;

// ponytail: in-memory limit per server instance, move to a shared store (Upstash, Vercel KV) if the key gets abused
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 30;
};

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const key = process.env.SARVAM_SUBSCRIPTION_KEY;
  if (!key) return fail(503, "Assessment is not set up on this server yet.");

  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return fail(403, "Not allowed.");
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")) return fail(429, "You reached the limit of 30 answers an hour. Try again later.");

  const form = await req.formData();
  const parts = form.getAll("audio").filter((p): p is File => p instanceof Blob && p.size > 0);
  const q = getTopic(String(form.get("topic")))?.questions.find((x) => x.id === form.get("id"));
  if (!q) return fail(400, "Unknown question.");
  if (!parts.length) return fail(400, "No audio received.");
  if (parts.length > MAX_PARTS || parts.some((p) => p.size > MAX_PART_BYTES)) return fail(413, "The recording is too long.");

  // 1. Speech to text, all parts at once
  const texts = await Promise.all(parts.map(async (part) => {
    const stt = new FormData();
    // Sarvam rejects codec suffixes such as "audio/webm;codecs=opus", so send the bare type
    stt.append("file", new Blob([part], { type: part.type.split(";")[0] || "audio/webm" }), part.name || "answer.webm");
    stt.append("model", "saaras:v4");
    stt.append("mode", "transcribe");
    stt.append("language_code", "unknown");
    const res = await fetch(`${SARVAM}/speech-to-text`, { method: "POST", headers: { "api-subscription-key": key }, body: stt });
    if (!res.ok) {
      console.error("sarvam stt", res.status, await res.text());
      return null;
    }
    return String((await res.json()).transcript ?? "").trim();
  }));
  if (texts.includes(null)) return fail(502, "Could not turn your recording into text. Try again.");
  const transcript = texts.join(" ").trim();
  if (transcript.length < 3) return fail(422, "We could not hear an answer. Check your microphone and try again.");

  // 2. Score the transcript against the model answer
  const reference = [...q.a, q.code ? `Code:\n${q.code.trim()}` : ""].filter(Boolean).join("\n\n");
  const body = JSON.stringify({
    model: "sarvam-105b",
    reasoning_effort: "medium",
    temperature: 0,
    seed: 7,
    max_tokens: 4000,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "assessment",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["score", "summary", "good", "missing", "tip"],
          properties: {
            score: { type: "integer", minimum: 0, maximum: 10 },
            summary: { type: "string" },
            good: { type: "array", items: { type: "string" }, maxItems: 3 },
            missing: { type: "array", items: { type: "string" }, maxItems: 3 },
            tip: { type: "string" },
          },
        },
      },
    },
    messages: [
      {
        role: "system",
        content: [
          "You are a friendly senior .NET interviewer. Score a spoken interview answer against a reference answer.",
          "The answer was spoken and turned into text, so ignore filler words, grammar and small transcription errors. Judge only the ideas.",
          "Scoring: 0 to 3 wrong or off topic, 4 to 5 partly right with big gaps, 6 to 7 right but missing key points, 8 to 9 clear and correct with the key points, 10 excellent. Nobody needs every detail of the reference to score 8.",
          "Write to the candidate as \"you\", never \"the candidate\". Use short, simple English.",
          "summary: one full sentence on how the answer went overall.",
          "good: up to 3 points the answer actually said and got right. Only list what is in the spoken answer.",
          "missing: up to 3 important points from the reference that the answer left out or got wrong. Never repeat a point from good. Skip small details.",
          "tip: one sentence on how to make this answer stronger in a real interview.",
        ].join("\n"),
      },
      { role: "user", content: `Question:\n${q.q}\n\nReference answer:\n${reference}\n\nCandidate's spoken answer:\n${transcript}` },
    ],
  });

  // The model now and then returns an empty or broken reply, so try twice before giving up
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`${SARVAM}/v1/chat/completions`, {
      method: "POST",
      headers: { "api-subscription-key": key, "Content-Type": "application/json" },
      body,
    });
    if (!res.ok) {
      console.error("sarvam chat", res.status, await res.text());
      continue;
    }
    const content: string = (await res.json()).choices?.[0]?.message?.content ?? "";
    try {
      const r = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
      if (typeof r.summary !== "string" || !r.summary.trim()) throw new Error("empty");
      const list = (v: unknown) => (Array.isArray(v) ? v.map(String).slice(0, 3) : []);
      return Response.json({
        transcript,
        score: Math.max(0, Math.min(10, Math.round(Number(r.score) || 0))),
        summary: r.summary.trim(),
        good: list(r.good),
        missing: list(r.missing),
        tip: String(r.tip ?? ""),
      });
    } catch {
      console.error("sarvam chat bad reply", JSON.stringify(content).slice(0, 300));
    }
  }
  return fail(502, "Could not score your answer. Try again.");
}
