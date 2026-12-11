"use client";

import { useMemo, useSyncExternalStore } from "react";

// Spoken answer scores live in localStorage, newest last, like the learned list in progress.ts.
export type Attempt = { key: string; q: string; score: number; at: number };

const KEY = "assessments";
const EVENT = "assessments-change";
const MAX = 500; // ponytail: oldest attempts drop off after 500, plenty for one person's prep

const subscribe = (cb: () => void) => {
  addEventListener("storage", cb);
  addEventListener(EVENT, cb);
  return () => {
    removeEventListener("storage", cb);
    removeEventListener(EVENT, cb);
  };
};

const save = (list: Attempt[]) => {
  localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX)));
  dispatchEvent(new Event(EVENT));
};

export function useScores() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "[]", () => "[]");
  const attempts = useMemo<Attempt[]>(() => JSON.parse(raw), [raw]);
  return {
    attempts,
    add: (a: Attempt) => save([...JSON.parse(localStorage.getItem(KEY) ?? "[]"), a]),
    clear: () => save([]),
  };
}
