"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clampDay } from "@/lib/dates";
import { useTodayNumber } from "@/lib/progress";

/** "Today" depends on the reader's clock and saved shift, so the browser decides it. */
export function GoToToday() {
  const today = useTodayNumber();
  const router = useRouter();
  useEffect(() => {
    if (today !== null) router.replace(`/day/${clampDay(today)}`);
  }, [today, router]);
  return <p>Opening today&apos;s plan.</p>;
}
