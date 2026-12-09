import Link from "next/link";
import { GROUPS, TOPICS } from "@/lib/topics";
import { LEVELS } from "@/lib/types";
import QuestionList from "./QuestionList";
import TopicProgress from "./TopicProgress";

export default function Home() {
  const all = TOPICS.flatMap((t) => t.questions.map((q) => ({ ...q, topicSlug: t.slug, topicTitle: t.title })));

  return (
    <>
      <section className="hero">
        <h1>Get ready for your .NET interview</h1>
        <p>{all.length} questions across {TOPICS.length} topics. Each topic goes from basic to advanced in plain words, so you understand the idea and not just the answer.</p>
        <div className="hero-search">
          <QuestionList questions={all} searchOnly />
        </div>
        <p className="tip">Tip. Read the question, say your answer out loud, then open it and check. Tick “I know this one” to track your progress. It stays on this device.</p>
      </section>

      {GROUPS.map((group) => (
        <section key={group} className="group">
          <h2>{group}</h2>
          <div className="cards">
            {TOPICS.filter((t) => t.group === group).map((t) => (
              <Link key={t.slug} href={`/${t.slug}`} className="card">
                <h3>{t.title}</h3>
                <p>{t.blurb}</p>
                <div className="card-levels">
                  {LEVELS.map((l) => (
                    <span key={l} className={`badge badge-${l.toLowerCase()}`}>
                      {t.questions.filter((q) => q.level === l).length} {l}
                    </span>
                  ))}
                </div>
                <TopicProgress slug={t.slug} ids={t.questions.map((q) => q.id)} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
