"use client";
import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/theme-script";

type Theme = "light" | "dark";
const DARK = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

/** The reader's choice, or the device setting when nothing was chosen. */
function current(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia(DARK).matches ? "dark" : "light";
}
function subscribe(listener: () => void) {
  const device = matchMedia(DARK);
  listeners.add(listener);
  device.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    device.removeEventListener("change", listener);
  };
}
function choose(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* works until the page closes */ }
  listeners.forEach(l => l());
}

export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, current, () => null);
  return (
    <div className="switch" role="group" aria-label="Theme">
      <button aria-pressed={theme === "light"} onClick={() => choose("light")}>Light</button>
      <button aria-pressed={theme === "dark"} onClick={() => choose("dark")}>Dark</button>
    </div>
  );
}
