import { getTopic } from "@/lib/topics";
import { MODELS, chat, fail, guard, transcribe } from "@/lib/nim";

const MAX_BYTES = 4 * 1024 * 1024; // 1:30 of 16 kHz mono WAV is about 2.9 MB

export async function POST(req: Request) {
  const key = guard(req, "assess", 30);
  if (key instanceof Response) return key;

  const form = await req.formData();
  const audio = form.get("audio");
  const q = getTopic(String(form.get("topic")))?.questions.find((x) => x.id === form.get("id"));
  if (!q) return fail(400, "Unknown question.");
  if (!(audio instanceof Blob) || audio.size === 0) return fail(400, "No audio received.");
  if (audio.size > MAX_BYTES) return fail(413, "The recording is too long.");

  // 1. Speech to text
  // The hint names the topic, not the question, or silence comes back as the question read out
  const topic = getTopic(String(form.get("topic")))!;
  const transcript = await transcribe(audio, key, `The speaker answers a .NET interview question about ${topic.title}.`);
  if (transcript === null) return fail(502, "Could not turn your recording into text. Try again.");
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  // Silence sometimes comes back as one stray word, so a real answer needs at least 3 words
  if (transcript.split(/\s+/).length < 3 || plain(transcript) === plain(q.q)) return fail(422, "We could not hear an answer. Check your microphone and try again.");

  // 2. Score the transcript against the model answer
  const reference = [...q.a, q.code ? `Code:\n${q.code.trim()}` : ""].filter(Boolean).join("\n\n");
  const options = {
    seed: 7,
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
  };
  const messages = [
    {
      role: "system",
      content: [
        "You are a friendly senior .NET interviewer. Score a spoken interview answer against a reference answer.",
        "The answer was spoken and turned into text, so ignore filler words, grammar and small transcription errors. Judge only the ideas.",
        "Scoring: 0 to 3 wrong or off topic, 4 to 5 partly right with big gaps, 6 to 7 right but missing key points, 8 to 9 clear and correct with the key points, 10 excellent. Nobody needs every detail of the reference to score 8.",
        "Write to the candidate as \"you\", never \"the candidate\". Use short, simple English.",
        "summary: one full sentence on how the answer went overall.",
        "If the spoken answer is empty, in another language, or does not try to answer the question, give score 0 and leave good empty.",
        "good: up to 3 points the answer actually said and got right. Only list what is in the spoken answer, never copy points from the reference.",
        "missing: up to 3 important points from the reference that the answer left out or got wrong. Never repeat a point from good. Skip small details.",
        "tip: one sentence on how to make this answer stronger in a real interview.",
      ].join("\n"),
    },
    { role: "user", content: `Question:\n${q.q}\n\nReference answer:\n${reference}\n\nCandidate's spoken answer:\n${transcript}` },
  ];

  // The model now and then returns an empty or broken reply, so try three times before giving up
  for (let attempt = 0; attempt < 3; attempt++) {
    const content = await chat(key, MODELS.score, messages, options);
    if (content === null) continue;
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
      console.error("nim bad reply", JSON.stringify(content).slice(0, 300));
    }
  }
  return fail(502, "Could not score your answer. Try again.");
}
