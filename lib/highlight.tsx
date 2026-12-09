export const wordsOf = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True when the word appears as a whole word, not inside a longer one. */
export const hasWholeWord = (text: string, word: string) => new RegExp(`\\b${escape(word)}\\b`, "i").test(text);

/** Wraps every searched word in <mark>. */
export function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.map(escape).join("|")})`, "gi"));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</>;
}

/** A short piece of text around the first searched word. */
export function snippet(text: string, words: string[], size = 130) {
  const lower = text.toLowerCase();
  const at = Math.min(...words.map((w) => lower.indexOf(w)).filter((i) => i >= 0));
  if (!Number.isFinite(at)) return text.slice(0, size) + (text.length > size ? "…" : "");
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, at - 40)) + 1);
  const end = Math.min(text.length, start + size);
  return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}
