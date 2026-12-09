"use client";

import { useMemo, useSyncExternalStore } from "react";

// Learned questions live in localStorage as a JSON array of "topic/id" keys.
const KEY = "learned";
const EVENT = "learned-change";

const subscribe = (cb: () => void) => {
  addEventListener("storage", cb);
  addEventListener(EVENT, cb);
  return () => {
    removeEventListener("storage", cb);
    removeEventListener(EVENT, cb);
  };
};

export function useLearned() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "[]", () => "[]");
  const learned = useMemo(() => new Set<string>(JSON.parse(raw)), [raw]);

  const toggle = (key: string) => {
    const next = new Set(learned);
    if (!next.delete(key)) next.add(key);
    localStorage.setItem(KEY, JSON.stringify([...next]));
    dispatchEvent(new Event(EVENT));
  };

  return { learned, toggle };
}
