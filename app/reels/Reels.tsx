"use client";

import AnswerExtras from "../AnswerExtras";
import CodeExplain from "../CodeExplain";
import Assess from "../Assess";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { saveVisit } from "@/lib/lastVisit";
import { useEffect, useRef, useState } from "react";
import type { Topic, TopicMeta } from "@/lib/topics";
import { LEVELS, type Level, type Question } from "@/lib/types";
import { useLearned } from "@/lib/progress";
import TopicMark from "../TopicMark";

type Card = Question & { key: string; topic: TopicMeta };

const Icon = ({ d, size = 24, fill = "none" }: { d: string; size?: number; fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  check: "M20 6 9 17l-5-5",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeOff: "M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2",
  share: "M12 3v12m0-12 4 4m-4-4-4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7",
  search: "m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z",
  open: "M14 4h6v6m0-6-9 9M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4",
  close: "M6 6l12 12M18 6 6 18",
  filter: "M4 6h16M7 12h10M10 18h4",
  up: "m6 15 6-6 6 6",
  down: "m6 9 6 6 6-6",
  restart: "M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5",
};

export default function Reels({ topics }: { topics: Topic[] }) {
  const params = useSearchParams();
  const { learned, toggle } = useLearned();

  const [topic, setTopic] = useState(() => topics.some((t) => t.slug === params.get("topic")) ? params.get("topic")! : "all");
  const [level, setLevel] = useState<Level | "All">(() => (LEVELS as readonly string[]).includes(params.get("level") ?? "") ? (params.get("level") as Level) : "All");
  const [shuffleRank, setShuffleRank] = useState<Map<string, number> | null>(null);
  const [hidden, setHidden] = useState<Set<string> | null>(null); // learned keys frozen when "Hide learned" was turned on
  const [autoReveal, setAutoReveal] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState(0);
  const [toast, setToast] = useState("");
  const [resumedAt, setResumedAt] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  // Lock page scroll while reels are on screen. Next keeps this page alive but hidden after you leave,
  // and runs this cleanup then, so the lock and any open sheet never outlive the visit.
  useEffect(() => {
    const html = document.documentElement;
    const dialog = sheet.current;
    html.classList.add("reels-open");
    return () => {
      html.classList.remove("reels-open");
      dialog?.close();
    };
  }, []);

  const all: Card[] = topics.flatMap(({ questions, ...meta }) =>
    questions.map((q) => ({ ...q, key: `${meta.slug}/${q.id}`, topic: meta })),
  );
  let cards = all.filter((c) => (topic === "all" || c.topic.slug === topic) && (level === "All" || c.level === level) && !hidden?.has(c.key));
  if (shuffleRank) cards = [...cards].sort((a, b) => shuffleRank.get(a.key)! - shuffleRank.get(b.key)!);

  // Your place is saved per topic and level, as the question key, so it survives shuffle and hidden cards
  const posKey = `reel-pos:${topic}:${level}`;

  // On load and on every filter change: update the url and jump back to where you stopped
  useEffect(() => {
    const qs = new URLSearchParams();
    if (topic !== "all") qs.set("topic", topic);
    if (level !== "All") qs.set("level", level);
    history.replaceState(null, "", `/reels${qs.size ? `?${qs}` : ""}`);

    const s = scroller.current;
    const at = Math.max(0, cards.findIndex((c) => c.key === localStorage.getItem(posKey)));
    s?.scrollTo({ top: at * s.clientHeight });
    requestAnimationFrame(() => setResumedAt(at > 0 ? at : null));
    // cards is derived from exactly these filters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, level, shuffleRank, hidden]);

  const startOver = () => {
    localStorage.removeItem(posKey);
    setResumedAt(null);
    sheet.current?.close();
    scroller.current?.scrollTo({ top: 0 });
  };

  // Track which card fills the screen
  const cardCount = cards.length;
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const { i, key } = (e.target as HTMLElement).dataset;
        setCurrent(Number(i));
        if (!key) return;
        localStorage.setItem(posKey, key);
        const c = all.find((x) => x.key === key);
        if (c) saveVisit({ slug: c.topic.slug, title: c.topic.title, mark: c.topic.mark, color: c.topic.color, id: c.id, q: c.q, reel: location.pathname + location.search });
      }),
      { root, threshold: 0.6 },
    );
    root.querySelectorAll(".reel").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [cardCount, posKey, shuffleRank, hidden]);

  const isOpen = (c: Card) => autoReveal || revealed.has(c.key);
  const reveal = (key: string) => setRevealed((r) => {
    const next = new Set(r);
    if (!next.delete(key)) next.add(key);
    return next;
  });
  const go = (dir: 1 | -1) => {
    const s = scroller.current;
    if (!s) return;
    const top = (Math.round(s.scrollTop / s.clientHeight) + dir) * s.clientHeight;
    s.scrollTo({ top, behavior: "smooth" });
    // Some browsers stall a smooth scroll inside a snap container. Finish the move if it did not land.
    setTimeout(() => Math.abs(s.scrollTop - top) > 2 && s.scrollTo({ top }), 500);
  };
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1600);
  };
  const share = async (c: Card) => {
    const url = `${location.origin}/${c.topic.slug}#${c.id}`;
    if (navigator.share) await navigator.share({ title: c.q, url }).catch(() => {});
    else await navigator.clipboard.writeText(url).then(() => flash("Link copied"));
  };
  const markLearned = (c: Card) => {
    flash(learned.has(c.key) ? "Removed from learned" : "Marked as learned");
    toggle(c.key);
  };

  // Keyboard: arrows or j/k move, space reveals, l marks learned
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet.current?.open || (e.target instanceof HTMLElement && e.target.closest("input, button"))) return;
      const c = cards[current];
      if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); go(-1); }
      else if (e.key === " " && c) { e.preventDefault(); reveal(c.key); }
      else if (e.key === "l" && c) markLearned(c);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const topicTitle = topic === "all" ? "All topics" : topics.find((t) => t.slug === topic)?.title;
  const learnedCount = all.filter((c) => (topic === "all" || c.topic.slug === topic) && learned.has(c.key)).length;

  return (
    <div className="reels-shell">
      <header className="reels-bar">
        <Link href={topic === "all" ? "/topics" : `/${topic}`} className="reels-icon-btn" aria-label="Close reel mode">
          <Icon d={I.close} size={20} />
        </Link>
        <button className="reels-title" onClick={() => sheet.current?.showModal()}>
          <span>{topicTitle}{level !== "All" && ` · ${level}`}</span>
          <span className="reels-sub">{cards.length ? `${Math.min(current + 1, cards.length)} of ${cards.length}` : "No questions"}{shuffleRank && " · shuffled"}</span>
        </button>
        <button className="reels-icon-btn" onClick={() => sheet.current?.showModal()} aria-label="Filters">
          <Icon d={I.filter} size={20} />
        </button>
        <div className="reels-progress"><span style={{ width: `${cards.length ? ((current + 1) / cards.length) * 100 : 0}%` }} /></div>
      </header>

      <div className="reels" ref={scroller}>
        {cards.length === 0 && (
          <section className="reel reel-empty">
            <p>Nothing to show with these filters.</p>
            <button className="btn" onClick={() => sheet.current?.showModal()}>Change filters</button>
          </section>
        )}
        {cards.map((c, i) => {
          const open = isOpen(c);
          const done = learned.has(c.key);
          return (
            <section key={c.key} className={open ? "reel open" : "reel"} data-i={i} data-key={c.key} style={{ "--topic": c.topic.color } as React.CSSProperties}>
              <div className="reel-card">
                <div className="reel-meta">
                  <TopicMark mark={c.topic.mark} color={c.topic.color} size={28} />
                  <span className="reel-topic">{c.topic.title}</span>
                  <span className={`badge badge-${c.level.toLowerCase()}`}>{c.level}</span>
                </div>

                <h2 className="reel-q" onClick={() => !autoReveal && reveal(c.key)}>{c.q}</h2>
                <Assess topic={c.topic.slug} id={c.id} q={c.q} />

                {open ? (
                  <div className="reel-answer">
                    <p className="short-answer">{c.a[0]}</p>
                    {c.a.slice(1).map((p, j) => <p key={j}>{p}</p>)}
                    {c.code && (
                      <div className="code-block" data-lang={c.topic.lang}>
                        <div className="code-head"><span>{c.topic.lang}</span></div>
                        <pre translate="no"><code>{c.code.trim()}</code></pre>
                      </div>
                    )}
                    {c.code && c.topic.group === "Coding Problems" && <CodeExplain topic={c.topic.slug} id={c.id} code={c.code} />}
                    <AnswerExtras q={c} />
                  </div>
                ) : (
                  <button className="reel-reveal" onClick={() => reveal(c.key)}>
                    <span>Think of your answer first</span>
                    <strong>Tap to reveal</strong>
                  </button>
                )}

                {i === 0 && <p className="reel-hint"><Icon d={I.up} size={16} /> Swipe up for the next question</p>}
              </div>

              <aside className="reel-actions">
                <button className={done ? "on" : undefined} onClick={() => markLearned(c)} aria-pressed={done}>
                  <span className="reel-action-icon"><Icon d={I.check} /></span>
                  {done ? "Learned" : "Learn"}
                </button>
                {!autoReveal && (
                  <button onClick={() => reveal(c.key)}>
                    <span className="reel-action-icon"><Icon d={open ? I.eyeOff : I.eye} /></span>
                    {open ? "Hide" : "Answer"}
                  </button>
                )}
                <button onClick={() => share(c)}>
                  <span className="reel-action-icon"><Icon d={I.share} /></span>
                  Share
                </button>
                <a href={`https://www.google.com/search?q=${encodeURIComponent(c.q)}`} target="_blank" rel="noopener noreferrer">
                  <span className="reel-action-icon"><Icon d={I.search} /></span>
                  Google
                </a>
                <Link href={`/${c.topic.slug}#${c.id}`}>
                  <span className="reel-action-icon"><Icon d={I.open} /></span>
                  Open
                </Link>
              </aside>
            </section>
          );
        })}
        {cards.length > 0 && (
          <section className="reel reel-end" data-i={cards.length - 1}>
            <div className="reel-card reel-end-card">
              <span className="reel-end-icon"><Icon d={I.check} size={28} /></span>
              <h2>You reached the end</h2>
              <p className="muted">{cards.length} {cards.length === 1 ? "question" : "questions"} in {topicTitle}{level !== "All" && `, ${level}`}. {learnedCount} learned so far.</p>
              <button className="sheet-done" onClick={startOver}>Start from the first question</button>
              <button className="btn" onClick={() => sheet.current?.showModal()}>Pick another topic or level</button>
            </div>
          </section>
        )}
      </div>

      {resumedAt !== null && current === resumedAt && (
        <div className="reels-resume" role="status">
          <span>Resumed at {resumedAt + 1} of {cards.length}</span>
          <button onClick={startOver}>Start over</button>
          <button className="reels-resume-x" onClick={() => setResumedAt(null)} aria-label="Dismiss"><Icon d={I.close} size={14} /></button>
        </div>
      )}

      <div className="reels-nav only-desktop">
        <button className="reels-icon-btn" onClick={() => go(-1)} disabled={current === 0} aria-label="Previous question"><Icon d={I.up} size={20} /></button>
        <button className="reels-icon-btn" onClick={() => go(1)} disabled={current >= cards.length - 1} aria-label="Next question"><Icon d={I.down} size={20} /></button>
      </div>

      {toast && <div className="reels-toast" role="status">{toast}</div>}

      <dialog ref={sheet} className="reels-sheet" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="sheet-grip" />
        <h3>Topic</h3>
        <div className="sheet-chips">
          <button className="chip chip-sm" aria-pressed={topic === "all"} onClick={() => setTopic("all")}>All topics</button>
          {topics.map((t) => (
            <button key={t.slug} className="chip chip-sm sheet-topic" aria-pressed={topic === t.slug} onClick={() => setTopic(t.slug)}>
              <TopicMark mark={t.mark} color={t.color} size={18} />{t.title}
            </button>
          ))}
        </div>
        <h3>Level</h3>
        <div className="segmented">
          {(["All", ...LEVELS] as const).map((l) => (
            <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l}</button>
          ))}
        </div>
        <h3>Options</h3>
        <label className="sheet-toggle">
          <span>Shuffle questions</span>
          <input type="checkbox" checked={!!shuffleRank} onChange={(e) => setShuffleRank(e.target.checked ? new Map(all.map((c) => [c.key, Math.random()])) : null)} />
        </label>
        <label className="sheet-toggle">
          <span>Hide learned <span className="muted">({learnedCount})</span></span>
          <input type="checkbox" checked={!!hidden} onChange={(e) => setHidden(e.target.checked ? new Set(learned) : null)} />
        </label>
        <label className="sheet-toggle">
          <span>Show answers right away</span>
          <input type="checkbox" checked={autoReveal} onChange={(e) => setAutoReveal(e.target.checked)} />
        </label>
        <button className="sheet-done" onClick={() => sheet.current?.close()}>
          Show {cards.length} {cards.length === 1 ? "question" : "questions"}
        </button>
        <button className="sheet-restart" onClick={startOver} disabled={current === 0}>
          <Icon d={I.restart} size={16} /> Start from the first question
        </button>
      </dialog>
    </div>
  );
}
