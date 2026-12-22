"use client";
import { useSyncExternalStore } from "react";
import { dayNumber } from "./dates";
import type { TaskKey } from "./plan";

export type DayRecord = { done: Partial<Record<TaskKey, boolean>>; notes: string; applied: number | null };
/** Box 0 to 4, the plan day the card is due, and the plan day it was last answered. */
export type CardState = [box: number, due: number, last: number];
export type Progress = {
  days: Record<string, DayRecord>; code: Record<string, string>; recall: Record<string, CardState>; shift: number;
};

const KEY = "roadmap-progress";
const EMPTY: Progress = { days: {}, code: {}, recall: {}, shift: 0 };
const BLANK: DayRecord = { done: {}, notes: "", applied: null };

let state = EMPTY;
let loaded = false;
let failed = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

const isObject = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

/** Stored and imported data is not trusted: keep only what has the right shape. */
export function parseProgress(text: string): Progress | null {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!isObject(raw) || !isObject(raw.days) || !isObject(raw.code)) return null;
  const days: Progress["days"] = {};
  for (const [n, r] of Object.entries(raw.days)) {
    if (!isObject(r)) continue;
    days[n] = {
      done: isObject(r.done) ? Object.fromEntries(Object.entries(r.done).filter(e => e[1] === true)) : {},
      notes: typeof r.notes === "string" ? r.notes : "",
      applied: typeof r.applied === "number" ? r.applied : null,
    };
  }
  const code = Object.fromEntries(
    Object.entries(raw.code).filter((e): e is [string, string] => typeof e[1] === "string"));
  const recall = Object.fromEntries(
    Object.entries(isObject(raw.recall) ? raw.recall : {}).filter((e): e is [string, CardState] =>
      Array.isArray(e[1]) && e[1].length === 3 && e[1].every(Number.isInteger)));
  return { days, code, recall, shift: Number.isInteger(raw.shift) ? Math.max(0, raw.shift as number) : 0 };
}

function read() {
  try { return parseProgress(localStorage.getItem(KEY) ?? "") ?? EMPTY; }
  catch { failed = true; return EMPTY; }
}
function write() {
  clearTimeout(timer);
  timer = undefined;
  try { localStorage.setItem(KEY, JSON.stringify(state)); failed = false; }
  catch { failed = true; }
}
function snapshot() {
  if (!loaded) { state = read(); loaded = true; }
  return state;
}
function update(next: Progress) {
  state = next;
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => { write(); if (failed) emit(); }, 250);
}

const flush = () => { if (timer) write(); };
const fromOtherTab = (e: StorageEvent) => {
  if (e.key !== KEY) return;
  clearTimeout(timer);
  timer = undefined;
  state = read();
  emit();
};
function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    addEventListener("storage", fromOtherTab);
    addEventListener("pagehide", flush);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    flush();
    removeEventListener("storage", fromOtherTab);
    removeEventListener("pagehide", flush);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => failed, () => false);
export const recordOf = (p: Progress, n: number) => p.days[n] ?? BLANK;
export const fraction = (p: Progress, d: { n: number; tasks: TaskKey[] }) =>
  d.tasks.filter(t => recordOf(p, d.n).done[t]).length / d.tasks.length;

export const actions = {
  patchDay(n: number, patch: Partial<DayRecord>) {
    const p = snapshot();
    update({ ...p, days: { ...p.days, [n]: { ...recordOf(p, n), ...patch } } });
  },
  setDone(n: number, key: TaskKey, value: boolean) {
    actions.patchDay(n, { done: { ...recordOf(snapshot(), n).done, [key]: value } });
  },
  setCode(id: string, text: string | null) {
    const p = snapshot(), code = { ...p.code };
    if (text === null) delete code[id]; else code[id] = text;
    update({ ...p, code });
  },
  setCard(id: string, card: CardState) {
    const p = snapshot();
    update({ ...p, recall: { ...p.recall, [id]: card } });
  },
  shift(weeks: number) {
    const p = snapshot();
    update({ ...p, shift: Math.max(0, p.shift + weeks) });
  },
  replace: update,
};

function everyHalfMinute(cb: () => void) {
  const t = setInterval(cb, 30_000);
  document.addEventListener("visibilitychange", cb);
  return () => { clearInterval(t); document.removeEventListener("visibilitychange", cb); };
}
/** Today's plan day. Null in server HTML, because only the browser knows the reader's date. */
export function useTodayNumber(): number | null {
  const { shift } = useProgress();
  const today = useSyncExternalStore(everyHalfMinute, () => new Date().toDateString(), () => null);
  return today ? dayNumber(new Date(today), shift) : null;
}
