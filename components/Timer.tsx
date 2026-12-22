"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { duration } from "@/lib/dates";

const TimerContext = createContext<(minutes: number) => void>(() => {});

/** Lives in the layout, so the timer keeps running when you change page. */
export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!endAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [endAt]);

  function start(minutes: number) {
    const t = Date.now();
    setNow(t);
    setEndAt(t + minutes * 60_000);
  }
  const left = endAt ? Math.max(0, Math.round((endAt - now) / 1000)) : 0;
  return (
    <TimerContext value={start}>
      {children}
      {endAt && (
        <div className="timer">
          <span>{left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Time is up"}</span>
          <button onClick={() => setEndAt(null)}>Stop</button>
        </div>
      )}
    </TimerContext>
  );
}

export function TimerButton({ minutes, label }: { minutes: number; label?: string }) {
  const start = useContext(TimerContext);
  return <button onClick={() => start(minutes)}>{label ?? `Start ${duration(minutes)} timer`}</button>;
}
