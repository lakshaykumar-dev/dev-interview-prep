"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useScores } from "@/lib/scores";
import MicTest, { NAME_KEY } from "./MicTest";

const MAX_SECONDS = 90;
const PART_SECONDS = 25; // Sarvam speech to text takes at most 30 seconds per file

type Result = { transcript: string; score: number; summary: string; good: string[]; missing: string[]; tip: string };
type State =
  | { kind: "idle" }
  | { kind: "recording"; seconds: number }
  | { kind: "scoring" }
  | { kind: "done"; result: Result }
  | { kind: "error"; message: string };

const MIC = "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3";
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function Assess({ topic, id, q }: { topic: string; id: string; q: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [micTest, setMicTest] = useState(false);
  const { attempts, add } = useScores();
  const key = `${topic}/${id}`;
  const mine = attempts.filter((a) => a.key === key);
  const stop = useRef<() => void>(() => {});
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);

  // While you answer, a full screen panel shows only the question, so the answer stays out of sight
  const focused = state.kind === "recording" || state.kind === "scoring";
  useEffect(() => {
    if (!focused) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = before; };
  }, [focused]);

  async function start() {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setState({ kind: "error", message: "Allow microphone access in your browser to record your answer." });
      return;
    }
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
    const parts: { blob: Blob; ms: number }[] = [];
    let recorder: MediaRecorder;
    let partStart = 0;
    let finished = false;
    let cancelled = false;
    const began = Date.now();

    // Each part is its own complete file, so the server can send every part to speech to text on its own
    const startPart = () => {
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      partStart = Date.now();
      const ms0 = partStart;
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.onstop = () => {
        parts.push({ blob: new Blob(chunks, { type: recorder.mimeType }), ms: Date.now() - ms0 });
        if (finished) send();
        else startPart();
      };
      recorder.start();
    };

    const tick = setInterval(() => {
      const seconds = Math.floor((Date.now() - began) / 1000);
      if (seconds >= MAX_SECONDS) return finish();
      if (Date.now() - partStart >= PART_SECONDS * 1000) recorder.stop(); // onstop starts the next part
      setState({ kind: "recording", seconds });
    }, 250);

    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(tick);
      if (recorder.state === "recording") recorder.stop();
      else send();
    };
    cancel.current = () => {
      finished = true;
      cancelled = true;
      clearInterval(tick);
      stream.getTracks().forEach((t) => t.stop());
    };

    const send = async () => {
      stream.getTracks().forEach((t) => t.stop());
      if (cancelled) return;
      const usable = parts.filter((p) => p.ms > 800 && p.blob.size > 0);
      if (!usable.length) return setState({ kind: "error", message: "The recording was too short. Try again." });
      setState({ kind: "scoring" });
      const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
      const form = new FormData();
      form.append("topic", topic);
      form.append("id", id);
      usable.forEach((p, i) => form.append("audio", p.blob, `part${i}.${ext}`));
      try {
        const res = await fetch("/api/assess", { method: "POST", body: form });
        const data = await res.json();
        if (res.ok) add({ key, q, score: data.score, at: Date.now() });
        setState(res.ok ? { kind: "done", result: data } : { kind: "error", message: data.error ?? "Something went wrong. Try again." });
      } catch {
        setState({ kind: "error", message: "Could not reach the server. Check your connection and try again." });
      }
    };

    stop.current = finish;
    setState({ kind: "recording", seconds: 0 });
    startPart();
  }

  if (focused) {
    return createPortal(
      <div className="assess-focus" role="dialog" aria-modal="true" aria-labelledby="assess-focus-q">
        <p className="assess-focus-label">{localStorage.getItem(NAME_KEY) ? `Your turn, ${localStorage.getItem(NAME_KEY)}. Answer out loud` : "Answer out loud"}</p>
        <h2 id="assess-focus-q">{q}</h2>
        {state.kind === "recording" ? (
          <>
            <p className="assess-focus-time" role="timer">
              <span className="rec-dot" aria-hidden /> {fmt(state.seconds)} <span className="muted">/ {fmt(MAX_SECONDS)}</span>
            </p>
            <div className="assess-focus-actions">
              <button className="btn btn-primary" onClick={() => stop.current()} autoFocus>Stop and get score</button>
              <button className="btn" onClick={() => { cancel.current(); setState({ kind: "idle" }); }}>Cancel</button>
            </div>
          </>
        ) : (
          <p className="assess-focus-time" role="status"><span className="spinner" aria-hidden /> Listening to your answer and scoring it…</p>
        )}
      </div>,
      document.body,
    );
  }

  if (state.kind === "done") {
    const r = state.result;
    const band = r.score >= 8 ? "good" : r.score >= 5 ? "ok" : "low";
    return (
      <div className="assess assess-result" aria-live="polite">
        <div className="assess-head">
          <span className={`assess-score score-${band}`}>{r.score}<small>/10</small></span>
          <p>{r.summary}</p>
        </div>
        {r.good.length > 0 && (
          <>
            <h4>What you got right</h4>
            <ul>{r.good.map((g, i) => <li key={i}>{g}</li>)}</ul>
          </>
        )}
        {r.missing.length > 0 && (
          <>
            <h4>What to add</h4>
            <ul>{r.missing.map((g, i) => <li key={i}>{g}</li>)}</ul>
          </>
        )}
        {r.tip && <p className="assess-tip"><strong>Tip.</strong> {r.tip}</p>}
        <details className="assess-transcript">
          <summary>What we heard</summary>
          <p>{r.transcript}</p>
        </details>
        <div className="assess-foot">
          <button className="btn" onClick={start}>Try again</button>
          {mine.length > 1 && <span className="muted">Before this: {mine.slice(-6, -1).map((a) => a.score).join(", ")}</span>}
          <Link href="/scores" className="assess-history-link">All my scores</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="assess">
      <button className="btn assess-start" onClick={start}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={MIC} /></svg>
        Answer out loud and get a score
      </button>
      <span className="muted assess-note">
        {state.kind === "error" ? <span className="assess-error">{state.message}</span>
          : mine.length ? <>Last score {mine.at(-1)!.score}/10, best {Math.max(...mine.map((a) => a.score))}/10 in {mine.length} {mine.length === 1 ? "try" : "tries"}.</>
          : "Up to 1:30. Sarvam AI turns your voice into text and scores it."}
      </span>
      <span className="assess-links">
        <button className="link-btn" onClick={() => setMicTest(true)}>Test your mic</button>
        {mine.length > 0 && <Link href="/scores">All my scores</Link>}
      </span>
      {micTest && <MicTest onClose={() => setMicTest(false)} />}
    </div>
  );
}
