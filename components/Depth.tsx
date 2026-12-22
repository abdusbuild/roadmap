"use client";
import { setDepth, useDepth } from "@/lib/depth";

export function DepthSwitch({ hasFull }: { hasFull: boolean }) {
  const depth = useDepth();
  if (!hasFull) return <p className="muted">This day has only the short version so far.</p>;
  return (
    <div className="depth">
      <div className="switch" role="group" aria-label="Lesson version">
        <button aria-pressed={depth === "short"} onClick={() => setDepth("short")}>Short</button>
        <button aria-pressed={depth === "full"} onClick={() => setDepth("full")}>In depth</button>
      </div>
      <span className="muted" role="status">{depth === "short" ? "Quick notes for revision" : "Full lesson, from base to medium-hard"}</span>
    </div>
  );
}

/** Shows one of two versions. Without a full version, the short one always shows. */
export function ByDepth({ short, full }: { short?: React.ReactNode; full?: React.ReactNode }) {
  return useDepth() === "full" && full ? full : short;
}
