import Link from "next/link";
import PendingBar from "@/app/PendingBar";
import { notFound } from "next/navigation";
import { TOPICS, getTopic } from "@/lib/topics";
import { LEVELS } from "@/lib/types";
import QuestionList from "../QuestionList";
import TopicProgress from "../TopicProgress";
import TopicMark from "../TopicMark";

// Every topic is prerendered below. Unknown slugs just 404, so blocking is fine.
export const instant = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[topic]">) {
  const topic = getTopic((await params).topic);
  return { title: topic?.title, description: topic?.blurb };
}

export default async function TopicPage({ params }: PageProps<"/[topic]">) {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const i = TOPICS.indexOf(topic);
  // Wrap around, so every topic has both neighbors
  const prev = TOPICS[(i - 1 + TOPICS.length) % TOPICS.length];
  const next = TOPICS[(i + 1) % TOPICS.length];

  return (
    <div className="topic-layout">
      <nav className="topic-nav" aria-label="Topics">
        {TOPICS.map((t) => (
          <Link key={t.slug} href={`/${t.slug}`} aria-current={t.slug === slug ? "page" : undefined}><PendingBar />
            <TopicMark mark={t.mark} color={t.color} size={22} />
            {t.title}
          </Link>
        ))}
      </nav>

      <div>
        <header className="topic-head">
          <TopicMark mark={topic.mark} color={topic.color} size={52} />
          <div>
            <p className="crumb"><Link href="/topics">All topics<PendingBar /></Link> / {topic.group}</p>
            <h1>{topic.title}</h1>
          </div>
        </header>
        <p className="lead">{topic.blurb}</p>
        <div className="stats">
          <span className="stat"><strong>{topic.questions.length}</strong> questions</span>
          {LEVELS.map((l) => (
            <span key={l} className="stat">
              <span className={`dot dot-${l.toLowerCase()}`} />
              <strong>{topic.questions.filter((q) => q.level === l).length}</strong> {l}
            </span>
          ))}
        </div>
        <div className="topic-actions">
          <TopicProgress keys={topic.questions.map((q) => `${topic.slug}/${q.id}`)} />
          <Link href={`/reels?topic=${topic.slug}`} className="reel-link"><PendingBar />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="5" y="2" width="14" height="20" rx="3" /><path d="m10 9 5 3-5 3z" /></svg>
            Practice as reels
          </Link>
        </div>

        <QuestionList questions={topic.questions} topic={topic.slug} lang={topic.lang} explain={topic.group === "Coding Problems"} meta={{ title: topic.title, mark: topic.mark, color: topic.color }} />

        <nav className="pager" aria-label="Other topics">
          {[{ t: prev, label: "Previous", cls: "pager-card" }, { t: next, label: "Next", cls: "pager-card pager-next" }].map(({ t, label, cls }) => (
            <Link key={label} href={`/${t.slug}`} className={cls}><PendingBar />
              <span className="pager-arrow" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={label === "Next" ? "M5 12h14m-6-6 6 6-6 6" : "M19 12H5m6-6-6 6 6 6"} /></svg>
              </span>
              <TopicMark mark={t.mark} color={t.color} size={36} />
              <span className="pager-text">
                <span className="pager-label">{label} topic</span>
                <span className="pager-title">{t.title}</span>
                <span className="pager-count">{t.questions.length} questions</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
