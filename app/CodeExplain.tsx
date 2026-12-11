"use client";

import { useState } from "react";

type Step = { from: number; to: number; explain: string };
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "open"; overview: string; steps: Step[] }
  | { kind: "hidden"; overview: string; steps: Step[] }
  | { kind: "error"; message: string };

/** A button under a code block. The AI walks through the code one line, or a few lines, at a time. */
export default function CodeExplain({ topic, id, code }: { topic: string; id: string; code: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const lines = code.trim().split("\n");

  async function explain() {
    if (state.kind === "hidden") return setState({ ...state, kind: "open" });
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/explain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, id }) });
      const data = await res.json();
      setState(res.ok ? { kind: "open", ...data } : { kind: "error", message: data.error ?? "Something went wrong. Try again." });
    } catch {
      setState({ kind: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  }

  if (state.kind === "open") {
    return (
      <div className="explain" aria-live="polite">
        <div className="explain-head">
          <h4>Line by line</h4>
          <button className="link-btn" onClick={() => setState({ ...state, kind: "hidden" })}>Hide</button>
        </div>
        <p className="explain-overview">{state.overview}</p>
        <ol className="explain-steps">
          {state.steps.map((s) => {
            const part = lines.slice(s.from - 1, s.to);
            const indent = Math.min(...part.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
            return (
              <li key={`${s.from}-${s.to}`}>
                <pre translate="no"><code>{part.map((l, i) => (
                  <span key={i}><span className="explain-ln" aria-hidden>{s.from + i}</span>{l.slice(indent)}{"\n"}</span>
                ))}</code></pre>
                <p>{s.explain}</p>
              </li>
            );
          })}
        </ol>
        <p className="muted explain-note">Written by NVIDIA AI. It can make mistakes, so check anything that looks wrong.</p>
      </div>
    );
  }

  return (
    <div className="explain-bar">
      <button className="ghost-btn" onClick={explain} disabled={state.kind === "loading"}>
        {state.kind === "loading" ? <><span className="spinner" aria-hidden /> Reading the code, this can take up to 20 seconds…</> : "Explain this code line by line"}
      </button>
      {state.kind === "error" && <span className="assess-error">{state.message}</span>}
    </div>
  );
}
