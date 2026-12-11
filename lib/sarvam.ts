// Shared by the assess and mic test routes. The key stays on the server.
export const SARVAM = "https://api.sarvam.ai";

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

/** Returns the Sarvam key, or an error Response when the request should stop here. */
export function guard(req: Request, name: string, perHour: number): string | Response {
  const key = process.env.SARVAM_KEY;
  if (!key) return fail(503, "Speech scoring is not set up on this server yet.");
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return fail(403, "Not allowed.");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(`${name}:${ip}`, perHour)) return fail(429, `You reached the limit of ${perHour} tries an hour. Try again later.`);
  return key;
}

/** Speech to text for one file of 30 seconds or less. Returns null when Sarvam fails. */
export async function transcribe(part: Blob, key: string, language = "unknown") {
  const stt = new FormData();
  // Sarvam rejects codec suffixes such as "audio/webm;codecs=opus", so send the bare type
  stt.append("file", new Blob([part], { type: part.type.split(";")[0] || "audio/webm" }), part instanceof File && part.name ? part.name : "audio.webm");
  stt.append("model", "saaras:v4");
  stt.append("mode", "transcribe");
  stt.append("language_code", language);
  const res = await fetch(`${SARVAM}/speech-to-text`, { method: "POST", headers: { "api-subscription-key": key }, body: stt });
  if (!res.ok) {
    console.error("sarvam stt", res.status, await res.text());
    return null;
  }
  return String((await res.json()).transcript ?? "").trim();
}
