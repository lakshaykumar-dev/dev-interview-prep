import { Suspense } from "react";
import { TOPICS } from "@/lib/topics";
import Reels from "./Reels";

export const metadata = {
  title: "Reel mode",
  description: "Swipe through interview questions one at a time, full screen.",
};

// ponytail: ships every question to this page (a few hundred KB). Split per topic if the content grows a lot.
export default function ReelsPage() {
  return (
    <Suspense fallback={<div className="reels-shell" />}>
      <Reels topics={TOPICS} />
    </Suspense>
  );
}
