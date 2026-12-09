"use client";

import { useEffect, useRef, useState } from "react";
import type { Question } from "@/lib/types";

type Hit = Question & { topicSlug: string; topicTitle: string };

const OPEN_SEARCH = "open-global-search";

export const openGlobalSearch = (query = "") => dispatchEvent(new CustomEvent(OPEN_SEARCH, { detail: query }));

export function OpenSearchButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return <button className={className} onClick={() => openGlobalSearch()}>{children}</button>;
}

// Header search across every topic. The question data loads only the first time you open it.
export default function GlobalSearch() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [all, setAll] = useState<Hit[] | null>(null);

  const open = (q = "") => {
    setQuery(q);
    dialogRef.current?.showModal();
    if (!all) {
      import("@/lib/topics").then(({ TOPICS }) =>
        setAll(TOPICS.flatMap((t) => t.questions.map((q) => ({ ...q, topicSlug: t.slug, topicTitle: t.title })))),
      );
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    };
    const onOpen = (e: Event) => open((e as CustomEvent<string>).detail ?? "");
    addEventListener("keydown", onKey);
    addEventListener(OPEN_SEARCH, onOpen);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener(OPEN_SEARCH, onOpen);
    };
  });

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = !all || !words.length ? [] : all
    .map((q) => {
      const title = q.q.toLowerCase();
      const body = (title + " " + q.a.join(" ") + " " + q.topicTitle + " " + (q.code ?? "")).toLowerCase();
      if (!words.every((w) => body.includes(w))) return null;
      // Questions whose title has every word come first
      return { q, score: words.filter((w) => title.includes(w)).length };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.q);

  return (
    <>
      <button className="search-trigger" onClick={() => open()} aria-label="Search all topics">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <span className="search-trigger-text">Search all topics</span>
        <kbd>Ctrl K</kbd>
      </button>

      <dialog ref={dialogRef} className="search-dialog" onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}>
        <div className="search-panel">
          <div className="search-head">
            <input
              className="search"
              type="search"
              autoFocus
              placeholder="Search every topic, for example index or dependency injection"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search all topics"
            />
            <button className="link-btn" onClick={() => dialogRef.current?.close()}>Close</button>
          </div>

          <div className="search-results">
            {!all && <p className="muted">Loading questions…</p>}
            {all && !words.length && <p className="muted">Type to search {all.length} questions across every topic.</p>}
            {all && words.length > 0 && <p className="muted">{hits.length} {hits.length === 1 ? "result" : "results"}</p>}
            <ul>
              {hits.slice(0, 60).map((q) => (
                <li key={q.topicSlug + q.id}>
                  {/* Plain link so a hash change on the same page still opens the question */}
                  <a href={`/${q.topicSlug}#${q.id}`} onClick={() => dialogRef.current?.close()}>
                    <span className="hit-q">{q.q}</span>
                    <span className="hit-meta">
                      {q.topicTitle}
                      <span className={`badge badge-${q.level.toLowerCase()}`}>{q.level}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {hits.length > 60 && <p className="muted">Showing the first 60. Add another word to narrow it down.</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}
