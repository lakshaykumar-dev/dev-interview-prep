export const LEVELS = ["Basic", "Intermediate", "Advanced"] as const;
export type Level = (typeof LEVELS)[number];

export type Question = {
  id: string; // url safe slug, unique inside its topic
  level: Level;
  q: string;
  a: string[]; // one entry per paragraph
  code?: string;
  example?: string; // a short real world example or analogy
  followUps?: { q: string; a: string }[]; // what an interviewer may ask next
};
