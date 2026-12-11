"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="status-page" role="alert">
      <h1>Something went wrong on this page</h1>
      <p>Your progress is safe, it is stored on this device. Try loading the page again. If you are offline, pages you opened before still work.</p>
      <div className="status-actions">
        <button className="btn btn-primary" onClick={() => reset()}>Try again</button>
        <Link href="/topics" className="btn">Back to all topics</Link>
      </div>
    </section>
  );
}
