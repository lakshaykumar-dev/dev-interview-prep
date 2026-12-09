"use client";

import { createPortal } from "react-dom";
import { useLinkStatus } from "next/link";

// Put inside a Link. While that link is loading, a thin bar runs across the top of the screen,
// so a tap always gets instant feedback even on a slow connection.
// It renders into body, because a moving card would otherwise pin a fixed bar to itself.
export default function PendingBar() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<span aria-hidden className="pending-bar" />, document.body) : null;
}
