"use client";
import { actions, recordOf, useProgress } from "@/lib/progress";

export function Notes({ day }: { day: number }) {
  const { notes } = recordOf(useProgress(), day);
  return (
    <div className="notes">
      <h3><label htmlFor="notes">Notes for day {day}</label></h3>
      <textarea id="notes" rows={4} value={notes} placeholder="Where did you get stuck? What must you repeat?"
        onChange={e => actions.patchDay(day, { notes: e.target.value })} />
    </div>
  );
}

export function Applications({ day, target }: { day: number; target: number }) {
  const { applied } = recordOf(useProgress(), day);
  return (
    <div className="applied">
      <label htmlFor="applied">Sent today (target {target})</label>
      <input id="applied" type="number" inputMode="numeric" min={0} max={200} value={applied ?? ""}
        onChange={e => {
          const n = Math.trunc(Number(e.target.value));
          actions.patchDay(day, { applied: e.target.value === "" ? null : Math.min(200, Math.max(0, n)) });
        }} />
    </div>
  );
}
