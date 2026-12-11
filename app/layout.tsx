import type { Metadata, Viewport } from "next";
import Link from "next/link";
import PendingBar from "@/app/PendingBar";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { TOPICS, topicMeta } from "@/lib/topics";
import Pwa from "./Pwa";
import GlobalSearch from "./GlobalSearch";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const plexSans = IBM_Plex_Sans({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://interview-dotnet.vercel.app"),
  title: { default: ".NET Interview Prep", template: "%s | .NET Interview Prep" },
  description: "Interview questions for .NET developers. From basic to advanced, in plain words.",
  appleWebApp: { capable: true, title: ".NET Prep", statusBarStyle: "default" },
};

export const viewport: Viewport = { colorScheme: "light", themeColor: "#ffffff" };

const PAGES = ["/", "/reels", ...TOPICS.map((t) => `/${t.slug}`)];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <header className="site-header">
          <div className="container header-row">
            <Link href="/" className="brand"><PendingBar />
              <span className="brand-mark" aria-hidden>.N</span>
              .NET Interview Prep
            </Link>
            <div className="header-actions">
              <Link href="/reels" className="reel-link header-reels" aria-label="Reel mode"><PendingBar />
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="5" y="2" width="14" height="20" rx="3" /><path d="m10 9 5 3-5 3z" /></svg>
                <span className="only-desktop-inline">Reels</span>
              </Link>
              <GlobalSearch topics={topicMeta()} />
              <Pwa pages={PAGES} />
            </div>
          </div>
        </header>
        <main id="main" className="container">{children}</main>
        <footer className="site-footer container">
          <div className="author-note">
            <span className="author-avatar" aria-hidden="true">LK</span>
            <div className="author-bubble">
              <p className="author-name">Lakshay Kumar</p>
              <p>Hi devs. I am Lakshay, a senior full stack developer at smartData Enterprises in Nagpur. I picked the questions you need to prepare for a .NET interview, and I simplified every answer myself so you can learn it fast and say it with confidence.</p>
              <p>For over 3 years I have built healthcare web apps with .NET Core, Angular, React and SQL Server. I lead small teams, review code, mentor juniors and take part in hiring interviews at my company. So I know what interviewers look for, and I wrote these answers with that in mind. In 2024 smartData gave me its Best Engineer award for my work on Microsoft technologies.</p>
              <p>This site is free, with no login and no ads. Each topic goes from basic to advanced, and every answer comes with the follow up questions an interviewer is likely to ask next.</p>
              <p>Practice a little every day and say the answer out loud before you open it. All the best for your interview.</p>
              <p className="author-links">
                <a href="https://lakshaykumar-dev.github.io/resume/" target="_blank" rel="noopener noreferrer">Read more about me</a>
                <a href="https://www.linkedin.com/in/lakshay-kumar-454264194/" target="_blank" rel="noopener noreferrer">Connect on LinkedIn</a>
              </p>
            </div>
          </div>
          <p className="author-credit">Developed by Lakshay Kumar</p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
