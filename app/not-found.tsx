import Link from "next/link";
import type { Metadata } from "next";
import { OpenSearchButton } from "./GlobalSearch";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="status-page">
      <h1>This page does not exist</h1>
      <p>The link may be old, or the topic was renamed. Search for the question, or go back to the topic list.</p>
      <div className="status-actions">
        <OpenSearchButton className="btn btn-primary">Search questions</OpenSearchButton>
        <Link href="/topics" className="btn">Back to all topics</Link>
      </div>
    </section>
  );
}
