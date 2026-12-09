import Link from "next/link";
import PendingBar from "@/app/PendingBar";
import { GROUPS, TOPICS } from "@/lib/topics";
import { LEVELS } from "@/lib/types";
import { OpenSearchButton } from "./GlobalSearch";
import TopicProgress from "./TopicProgress";
import TopicMark from "./TopicMark";

export default function Home() {
  const allKeys = TOPICS.flatMap((t) => t.questions.map((q) => `${t.slug}/${q.id}`));

  return (
    <>
      <section className="hero">
        <p className="eyebrow">For .NET developers</p>
        <h1>Get ready for your .NET interview</h1>
        <p className="hero-lead">Each topic goes from basic to advanced in plain words, so you understand the idea and not just the answer.</p>
        <OpenSearchButton className="hero-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <span>Search {allKeys.length} questions</span>
          <kbd className="only-desktop">Ctrl K</kbd>
        </OpenSearchButton>
        <div className="hero-actions">
          <Link href="/reels" className="reel-link reel-link-lg"><PendingBar />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="5" y="2" width="14" height="20" rx="3" /><path d="m10 9 5 3-5 3z" /></svg>
            <span><strong>Reel mode</strong><span className="muted">Swipe through questions one at a time</span></span>
          </Link>
        </div>
        <div className="hero-stats">
          <div><strong>{allKeys.length}</strong><span>questions</span></div>
          <div><strong>{TOPICS.length}</strong><span>topics</span></div>
          <div><strong>3</strong><span>levels</span></div>
        </div>
        <div className="hero-progress">
          <p className="muted">Your progress on this device</p>
          <TopicProgress keys={allKeys} />
        </div>
      </section>

      {GROUPS.map((group) => (
        <section key={group} className="group">
          <h2>{group}</h2>
          <div className="cards">
            {TOPICS.filter((t) => t.group === group).map((t) => (
              <Link key={t.slug} href={`/${t.slug}`} className="card" style={{ "--topic": t.color } as React.CSSProperties}><PendingBar />
                <div className="card-head">
                  <TopicMark mark={t.mark} color={t.color} size={40} />
                  <div>
                    <h3>{t.title}</h3>
                    <span className="muted">{t.questions.length} questions</span>
                  </div>
                </div>
                <p>{t.blurb}</p>
                <div className="card-levels">
                  {LEVELS.map((l) => (
                    <span key={l} className="card-level">
                      <span className={`dot dot-${l.toLowerCase()}`} />
                      {t.questions.filter((q) => q.level === l).length} {l}
                    </span>
                  ))}
                </div>
                <TopicProgress keys={t.questions.map((q) => `${t.slug}/${q.id}`)} />
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="how">
        <h2>How to study here</h2>
        <ol>
          <li><strong>Read the question.</strong> Say your answer out loud before you open it.</li>
          <li><strong>Check the short answer.</strong> That is the line you lead with in the interview.</li>
          <li><strong>Mark it as learned.</strong> Then hide learned questions and focus on the rest.</li>
        </ol>
      </section>
    </>
  );
}
