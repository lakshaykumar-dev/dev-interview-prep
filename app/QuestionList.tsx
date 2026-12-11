"use client";

import AnswerExtras from "./AnswerExtras";
import { saveVisit } from "@/lib/lastVisit";
import CodeExplain from "./CodeExplain";
import Assess from "./Assess";
import { useEffect, useRef, useState } from "react";
import { LEVELS, type Level, type Question } from "@/lib/types";
import { useLearned } from "@/lib/progress";
import { Highlight, wordsOf } from "@/lib/highlight";
import { openGlobalSearch } from "./GlobalSearch";

const LEVEL_INFO: Record<Level, string> = {
  Basic: "Start here. Core ideas every interviewer checks.",
  Intermediate: "How things work in real projects and under the hood.",
  Advanced: "Deeper questions for senior roles and tough follow ups.",
};

const matches = (q: Question, words: string[]) => {
  const text = (q.q + " " + q.a.join(" ") + " " + (q.example ?? "") + " " + (q.followUps ?? []).map((f) => f.q + " " + f.a).join(" ") + " " + (q.code ?? "")).toLowerCase();
  return words.every((w) => text.includes(w));
};

function CopyButton({ text, label, className = "link-btn", icon }: { text: () => string; label: string; className?: string; icon?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className={className}
      aria-live="polite"
      onClick={() => navigator.clipboard.writeText(text()).then(() => {
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      })}
    >
      {icon && <Icon d={done ? CHECK : icon} size={14} />}
      {done ? "Copied" : label}
    </button>
  );
}

