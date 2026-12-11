import { fail, guard, transcribe } from "@/lib/sarvam";

// Mic test: a few seconds of audio in, the words Sarvam heard out. No scoring.
export async function POST(req: Request) {
  const key = guard(req, "mic-test", 20);
  if (key instanceof Response) return key;

  const audio = (await req.formData()).get("audio");
  if (!(audio instanceof Blob) || audio.size === 0) return fail(400, "No audio received.");
  if (audio.size > 1024 * 1024) return fail(413, "The recording is too long.");

  const transcript = await transcribe(audio, key, "en-IN");
  if (transcript === null) return fail(502, "Sarvam AI could not process the recording. Try again.");
  return Response.json({ transcript });
}
