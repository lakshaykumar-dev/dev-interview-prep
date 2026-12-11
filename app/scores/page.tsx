import { TOPICS } from "@/lib/topics";
import ScoreHistory from "./ScoreHistory";

export const metadata = {
  title: "My scores",
  description: "Your spoken answer scores and how they change over time.",
};

export default function ScoresPage() {
  const titles = Object.fromEntries(TOPICS.map((t) => [t.slug, t.title]));
  return <ScoreHistory titles={titles} />;
}
