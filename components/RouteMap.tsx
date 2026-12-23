"use client";
import Link from "next/link";
import { dateOf, shortDate } from "@/lib/dates";
import type { DaySummary, Phase, Rank, TaskKey } from "@/lib/plan";
import { fraction, recordOf, useProgress, useTodayNumber } from "@/lib/progress";
import { RANKS, RankBadge } from "./RankBadge";
import { fill } from "./StationSign";

export function RouteMap({ days, phases }: { days: DaySummary[]; phases: Phase[] }) {
  const progress = useProgress();
  const today = useTodayNumber();
  const count = (key: TaskKey) => days.filter(d => recordOf(progress, d.n).done[key]).length;
  const applied = days.reduce((sum, d) => sum + (recordOf(progress, d.n).applied ?? 0), 0);
  const numbers = [
    [`${days.filter(d => fraction(progress, d) === 1).length} / 100`, "full days done"],
    [`${count("dsa")} / 72`, "DSA solved"],
    [`${count("sql")} / 72`, "SQL days done"],
    [`${count("english")} / 100`, "English sessions"],
    [String(applied), "applications sent"],
  ];
  const weeks: DaySummary[][] = [];
  for (const d of days) (weeks[d.week] ??= []).push(d);

  return (
    <>
      <div className="numbers">{numbers.map(([value, label]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}</div>
      <ul className="ranks" aria-label="What the colours mean">{(Object.keys(RANKS) as Rank[]).map(rank => (
        <li key={rank}><RankBadge rank={rank} /> <b>{days.filter(d => d.rank === rank).length} lessons.</b> {RANKS[rank].about}</li>
      ))}</ul>
      <div className="weeks">{weeks.map((list, week) => (
        <section className="week" key={week}>
          <h2>Week {week + 1}</h2>
          <p className="muted">{phases.find(([, from, to]) => list[0].n >= from && list[0].n <= to)?.[0]}</p>
          <div className="stops">{list.map(d => (
            <Link key={d.n} href={`/day/${d.n}`} prefetch={false} data-rank={d.rank} className={d.n === today ? "current" : undefined}>
              <i style={fill(fraction(progress, d))} />
              <span className="when">{shortDate(dateOf(d.n, progress.shift))}</span>
              <span>{d.title}{d.rank && <>{" "}<RankBadge rank={d.rank} /></>}{d.note && <small>{d.note}</small>}</span>
            </Link>
          ))}</div>
        </section>
      ))}</div>
    </>
  );
}
