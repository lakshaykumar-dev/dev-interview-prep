"use client";

import { useLearned } from "@/lib/progress";

/** Progress bar for a set of "topic/id" keys. */
export default function TopicProgress({ keys }: { keys: string[] }) {
  const { learned } = useLearned();
  const done = keys.filter((k) => learned.has(k)).length;
  const pct = Math.round((done / keys.length) * 100);

  return (
    <div className="progress">
      <div className="progress-bar"><span style={{ width: `${pct}%` }} /></div>
      <span className="progress-text">{done} of {keys.length} learned</span>
    </div>
  );
}
