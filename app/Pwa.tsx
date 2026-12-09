"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };

// Registers the service worker, saves every page for offline use, and shows an Install button when the browser allows it.
export default function Pwa({ pages }: { pages: string[] }) {
  const [install, setInstall] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
      // Save pages for offline use once, only the missing ones, after the page is idle,
      // and never on slow or data saving connections, so it never competes with your taps.
      const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      const slow = net?.saveData || /2g/.test(net?.effectiveType ?? "");
      const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 3000));
      if (!slow) {
        idle(async () => {
          const c = await caches.open("prep-v1");
          for (const p of pages) if (!(await c.match(p))) await c.add(p).catch(() => {});
        });
      }
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const onInstalled = () => setInstall(null);
    addEventListener("beforeinstallprompt", onPrompt);
    addEventListener("appinstalled", onInstalled);
    return () => {
      removeEventListener("beforeinstallprompt", onPrompt);
      removeEventListener("appinstalled", onInstalled);
    };
  }, [pages]);

  if (!install) return null;
  return (
    <button className="btn" onClick={() => install.prompt().then(() => setInstall(null))}>
      Install app
    </button>
  );
}
