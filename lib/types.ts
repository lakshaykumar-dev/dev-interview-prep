export const LEVELS = ["Basic", "Intermediate", "Advanced"] as const;
export type Level = (typeof LEVELS)[number];

export type Question = {
  id: string; // url safe slug, unique inside its topic
  level: Level;
  q: string;
  a: string[]; // one entry per paragraph
  code?: string;
};
