"use client";
import Link from "next/link";
import { clampDay, dateOf, longDate } from "@/lib/dates";
import type { DaySummary } from "@/lib/plan";
import { fraction, useProgress, useTodayNumber } from "@/lib/progress";
import { RankBadge } from "./RankBadge";

const NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const Step = ({ to, children }: { to: number | null; children: string }) => to === null
  ? <span className="button off" aria-disabled="true">{children}</span>
  : <Link className="button" href={`/day/${to}`}>{children}</Link>;

export const fill = (part: number) => ({ "--fill": `${part * 360}deg` }) as React.CSSProperties;

export function StationSign({ day, days }: { day: number; days: DaySummary[] }) {
  const progress = useProgress();
  const today = useTodayNumber();
  const { title, rank } = days[day - 1];
  const date = dateOf(day, progress.shift);
  const monday = day - ((date.getDay() + 6) % 7);
  const now = today === null ? null : clampDay(today);
  const missed = today === null ? [] : days.filter(d => d.n < today && fraction(progress, d) < 1);

  return (
    <>
      <header className="station"><div className="wrap sign">
        <nav aria-label="Days">
          <Step to={day > 1 ? day - 1 : null}>Back</Step>
          <Step to={now === day ? null : now}>Today</Step>
          <Step to={day < days.length ? day + 1 : null}>Next</Step>
        </nav>
        <h1>Day {day}</h1>
        <p className="subtitle">{longDate(date)}. {title}{rank && <>{" "}<RankBadge rank={rank} /></>}</p>
        <div className="line">
          {NAMES.map((name, i) => {
            const d = days[monday + i - 1];
            if (!d) return <span key={name} className="stop off"><i />{name}</span>;
            const part = fraction(progress, d), on = d.n === day;
            return (
              <Link key={name} href={`/day/${d.n}`} className={on ? "stop on" : "stop"} aria-current={on ? "page" : undefined}
                aria-label={`Day ${d.n}, ${name}, ${Math.round(part * 100)} percent done`}>
                <i style={fill(part)} />{name}
              </Link>
            );
          })}
        </div>
      </div></header>
      {today !== null && today < 1 && (
        <div className="notice"><div className="wrap">
          Your plan starts {longDate(dateOf(1, progress.shift))}. You can look ahead now.
        </div></div>
      )}
      {missed.length > 0 && (
        <div className="notice"><div className="wrap">
          <span>{missed.length} earlier {missed.length === 1 ? "day has" : "days have"} unfinished work.</span>
          {missed.slice(-4).map(d => <Link key={d.n} href={`/day/${d.n}`}>Day {d.n}</Link>)}
          {missed.length > 4 && <Link href="/route">See all</Link>}
        </div></div>
      )}
    </>
  );
}
