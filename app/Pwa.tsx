"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };

// Registers the service worker, saves every page for offline use, and shows an Install button when the browser allows it.
export default function Pwa({ pages }: { pages: string[] }) {
  const [install, setInstall] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").then(() =>
        caches.open("prep-v1").then((c) => c.addAll(pages)).catch(() => {}),
      );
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
