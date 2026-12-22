/** First day of the plan. Keep it equal to START in scripts/build-content.mjs. Months count from 0. */
const START = { year: 2026, month: 11, day: 23 };
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const dateOf = (n: number, shiftWeeks: number) =>
  new Date(START.year, START.month, START.day + n - 1 + shiftWeeks * 7);
export const longDate = (d: Date) => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const shortDate = (d: Date) =>
  `${WEEKDAYS[d.getDay()].slice(0, 3)}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

/** Which plan day a date is. Below 1 means the plan has not started. */
export function dayNumber(date: Date, shiftWeeks: number) {
  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((midnight.getTime() - dateOf(1, shiftWeeks).getTime()) / 864e5) + 1;
}
export const clampDay = (n: number) => Math.min(100, Math.max(1, n));
export const duration = (minutes: number) => {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ");
};