const Icon = ({ d, size = 16 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHEVRON = "m6 9 6 6 6-6";
const CHECK = "M20 6 9 17l-5-5";
const LINK = "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7";
const ARROW = "M5 12h14m-6-6 6 6-6 6";
const SEARCH = "m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z";

type Meta = { title: string; mark: string; color: string };

export default function QuestionList({ questions, topic, lang, explain, meta }: { questions: Question[]; topic: string; lang: string; explain: boolean; meta: Meta }) {
  const [level, setLevel] = useState<Level | "All">("All");
  const [query, setQuery] = useState("");
  const [hideLearned, setHideLearned] = useState(false);
  const { learned, toggle } = useLearned();
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const keyOf = (q: Question) => `${topic}/${q.id}`;

  // Remember this topic for "continue where you left off" on the home page
  useEffect(() => saveVisit({ slug: topic, title: meta.title, mark: meta.mark, color: meta.color }), [topic, meta.title, meta.mark, meta.color]);

  useEffect(() => {
    // Open the question named in the url hash, e.g. /dotnet#what-is-the-clr
    const openFromHash = () => {
      const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView();
      }
    };
    openFromHash();
    addEventListener("hashchange", openFromHash);
    // Press / to jump to search
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("hashchange", openFromHash);
    };
  }, []);

  const words = wordsOf(query);
  const visible = (q: Question, l: Level | "All") =>
    (l === "All" || q.level === l) && matches(q, words) && !(hideLearned && learned.has(keyOf(q)));
  const shown = questions.filter((q) => visible(q, level));
  const learnedCount = questions.filter((q) => learned.has(keyOf(q))).length;
  const allDetails = () => [...(listRef.current?.querySelectorAll("details") ?? [])];
  const collapseAll = () => allDetails().forEach((d) => (d.open = false));

  // Opening one question closes the others (same details name). If a long answer above
  // closed, the row moves up, so bring it back into view once the animation ends.
  const onToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const el = e.currentTarget;
    if (!el.open) return;
    const q = questions.find((x) => x.id === el.id);
    if (q) saveVisit({ slug: topic, ...meta, id: q.id, q: q.q });
    setTimeout(() => {
      const top = el.getBoundingClientRect().top;
      if (top < 70 || top > innerHeight - 80) el.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 320);
  };

  const openNext = (id: string) => {
    const list = allDetails();
    const i = list.findIndex((d) => d.id === id);
    const next = list[i + 1];
    if (next) next.open = true; // onToggle scrolls it into view
    else list[i].open = false;
  };

  // With the All filter, show Basic, Intermediate and Advanced as their own sections
  const sections = level === "All"
    ? LEVELS.map((l) => ({ level: l, items: shown.filter((q) => q.level === l) })).filter((s) => s.items.length)
    : [{ level, items: shown }];
  let n = 0;

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={searchRef}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Search this topic…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search this topic"
          />
          {query && (
            <button className="clear-btn" onClick={() => setQuery("")} aria-label="Clear search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          )}
        </div>
        {words.length > 0 && (
          <button className="link-btn search-all" onClick={() => openGlobalSearch(query)}>
            Search all topics for “{query.trim()}” →
          </button>
        )}
        <div className="segmented" role="group" aria-label="Filter by level">
          {(["All", ...LEVELS] as const).map((l) => (
            <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)} className={l === "All" ? undefined : `seg-${l.toLowerCase()}`}>
              {l} <span className="chip-count">{questions.filter((q) => visible(q, l)).length}</span>
            </button>
          ))}
        </div>
        <div className="toolbar-row">
          <label className="check muted">
            <input type="checkbox" checked={hideLearned} onChange={(e) => setHideLearned(e.target.checked)} />
            Hide learned ({learnedCount})
          </label>
          <button className="link-btn" onClick={collapseAll}>Collapse all</button>
        </div>
      </div>

      {shown.length === 0 && (
        <div className="empty">
          <p>{hideLearned && learnedCount ? "Nothing left here. You marked everything as learned." : "No questions match in this topic."}</p>
          {words.length > 0 && <button className="btn" onClick={() => openGlobalSearch(query)}>Search all topics instead</button>}
        </div>
      )}

      <div ref={listRef}>
        {sections.map((s) => (
          <section key={s.level} className="level-section">
            {level === "All" && (
              <div className="level-head">
                <h2><span className={`dot dot-${s.level.toLowerCase()}`} />{s.level}<span className="level-count">{s.items.length}</span></h2>
                <p className="muted">{LEVEL_INFO[s.level]}</p>
              </div>
            )}
            <ol className="q-group">
              {s.items.map((q) => {
                const key = keyOf(q);
                const isLearned = learned.has(key);
                const num = ++n;
                return (
                  <li key={key}>
                    <details id={q.id} name={`q-${topic}`} onToggle={onToggle} className={isLearned ? "q learned" : "q"}>
                      <summary>
                        <span className="num" aria-hidden>{isLearned ? <Icon d={CHECK} size={14} /> : String(num).padStart(2, "0")}</span>
                        <span className="q-text"><Highlight text={q.q} words={words} /></span>
                        {level !== "All" || words.length ? <span className={`badge badge-${q.level.toLowerCase()}`}>{q.level}</span> : null}
                        <span className="chevron"><Icon d={CHEVRON} size={16} /></span>
                      </summary>
                      <div className="answer">
                        <Assess topic={topic} id={q.id} q={q.q} />
                        <p className="short-answer"><Highlight text={q.a[0]} words={words} /></p>
                        {q.a.slice(1).map((p, j) => <p key={j}><Highlight text={p} words={words} /></p>)}
                        {q.code && (
                          <div className="code-block" data-lang={lang}>
                            <div className="code-head">
                              <span>{lang}</span>
                              <CopyButton label="Copy" text={() => q.code!.trim()} className="code-copy" icon="M8 8h12v12H8zM4 16V4h12" />
                            </div>
                            <pre translate="no"><code>{q.code.trim()}</code></pre>
                          </div>
                        )}
                        {q.code && explain && <CodeExplain topic={topic} id={q.id} code={q.code} />}
                        <AnswerExtras q={q} />
                        <div className="answer-actions">
                          <button className={isLearned ? "learn-btn on" : "learn-btn"} aria-pressed={isLearned} onClick={() => toggle(key)}>
                            <Icon d={CHECK} size={14} />
                            {isLearned ? "Learned" : "Mark as learned"}
                          </button>
                          <span className="answer-links">
                            <a className="ghost-btn" href={`https://www.google.com/search?q=${encodeURIComponent(q.q)}`} target="_blank" rel="noopener noreferrer" title="Search this question on Google">
                              <Icon d={SEARCH} size={14} /> Google it
                            </a>
                            <CopyButton label="Copy link" className="ghost-btn" icon={LINK} text={() => `${location.origin}/${topic}#${q.id}`} />
                            <button className="ghost-btn" onClick={() => openNext(q.id)}>Next <Icon d={ARROW} size={14} /></button>
                          </span>
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
