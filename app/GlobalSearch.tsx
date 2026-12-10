"use client";

import { useEffect, useRef, useState } from "react";
import type { Question } from "@/lib/types";
import type { TopicMeta } from "@/lib/topics";
import { Highlight, hasWholeWord, snippet, wordsOf } from "@/lib/highlight";
import TopicMark from "./TopicMark";

type Meta = TopicMeta & { count: number };
type Hit = { q: Question; topic: Meta; score: number; href: string };

const OPEN_SEARCH = "open-global-search";
const SUGGESTIONS = ["async await", "dependency injection", "index", "middleware", "hooks", "deadlock", "caching", "RAG", "binary search", "CAP theorem"];
const MAX = 80;

export const openGlobalSearch = (query = "") => dispatchEvent(new CustomEvent(OPEN_SEARCH, { detail: query }));

export function OpenSearchButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return <button className={className} onClick={() => openGlobalSearch()}>{children}</button>;
}

const SearchIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);

// Search across every topic. Question text loads the first time you open it.
export default function GlobalSearch({ topics }: { topics: Meta[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [active, setActive] = useState(0);
  const [data, setData] = useState<Record<string, Question[]> | null>(null);

  const open = (q = "") => {
    setQuery(q);
    setActive(0);
    dialogRef.current?.showModal();
    requestAnimationFrame(() => inputRef.current?.select());
    if (!data) import("@/lib/topics").then(({ TOPICS }) => setData(Object.fromEntries(TOPICS.map((t) => [t.slug, t.questions]))));
  };
  const close = () => dialogRef.current?.close();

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

  const words = wordsOf(query);

  // Every word must appear in the question or answer. Words in the question title count far more.
  const allHits: Hit[] = [];
  if (data && words.length) {
    for (const topic of topics) {
      for (const q of data[topic.slug] ?? []) {
        const title = q.q.toLowerCase();
        const body = (q.a.join(" ") + " " + (q.example ?? "") + " " + (q.followUps ?? []).map((f) => f.q + " " + f.a).join(" ")).toLowerCase();
        if (!words.every((w) => title.includes(w) || body.includes(w))) continue;
        // Whole word title matches beat partial ones, so "await" ranks "async and await" above "ConfigureAwait"
        const score = words.reduce(
          (s, w) => s + (title.includes(w) ? 10 : 0) + (hasWholeWord(title, w) ? 5 : 0) + Math.min(3, body.split(w).length - 1),
          0,
        );
        allHits.push({ q, topic, score, href: `/${topic.slug}#${q.id}` });
      }
    }
  }
  const groupCounts = new Map<string, number>();
  for (const h of allHits) groupCounts.set(h.topic.group, (groupCounts.get(h.topic.group) ?? 0) + 1);

  // Group by topic, best topic first, best question first inside it
  const byTopic = new Map<string, Hit[]>();
  for (const h of allHits.filter((h) => group === "All" || h.topic.group === group).sort((a, b) => b.score - a.score)) {
    byTopic.set(h.topic.slug, [...(byTopic.get(h.topic.slug) ?? []), h]);
  }
  // Cap the list at MAX and give each shown hit a running index for arrow key moves
  const flat: Hit[] = [];
  const sections = [...byTopic.values()]
    .map((hits) => {
      const items = hits.slice(0, MAX - flat.length).map((h) => ({ h, idx: flat.push(h) - 1 }));
      return { topic: hits[0].topic, count: hits.length, items };
    })
    .filter((s) => s.items.length);
  const total = [...byTopic.values()].reduce((n, s) => n + s.length, 0);

  const go = (href: string) => {
    close();
    location.assign(href);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (!flat.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length;
      setActive(next);
      listRef.current?.querySelector(`[data-i="${next}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(flat[Math.min(active, flat.length - 1)].href);
    }
  };

  const update = (q: string) => {
    setQuery(q);
    setActive(0);
    listRef.current?.scrollTo(0, 0);
  };

  return (
    <>
      <button className="search-trigger" onClick={() => open()} aria-label="Search all topics">
        <SearchIcon />
        <span className="search-trigger-text">Search all topics</span>
        <kbd>Ctrl K</kbd>
      </button>

      <dialog ref={dialogRef} className="search-dialog" aria-label="Search all topics" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="search-panel">
          <div className="search-head">
            <div className="search-box">
              <SearchIcon size={18} />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                spellCheck={false}
                placeholder={`Search ${topics.reduce((n, t) => n + t.count, 0)} questions…`}
                value={query}
                onChange={(e) => update(e.target.value)}
                onKeyDown={onInputKey}
                aria-label="Search all topics"
              />
              {query && (
                <button className="clear-btn" onClick={() => { update(""); inputRef.current?.focus(); }} aria-label="Clear search">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              )}
            </div>
            <button className="search-cancel" onClick={close}>
              <span className="only-mobile">Cancel</span>
              <kbd className="only-desktop">Esc</kbd>
            </button>
          </div>

          {words.length > 0 && data && (
            <div className="search-groups" role="group" aria-label="Filter by area">
              {["All", ...new Set(topics.map((t) => t.group))].map((g) => {
                const n = g === "All" ? allHits.length : groupCounts.get(g) ?? 0;
                return (
                  <button key={g} className="chip chip-sm" aria-pressed={group === g} disabled={!n && g !== group} onClick={() => { setGroup(g); setActive(0); }}>
                    {g} <span className="chip-count">{n}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="search-results" ref={listRef}>
            {!words.length && (
              <>
                <p className="search-label">Try</p>
                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="chip chip-sm" onClick={() => update(s)}>{s}</button>
                  ))}
                </div>
                <p className="search-label">Browse topics</p>
                <div className="search-topics">
                  {topics.map((t) => (
                    <a key={t.slug} href={`/${t.slug}`} onClick={close}>
                      <TopicMark mark={t.mark} color={t.color} size={30} />
                      <span>
                        <span className="hit-q">{t.title}</span>
                        <span className="hit-meta">{t.count} questions</span>
                      </span>
                    </a>
                  ))}
                </div>
              </>
            )}

            {words.length > 0 && !data && <p className="search-empty">Loading questions…</p>}

            {words.length > 0 && data && total === 0 && (
              <div className="search-empty">
                <p>No results for “{query.trim()}”.</p>
                <p className="muted">Check the spelling or use fewer words.{group !== "All" && " You are only searching " + group + "."}</p>
              </div>
            )}

            {sections.map(({ topic: t, count, items }) => (
                <section key={t.slug} className="hit-section">
                  <h3 className="hit-topic">
                    <TopicMark mark={t.mark} color={t.color} size={22} />
                    {t.title}
                    <span className="muted">{count}</span>
                  </h3>
                  <ul>
                    {items.map(({ h, idx }) => (
                        <li key={h.href}>
                          <a
                            href={h.href}
                            data-i={idx}
                            className={idx === active ? "hit active" : "hit"}
                            onMouseMove={() => setActive(idx)}
                            onClick={(e) => { e.preventDefault(); go(h.href); }}
                          >
                            <span className="hit-q"><Highlight text={h.q.q} words={words} /></span>
                            <span className="hit-snippet"><Highlight text={snippet(h.q.a.join(" "), words)} words={words} /></span>
                            <span className={`badge badge-${h.q.level.toLowerCase()}`}>{h.q.level}</span>
                          </a>
                        </li>
                    ))}
                  </ul>
                </section>
            ))}
            {total > flat.length && <p className="search-empty muted">Showing the best {flat.length} of {total}. Add a word or pick an area above.</p>}
          </div>

          <div className="search-foot only-desktop">
            <span><kbd>↑</kbd> <kbd>↓</kbd> move</span>
            <span><kbd>Enter</kbd> open</span>
            <span><kbd>Esc</kbd> close</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
