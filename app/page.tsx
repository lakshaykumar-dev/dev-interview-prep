import Link from "next/link";
import PendingBar from "@/app/PendingBar";
import { GROUPS, TOPICS } from "@/lib/topics";
import { LEVELS } from "@/lib/types";
import { OpenSearchButton } from "./GlobalSearch";
import TopicProgress from "./TopicProgress";
import TopicMark from "./TopicMark";
import BlurText from "@/components/reactbits/BlurText";
import { ShowIntro, StartButton } from "./HomeStart";

const FEATURES = [
  { icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM6.5 17A2.5 2.5 0 0 0 4 19.5 2.5 2.5 0 0 0 6.5 22H20v-5", title: "Simple answers with examples", text: "Every answer starts with a one line summary, then explains the idea in plain English with a real example and code where it helps." },
  { icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", title: "Follow up questions", text: "See what the interviewer is likely to ask next, with short answers, so a second question never catches you off guard." },
  { icon: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", ai: true, title: "Answer out loud, get an AI score", text: "Record your answer for up to 1:30. AI turns your voice into text and scores it out of 10, with what you got right and what to add." },
  { icon: "M3 3v18h18M7 15l4-4 3 3 5-6", title: "Track your progress", text: "Mark questions as learned and see every spoken score over time, so you know exactly what to revise next." },
  { icon: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10 9l5 3-5 3z", title: "Reel mode", text: "Swipe through questions one at a time on your phone. Think of the answer first, then tap to reveal it." },
  { icon: "m8 6-6 6 6 6M16 6l6 6-6 6", ai: true, title: "AI explains code line by line", text: "Stuck on a coding problem? Ask the AI to walk through the code one line at a time, right under it." },
  { icon: "m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", title: "Search everything", text: "Find any question in a second with Ctrl K, or Google a question when you want to read more about it." },
  { icon: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4", title: "Free, private, no login", text: "No account and no ads. Your progress and scores stay in your own browser. Install it on your phone like an app." },
];

const STEPS = [
  { title: "Pick a topic", text: "C#, ASP.NET Core, SQL, Angular, React, Azure, system design, AI, coding problems and more." },
  { title: "Read and understand", text: "Start with Basic questions, read the simple answer and the example, then move up a level." },
  { title: "Practise with AI", text: "Answer out loud like in the interview, get your AI score and feedback, and try again until it feels easy." },
];

const Svg = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export default function Home() {
  const allKeys = TOPICS.flatMap((t) => t.questions.map((q) => `${t.slug}/${q.id}`));

  return (
    <>
      {/* Applies "already started" before paint, so returning visitors go straight to the topics */}
      <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("home-started"))document.documentElement.dataset.started=""}catch(e){}` }} />

      <div className="home-intro">
        <section className="intro-hero">
          <p className="intro-eyebrow">Free .NET interview prep with an AI coach</p>
          <BlurText as="h1" text="Prepare for your .NET interview with AI" trigger="load" delay={70} blur={6} distance={12} direction="bottom" />
          <p className="hero-lead">I picked the questions .NET developers get asked most, from C# and ASP.NET Core to SQL, Angular, React, Azure and system design, and rewrote every answer in plain words. Read the idea, see an example, then answer out loud and let AI score you like a real interviewer would.</p>
          <ul className="intro-stats">
            <li><strong>{allKeys.length}</strong> questions</li>
            <li><strong>{TOPICS.length}</strong> topics</li>
            <li><strong>3</strong> levels, basic to advanced</li>
            <li><strong>AI</strong> scoring and code help</li>
            <li><strong>0</strong> logins or ads</li>
          </ul>
        </section>

        <section className="intro-section intro-ai" aria-labelledby="intro-ai">
          <div>
            <h2 id="intro-ai">Practice with an AI interviewer</h2>
            <p className="intro-ai-lead">Reading an answer is not the same as saying it in the interview. Here you practise the real thing, and AI tells you how you did.</p>
            <ol className="intro-ai-steps">
              <li><strong>Only the question is on screen.</strong> The answer stays hidden, just like in a real interview.</li>
              <li><strong>Say your answer out loud.</strong> Talk for up to 1:30, in your own words.</li>
              <li><strong>AI scores you out of 10.</strong> You see what you got right, what to add, and one tip to sound stronger.</li>
              <li><strong>Try again and watch your score climb.</strong> Every score is saved, so you can see your progress.</li>
            </ol>
            <p className="intro-ai-more">AI also explains coding problems line by line, and a quick mic check greets you by name before you start.</p>
          </div>
          <figure className="intro-ai-demo">
            <figcaption>Example of what you get</figcaption>
            <p className="intro-ai-q">What is the difference between a 401 and a 403 response?</p>
            <div className="assess assess-result">
              <div className="assess-head">
                <span className="assess-score score-good">8<small>/10</small></span>
                <p>You explained both codes clearly and named how ASP.NET Core sends them.</p>
              </div>
              <h4>What you got right</h4>
              <ul><li>401 means the server does not know who you are.</li><li>403 means it knows you but says no.</li></ul>
              <h4>What to add</h4>
              <ul><li>Why a token causes a 401, like when it is expired.</li></ul>
              <p className="assess-tip"><strong>Tip.</strong> Add one real example, like a user opening an admin page.</p>
            </div>
          </figure>
        </section>

        <section className="intro-section" aria-labelledby="intro-features">
          <h2 id="intro-features">What you can do here</h2>
          <ul className="intro-features">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <span className="intro-icon"><Svg d={f.icon} /></span>
                <h3>{f.title}{"ai" in f && <span className="ai-tag">AI</span>}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="intro-section" aria-labelledby="intro-steps">
          <h2 id="intro-steps">How it works</h2>
          <ol className="intro-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="intro-step-num">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="intro-ready">
          <h2>Ready to face your AI interviewer?</h2>
          <p>Pick a topic, answer your first question out loud and see your score. Ten focused minutes a day and you will walk into your next .NET interview ready.</p>
          <div className="intro-ready-actions">
            <StartButton>Yes, I&apos;m ready. Show me the topics</StartButton>
            <Link href="/reels" className="btn">Just swipe through questions</Link>
          </div>
        </section>
      </div>

      <div className="home-topics">
      <section className="hero">
        <BlurText as="h1" text="Get ready for your .NET interview" trigger="load" delay={70} blur={6} distance={12} direction="bottom" />
        <p className="hero-lead">{allKeys.length} questions across {TOPICS.length} topics. Each one goes from basic to advanced in plain words, so you understand the idea and not just the answer.</p>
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
        <div className="hero-progress">
          <p className="muted">Your progress on this device</p>
          <TopicProgress keys={allKeys} />
          <span className="hero-links">
            <Link href="/scores" className="hero-scores-link">See my spoken answer scores</Link>
            <ShowIntro />
          </span>
        </div>
      </section>

      {GROUPS.map((group) => (
        <section key={group} className="group">
          <h2>{group}</h2>
          <ul className="topic-list">
            {TOPICS.filter((t) => t.group === group).map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`} className="topic-row"><PendingBar />
                  <TopicMark mark={t.mark} color={t.color} size={36} />
                  <div className="topic-row-main">
                    <h3>{t.title}</h3>
                    <p>{t.blurb}</p>
                  </div>
                  <div className="topic-row-meta">
                    <span className="topic-row-levels">
                      {LEVELS.map((l) => (
                        <span key={l}>
                          <span className={`dot dot-${l.toLowerCase()}`} aria-hidden />
                          {t.questions.filter((q) => q.level === l).length}<span className="sr-only"> {l}</span>
                        </span>
                      ))}
                    </span>
                    <TopicProgress keys={t.questions.map((q) => `${t.slug}/${q.id}`)} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>
    </>
  );
}
