"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const SECONDS = 5;
export const NAME_KEY = "speaker-name";

type State =
  | { kind: "intro" }
  | { kind: "recording"; left: number }
  | { kind: "checking" }
  | { kind: "heard"; name: string | null; transcript: string }
  | { kind: "problem"; title: string; detail: string };

// "My name is lakshay kumar" -> "Lakshay Kumar". Short replies like "Lakshay" are taken as the name.
function nameFrom(text: string) {
  const clean = text.replace(/[^\p{L}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
  const said = clean.match(/(?:my name is|my name's|name is|i am|i'm|this is|it's|mera naam|myself)\s+(.+)/i)?.[1] ?? (clean.split(" ").length <= 3 ? clean : "");
  const words = said.replace(/\s+(hai|here|speaking)$/i, "").split(" ").filter(Boolean).slice(0, 2);
  return words.length ? words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ") : null;
}

export default function MicTest({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<State>({ kind: "intro" });
  const [level, setLevel] = useState(0);
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => {
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = before;
      cleanup.current();
    };
  }, []);

  async function start() {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return setState({ kind: "problem", title: "The browser blocked the microphone", detail: "Click the lock or mic icon in the address bar, allow the microphone for this site, then test again." });
    }

    // Live level meter, and the loudest moment, so a silent mic is caught before anything is sent
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let peak = 0;
    let frame = 0;
    const read = () => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((s, v) => s + v * v, 0) / samples.length);
      peak = Math.max(peak, rms);
      setLevel(Math.min(1, rms * 8));
      frame = requestAnimationFrame(read);
    };
    read();

    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const began = Date.now();
    const tick = setInterval(() => {
      const left = SECONDS - Math.floor((Date.now() - began) / 1000);
      if (left <= 0) recorder.stop();
      else setState({ kind: "recording", left });
    }, 200);
    let cancelled = false;
    const stopAll = () => {
      clearInterval(tick);
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((t) => t.stop());
      if (ctx.state !== "closed") ctx.close();
    };
    cleanup.current = () => {
      cancelled = true;
      if (recorder.state === "recording") recorder.stop();
      stopAll();
    };

    recorder.onstop = async () => {
      stopAll();
      if (cancelled) return;
      if (peak < 0.01) {
        return setState({ kind: "problem", title: "No sound reached the browser", detail: "Your mic is connected but silent. Check that it is not muted and that the right mic is picked in your system or browser settings." });
      }
      setState({ kind: "checking" });
      const form = new FormData();
      const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
      form.append("audio", new Blob(chunks, { type: recorder.mimeType }), `mic.${ext}`);
      try {
        const res = await fetch("/api/mic-test", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) return setState({ kind: "problem", title: "Sarvam AI did not get your audio", detail: data.error ?? "Try again in a moment." });
        const transcript: string = data.transcript ?? "";
        if (!transcript) return setState({ kind: "problem", title: "Sarvam AI got the audio but heard no words", detail: "Your mic works, but the sound is too quiet or noisy. Move closer to the mic or find a quieter spot." });
        const name = nameFrom(transcript);
        if (name) localStorage.setItem(NAME_KEY, name);
        setState({ kind: "heard", name, transcript });
      } catch {
        setState({ kind: "problem", title: "Could not reach the server", detail: "Check your internet connection and try again." });
      }
    };
    recorder.start();
    setState({ kind: "recording", left: SECONDS });
  }

  const close = () => {
    cleanup.current();
    onClose();
  };

  return createPortal(
    <div className="assess-focus" role="dialog" aria-modal="true" aria-labelledby="mic-test-title">
      <p className="assess-focus-label">Mic test</p>
      {state.kind === "intro" && (
        <>
          <h2 id="mic-test-title">Say your name</h2>
          <p className="mic-test-text">Press Start and say something like “My name is Riya”. Sarvam AI listens and greets you by name, so you know your mic and the scoring both work.</p>
          <div className="assess-focus-actions">
            <button className="btn btn-primary" onClick={start} autoFocus>Start</button>
            <button className="btn" onClick={close}>Close</button>
          </div>
        </>
      )}
      {state.kind === "recording" && (
        <>
          <h2 id="mic-test-title">Say your name now</h2>
          <div className="mic-meter" aria-hidden><span style={{ transform: `scaleX(${level})` }} /></div>
          <p className="assess-focus-time" role="timer"><span className="rec-dot" aria-hidden /> {state.left}s left</p>
          <div className="assess-focus-actions"><button className="btn" onClick={close}>Cancel</button></div>
        </>
      )}
      {state.kind === "checking" && (
        <p className="assess-focus-time" role="status"><span className="spinner" aria-hidden /> Sending to Sarvam AI…</p>
      )}
      {state.kind === "heard" && (
        <>
          <h2 id="mic-test-title">{state.name ? `Hi, ${state.name}!` : "We heard you"}</h2>
          <p className="mic-test-text">Your mic works and Sarvam AI heard you clearly. You are ready to answer out loud.</p>
          <p className="mic-test-heard">We heard “{state.transcript}”</p>
          <div className="assess-focus-actions">
            <button className="btn btn-primary" onClick={close} autoFocus>Done</button>
            <button className="btn" onClick={start}>Test again</button>
          </div>
        </>
      )}
      {state.kind === "problem" && (
        <>
          <h2 id="mic-test-title">{state.title}</h2>
          <p className="mic-test-text">{state.detail}</p>
          <div className="assess-focus-actions">
            <button className="btn btn-primary" onClick={start} autoFocus>Test again</button>
            <button className="btn" onClick={close}>Close</button>
          </div>
        </>
      )}
    </div>,
    document.body,
  );
}
