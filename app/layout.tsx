import type { Metadata, Viewport } from "next";
import Link from "next/link";
import PendingBar from "@/app/PendingBar";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { TOPICS, topicMeta } from "@/lib/topics";
import Pwa from "./Pwa";
import GlobalSearch from "./GlobalSearch";
import "./globals.css";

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
    <html lang="en" data-scroll-behavior="smooth" className={`${plexSans.variable} ${plexMono.variable}`}>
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
          <p>Practice a little every day. Say the answer out loud before you open it.</p>
          <p><a href="https://github.com/lakshaykumar-dev/dev-interview-prep">Source on GitHub</a></p>
        </footer>
      </body>
    </html>
  );
}
