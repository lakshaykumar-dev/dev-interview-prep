// The topic and question you looked at last, kept on this device so the home page can offer to take you back.
// reel is set when the spot is in Reel mode: the reel url, which resumes at your card on its own.
export type LastVisit = { slug: string; title: string; mark: string; color: string; id?: string; q?: string; reel?: string; at: number };

const KEY = "last-visit";

export function readVisit(): LastVisit | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

/** Opening a topic keeps the question you had open there, unless you pass a new one. */
export function saveVisit(v: Omit<LastVisit, "at">) {
  const before = readVisit();
  const keep = !v.id && before?.slug === v.slug ? { id: before.id, q: before.q } : {};
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...v, ...keep, at: Date.now() }));
  } catch {}
}
