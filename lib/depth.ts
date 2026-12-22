"use client";
import { useSyncExternalStore } from "react";

export type Depth = "short" | "full";
const KEY = "roadmap-depth";
const listeners = new Set<() => void>();
let depth: Depth | null = null;

function current(): Depth {
  if (depth === null) {
    try { depth = localStorage.getItem(KEY) === "short" ? "short" : "full"; }
    catch { depth = "full"; }
  }
  return depth;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Which version of the lessons the reader wants. Remembered in this browser. */
export const useDepth = () => useSyncExternalStore(subscribe, current, () => "full" as const);

export function setDepth(next: Depth) {
  depth = next;
  try { localStorage.setItem(KEY, next); } catch { /* works until the page closes */ }
  listeners.forEach(l => l());
}
