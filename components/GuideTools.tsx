"use client";
import { useState } from "react";
import { dateOf, longDate } from "@/lib/dates";
import { actions, parseProgress, useProgress } from "@/lib/progress";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [said, setSaid] = useState<string | null>(null);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setSaid("Copied"); }
    catch { setSaid("Could not copy"); }
    setTimeout(() => setSaid(null), 1500);
  }
  return <button onClick={copy}>{said ?? label}</button>;
}

export function MovePlan() {
  const { shift } = useProgress();
  return (
    <>
      <p>
        Ill, travelling or stuck? Move every date by a week. Your ticks stay.{" "}
        {shift > 0 && `It is now moved by ${shift} ${shift === 1 ? "week" : "weeks"}. `}
        Day 100 is {longDate(dateOf(100, shift))}.
      </p>
      <div className="row">
        <button onClick={() => actions.shift(1)}>Move 1 week later</button>
        <button onClick={() => actions.shift(-1)} disabled={shift === 0}>Move 1 week earlier</button>
      </div>
    </>
  );
}

export function Backup() {
  const progress = useProgress();
  const [message, setMessage] = useState("");

  function save() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "roadmap-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Backup downloaded.");
  }
  async function restore(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target, file = input.files?.[0];
    if (!file) return;
    const next = parseProgress(await file.text());
    input.value = "";
    if (!next) return setMessage("That file is not a roadmap backup. Nothing was changed.");
    actions.replace(next);
    setMessage("Progress restored from the file.");
  }
  return (
    <>
      <p>Progress is saved in this browser only. Download a backup every Sunday. Restoring replaces what is here now.</p>
      <div className="row">
        <button onClick={save}>Download backup</button>
        <label className="button">
          Restore from file
          <input type="file" accept="application/json" className="hidden-input" onChange={restore} />
        </label>
      </div>
      <p role="status">{message}</p>
    </>
  );
}
