"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { readVisit } from "@/lib/lastVisit";
import TopicMark from "./TopicMark";

const ago = (ms: number) => {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const min = Math.round((Date.now() - ms) / 60000);
  if (min < 60) return min < 2 ? "just now" : rtf.format(-min, "minute");
  const h = Math.round(min / 60);
  return h < 24 ? rtf.format(-h, "hour") : rtf.format(-Math.round(h / 24), "day");
};

/** On the home page: "Continue where you left off?" with the last topic and question you opened. */
export default function ContinueCard() {
  // The raw string keeps the snapshot stable between renders. Nothing shows on the server.
  const raw = useSyncExternalStore(() => () => {}, () => localStorage.getItem("last-visit"), () => null);
  const [hidden, setHidden] = useState(false);
  const v = raw ? readVisit() : null;
  if (!v || hidden) return null;

  return (
    <section className="continue" aria-labelledby="continue-title">
      <TopicMark mark={v.mark} color={v.color} size={44} />
      <div className="continue-main">
        <p className="continue-label">Welcome back. Continue where you left off?</p>
        <h2 id="continue-title">{v.reel ? `Reel mode, ${v.title}` : v.title}</h2>
        {v.q && <p className="continue-q">{v.q}</p>}
        <p className="continue-time">{ago(v.at)}</p>
      </div>
      <div className="continue-actions">
        <Link href={v.reel ?? `/${v.slug}${v.id ? `#${v.id}` : ""}`} className="btn btn-primary">Yes, take me back</Link>
        <button className="btn" onClick={() => setHidden(true)}>Not now</button>
      </div>
    </section>
  );
}
