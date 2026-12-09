"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LEVELS, type Level, type Question } from "@/lib/types";
import { useLearned } from "@/lib/progress";

type Item = Question & { topicSlug?: string; topicTitle?: string };

const matches = (q: Item, words: string[]) => {
  const text = (q.q + " " + q.a.join(" ") + " " + (q.topicTitle ?? "")).toLowerCase();
  return words.every((w) => text.includes(w));
};

function CopyButton({ text, label }: { text: () => string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="link-btn"
      onClick={() => navigator.clipboard.writeText(text()).then(() => {
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      })}
    >
      {done ? "Copied" : label}
    </button>
  );
}

export default function QuestionList({ questions, topic, searchOnly = false }: { questions: Item[]; topic?: string; searchOnly?: boolean }) {
  const [level, setLevel] = useState<Level | "All">("All");
  const [query, setQuery] = useState("");
  const [hideLearned, setHideLearned] = useState(false);
  const { learned, toggle } = useLearned();
  const listRef = useRef<HTMLOListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const keyOf = (q: Item) => `${q.topicSlug ?? topic}/${q.id}`;

  useEffect(() => {
    // Open the question named in the url hash, e.g. /dotnet#what-is-the-clr
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      el.scrollIntoView();
    }
    // Press / to jump to search
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = (q: Item, l: Level | "All") =>
    (l === "All" || q.level === l) && matches(q, words) && !(hideLearned && learned.has(keyOf(q)));
  const shown = questions.filter((q) => visible(q, level));
  const learnedCount = questions.filter((q) => learned.has(keyOf(q))).length;
  const toggleAll = (open: boolean) => listRef.current?.querySelectorAll("details").forEach((d) => (d.open = open));

  const search = (
    <input
      ref={searchRef}
      className="search"
      type="search"
      placeholder={searchOnly ? "Search all questions, for example dependency injection" : "Search this topic"}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      aria-label="Search questions"
      autoFocus={searchOnly && words.length > 0}
    />
  );

  if (searchOnly && !words.length) return search;

  return (
    <div>
      <div className="toolbar">
        {search}
        <div className="filters" role="group" aria-label="Filter by level">
          {(["All", ...LEVELS] as const).map((l) => (
            <button key={l} className="chip" aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l} <span className="chip-count">{questions.filter((q) => visible(q, l)).length}</span>
            </button>
          ))}
        </div>
        <div className="toolbar-row">
          <label className="check muted">
            <input type="checkbox" checked={hideLearned} onChange={(e) => setHideLearned(e.target.checked)} />
            Hide learned ({learnedCount})
          </label>
          <span>
            <button className="link-btn" onClick={() => toggleAll(true)}>Expand all</button>
            <button className="link-btn" onClick={() => toggleAll(false)}>Collapse all</button>
          </span>
        </div>
      </div>

      {shown.length === 0 && (
        <p className="muted empty">
          {hideLearned && learnedCount ? "Nothing left here. You marked everything as learned." : "No questions match. Try fewer words or another level."}
        </p>
      )}

      <ol className="questions" ref={listRef}>
        {shown.map((q, i) => {
          const key = keyOf(q);
          const isLearned = learned.has(key);
          return (
            <li key={key}>
              <details id={q.id} className={isLearned ? "learned" : undefined}>
                <summary>
                  <span className="num" aria-hidden>{isLearned ? "✓" : i + 1}</span>
                  <span className="q-text">{q.q}</span>
                  <span className={`badge badge-${q.level.toLowerCase()}`}>{q.level}</span>
                </summary>
                <div className="answer">
                  {q.topicTitle && <p className="muted"><Link href={`/${q.topicSlug}#${q.id}`}>{q.topicTitle}</Link></p>}
                  {q.a.map((p, j) => <p key={j}>{p}</p>)}
                  {q.code && (
                    <div className="code">
                      <CopyButton label="Copy code" text={() => q.code!.trim()} />
                      <pre><code>{q.code.trim()}</code></pre>
                    </div>
                  )}
                  <div className="answer-actions">
                    <label className="check">
                      <input type="checkbox" checked={isLearned} onChange={() => toggle(key)} />
                      I know this one
                    </label>
                    <CopyButton label="Copy link" text={() => `${location.origin}/${q.topicSlug ?? topic}#${q.id}`} />
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
