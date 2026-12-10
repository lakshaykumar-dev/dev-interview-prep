import type { Question } from "@/lib/types";

/** The example box and the follow up questions shown under an answer. */
export default function AnswerExtras({ q }: { q: Question }) {
  return (
    <>
      {q.example && (
        <div className="example">
          <span className="example-label">Example</span>
          <p>{q.example}</p>
        </div>
      )}
      {q.followUps?.length ? (
        <div className="follow-ups">
          <h4>Follow up questions</h4>
          {q.followUps.map((f) => (
            <details key={f.q} className="follow-up">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      ) : null}
    </>
  );
}
