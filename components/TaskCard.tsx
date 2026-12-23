"use client";
import { useState } from "react";
import { duration } from "@/lib/dates";
import type { Rank, Task } from "@/lib/plan";
import { actions, recordOf, useProgress } from "@/lib/progress";
import { RANKS, RankBadge } from "./RankBadge";
import { TimerButton } from "./Timer";

export function TaskCard({ day, task, rank, children }: { day: number; task: Task; rank?: Rank; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const done = recordOf(useProgress(), day).done[task.key] ?? false;
  const panel = `panel-${task.key}`;
  return (
    <section className={done ? "task done" : "task"}>
      <div className="task-top">
        <input type="checkbox" className="tick" checked={done} aria-label={`Done: ${task.title}`}
          onChange={e => actions.setDone(day, task.key, e.target.checked)} />
        <button aria-expanded={open} aria-controls={panel} onClick={() => setOpen(o => !o)}>
          <b>{task.title}</b>
          {rank && <><RankBadge rank={rank} />{" "}</>}
          <span className="muted">{duration(task.minutes)}. {open ? "Tap to close" : "Tap to open"}</span>
        </button>
      </div>
      <div id={panel} className="task-body" hidden={!open}>
        {rank && <p className="rank-note" data-rank={rank}><b>{RANKS[rank].label}.</b> {RANKS[rank].about}</p>}
        {children}
        <div className="row"><TimerButton minutes={task.minutes} /></div>
      </div>
    </section>
  );
}
