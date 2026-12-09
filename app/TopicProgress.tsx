"use client";

import { useLearned } from "@/lib/progress";

export default function TopicProgress({ slug, ids }: { slug: string; ids: string[] }) {
  const { learned } = useLearned();
  const done = ids.filter((id) => learned.has(`${slug}/${id}`)).length;
  const pct = Math.round((done / ids.length) * 100);

  return (
    <div className="progress">
      <div className="progress-bar"><span style={{ width: `${pct}%` }} /></div>
      <span className="progress-text">{done} of {ids.length} learned</span>
    </div>
  );
}
