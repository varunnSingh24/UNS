"use client";

import { useCallback, useSyncExternalStore } from "react";

/** The guest's shortlist of studios, kept in this browser only (nothing is sent anywhere). */
const KEY = "uns:saved";
const EVENT = "uns:saved-change";
const EMPTY: string[] = [];

let cacheRaw: string | null = null;
let cache: string[] = EMPTY;

function read(): string[] {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache; // storage blocked: keep whatever this visit saved in memory
  }
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    cache = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useSaved() {
  const saved = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string) => {
    const now = read();
    const next = now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug];
    const raw = JSON.stringify(next);
    try {
      localStorage.setItem(KEY, raw);
    } catch {}
    cacheRaw = raw;
    cache = next;
    window.dispatchEvent(new Event(EVENT));
    return next.includes(slug);
  }, []);
  return { saved, toggle };
}
