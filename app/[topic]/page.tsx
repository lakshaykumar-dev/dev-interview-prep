import Link from "next/link";
import { notFound } from "next/navigation";
import { TOPICS, getTopic } from "@/lib/topics";
import QuestionList from "../QuestionList";
import TopicProgress from "../TopicProgress";

// Every topic is prerendered below. Unknown slugs just 404, so blocking is fine.
export const instant = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[topic]">) {
  const topic = getTopic((await params).topic);
  return { title: topic?.title };
}

export default async function TopicPage({ params }: PageProps<"/[topic]">) {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const i = TOPICS.indexOf(topic);
  const prev = TOPICS[i - 1];
  const next = TOPICS[i + 1];

  return (
    <div className="topic-layout">
      <nav className="topic-nav" aria-label="Topics">
        {TOPICS.map((t) => (
          <Link key={t.slug} href={`/${t.slug}`} aria-current={t.slug === slug ? "page" : undefined}>
            {t.title}
          </Link>
        ))}
      </nav>

      <div>
        <p className="crumb"><Link href="/">Home</Link> / {topic.group}</p>
        <h1>{topic.title}</h1>
        <p className="lead">{topic.blurb}</p>
        <TopicProgress slug={topic.slug} ids={topic.questions.map((q) => q.id)} />

        <QuestionList questions={topic.questions} topic={topic.slug} />

        <div className="pager">
          {prev ? <Link href={`/${prev.slug}`}>← {prev.title}</Link> : <span />}
          {next ? <Link href={`/${next.slug}`}>{next.title} →</Link> : <span />}
        </div>
      </div>
    </div>
  );
}
