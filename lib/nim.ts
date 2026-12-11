// Shared by the assess and mic test routes. Talks to NVIDIA NIM. The key stays on the server.
const NIM = "https://integrate.api.nvidia.com/v1/chat/completions";
export const MODELS = {
  listen: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", // audio in, text out
  score: "nvidia/nemotron-3-ultra-550b-a55b",
};

export const fail = (status: number, error: string) => Response.json({ error }, { status });

// ponytail: in-memory limit per server instance, move to a shared store (Upstash, Vercel KV) if the key gets abused
const hits = new Map<string, number[]>();
const limited = (bucket: string, max: number) => {
  const now = Date.now();
  const recent = (hits.get(bucket) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  hits.set(bucket, recent);
  return recent.length > max;
};

/** Returns the NVIDIA key, or an error Response when the request should stop here. */
export function guard(req: Request, name: string, perHour: number): string | Response {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return fail(503, "Speech scoring is not set up on this server yet.");
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return fail(403, "Not allowed.");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(`${name}:${ip}`, perHour)) return fail(429, `You reached the limit of ${perHour} tries an hour. Try again later.`);
  return key;
}

/** One chat completion. Returns the reply text, or null when NIM fails. */
export async function chat(key: string, model: string, messages: unknown[], extra: Record<string, unknown> = {}) {
  // A call now and then hangs on NVIDIA's side, so give up after 25 seconds and let the caller retry
  const res = await fetch(NIM, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, temperature: 0, max_tokens: 2048, chat_template_kwargs: { enable_thinking: false }, ...extra }),
    signal: AbortSignal.timeout(25_000),
  }).catch((e) => {
    console.error("nim", model, String(e));
    return null;
  });
  if (!res) return null;
  if (!res.ok) {
    console.error("nim", model, res.status, (await res.text()).slice(0, 300));
    return null;
  }
  return String((await res.json()).choices?.[0]?.message?.content ?? "").trim();
}

/** Speech to text for a WAV file. The hint names the topic so technical words are not misheard. */
export async function transcribe(wav: Blob, key: string, hint: string) {
  const data = Buffer.from(await wav.arrayBuffer()).toString("base64");
  const text = await chat(key, MODELS.listen, [{
    role: "user",
    content: [
      { type: "text", text: `${hint} Transcribe the audio word for word, using the correct technical terms. Output only the transcript. If nobody speaks, output nothing.` },
      { type: "input_audio", input_audio: { data, format: "wav" } },
    ],
  }]);
  return text === null ? null : text.replace(/^["']|["']$/g, "").trim();
}
