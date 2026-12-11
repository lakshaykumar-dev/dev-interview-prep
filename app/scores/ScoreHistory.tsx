"use client";

import Link from "next/link";
import { useScores, type Attempt } from "@/lib/scores";

const avg = (list: Attempt[]) => list.reduce((s, a) => s + a.score, 0) / list.length;
const band = (score: number) => (score >= 8 ? "good" : score >= 5 ? "ok" : "low");
const href = (key: string) => {
  const [topic, id] = key.split("/");
  return `/${topic}#${id}`;
};
const when = (at: number) => new Date(at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function ScoreHistory({ titles }: { titles: Record<string, string> }) {
  const { attempts, clear } = useScores();

  if (!attempts.length) {
    return (
      <section className="scores">
        <h1>My scores</h1>
        <div className="empty">
          <p>No scores yet. Open any question, press <strong>Answer out loud and get a score</strong>, and your results show up here.</p>
          <Link href="/reels" className="btn btn-primary">Start in Reel mode</Link>
        </div>
      </section>
    );
  }

  // Latest attempt per question, for the "try again" list
  const latest = new Map<string, Attempt>();
  attempts.forEach((a) => latest.set(a.key, a));
  const retry = [...latest.values()].filter((a) => a.score < 7).sort((a, b) => a.score - b.score).slice(0, 10);

  const recent = attempts.slice(-5);
  const before = attempts.slice(-10, -5);
  const change = before.length ? avg(recent) - avg(before) : null;
  const chart = attempts.slice(-30);

  return (
    <section className="scores">
      <h1>My scores</h1>
      <p className="muted">Saved in this browser only. Nobody else can see them.</p>

      <div className="score-stats">
        <div><strong>{attempts.length}</strong><span>answers recorded</span></div>
        <div><strong>{latest.size}</strong><span>questions practiced</span></div>
        <div><strong>{avg(attempts).toFixed(1)}</strong><span>average score</span></div>
        <div>
          <strong>{avg(recent).toFixed(1)}</strong>
          <span>
            last 5 average
            {change !== null && Math.abs(change) >= 0.1 && (
              <em className={change > 0 ? "up" : "down"}> {change > 0 ? "up" : "down"} {Math.abs(change).toFixed(1)}</em>
            )}
          </span>
        </div>
      </div>

      <h2>Your last {chart.length} {chart.length === 1 ? "answer" : "answers"}</h2>
      <div className="score-chart" role="img" aria-label={`Scores, oldest to newest: ${chart.map((a) => a.score).join(", ")}`}>
        {chart.map((a, i) => (
          <span key={i} className={`bar score-${band(a.score)}`} style={{ height: `${Math.max(a.score, 0.3) * 10}%` }} title={`${a.score}/10, ${a.q}`} />
        ))}
      </div>

      {retry.length > 0 && (
        <>
          <h2>Try these again</h2>
          <p className="muted">Your latest score on these was under 7.</p>
          <ul className="score-list">
            {retry.map((a) => (
              <li key={a.key}>
                <span className={`score-chip score-${band(a.score)}`}>{a.score}</span>
                <Link href={href(a.key)}>{a.q}</Link>
                <span className="muted">{titles[a.key.split("/")[0]]}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>All answers</h2>
      <ul className="score-list">
        {[...attempts].reverse().map((a) => (
          <li key={a.at}>
            <span className={`score-chip score-${band(a.score)}`}>{a.score}</span>
            <Link href={href(a.key)}>{a.q}</Link>
            <span className="muted">{titles[a.key.split("/")[0]]} · {when(a.at)}</span>
          </li>
        ))}
      </ul>

      <button className="btn score-clear" onClick={() => confirm("Delete all your saved scores from this browser? This cannot be undone.") && clear()}>
        Clear my scores
      </button>
    </section>
  );
}
