import raw from "@/data/plan.json";

/** How likely a lesson is to come up in interviews for 0 to 1 year roles. Set by the RANK line in content/lessons-*.txt. */
export type Rank = "must" | "medium" | "low";
export type Lesson = {
  t: string; rank: Rank; body: string[]; q: string[][]; code: string;
  drill: string; done: string; ans: string; avoid: string;
};
export type Dsa = {
  t: string; p: string; lv: string; fn: string; s: string;
  h: string[]; e: string; o: string; c: string; x: string[][];
};
export type Sql = { t: string; s: string; c: string; n: string };
export type Saturday = { t: string; s: string[]; d: string; h: string };
/** One speaking session: a point, fixes [wrong, right], phrases, a text to read aloud, a talk and a check. */
export type English = { t: string; p: string[]; x: string[][]; plus: string; s: string; talk: string; c: string[]; own?: boolean };
export type Evidence = { m: string; s: string; f: string; h: string; u: string };

/** One piece of a full lesson. See content/deep/README.md for the source format. */
export type Block =
  | { p: string } | { ul: string[] } | { ol: string[] }
  | { code: string; out?: string; pg?: boolean }
  | { level: string; q: string; a: Block[] }
  | { link: string; text: string };
export type Part = { t: string; b: Block[] };
type Deep = Partial<Record<string, { full?: Part[]; teach?: Part[]; answer?: Part[]; guide?: Part[]; pg?: Part[] }>>;
export type Phase = [name: string, from: number, to: number];

type Plan = {
  start: string; lessons: Lesson[]; dsa: Dsa[]; help: string; sql: Sql[]; schema: string;
  phases: Phase[]; project: { name: string; about: string };
  sat: Saturday[]; gates: string[]; early: string[]; apply: [text: string, target: number][];
  english: English[]; correction: string; evidence: Evidence[];
  deep: { lesson: Deep; dsa: Deep; sql: Deep; sat: Deep; review: Deep };
};
export const plan = raw as unknown as Plan;

export type TaskKey = "learn" | "build" | "dsa" | "sql" | "apply" | "project" | "redo" | "mock" | "speak" | "review" | "english" | "recall";
export type Task = { key: TaskKey; title: string; minutes: number };
type Base = { n: number; week: number; title: string; tasks: Task[] };
export type StudyDay = Base & { kind: "study"; k: number; job: { text: string; target: number } };
export type BuildDay = Base & { kind: "build"; saturday: Saturday; redo: number[] };
export type ReviewDay = Base & { kind: "review"; gate: string; lessons: number[] };
export type Day = StudyDay | BuildDay | ReviewDay;

export const TOTAL_DAYS = 100;

function makeDays(): Day[] {
  const [y, m, d] = plan.start.split("-").map(Number);
  const days: Day[] = [];
  let k = 0, sat = 0, week = 0;
  const studiedThisWeek = () =>
    days.filter((x): x is StudyDay => x.kind === "study" && x.week === week).map(x => x.k);

  for (let n = 1; n <= TOTAL_DAYS; n++) {
    const weekday = new Date(y, m - 1, d + n - 1).getDay();
    if (weekday === 6) {
      const saturday = plan.sat[sat++];
      days.push({
        kind: "build", n, week, title: saturday.t, saturday, redo: studiedThisWeek(),
        tasks: [
          { key: "project", title: `Project: ${saturday.t}`, minutes: 165 },
          { key: "redo", title: "Solve again without notes", minutes: 60 },
        ],
      });
    } else if (weekday === 0) {
      days.push({
        kind: "review", n, week, title: "Test and rest", gate: plan.gates[week], lessons: studiedThisWeek(),
        tasks: [
          { key: "mock", title: "Mock interview", minutes: 60 },
          { key: "speak", title: "Answer out loud", minutes: 30 },
          { key: "review", title: "Week review", minutes: 20 },
        ],
      });
      week++;
    } else {
      const early = k < plan.early.length;
      const [text, target] = early ? [plan.early[k], 0] : plan.apply[weekday - 1];
      const title = plan.lessons[k].t;
      days.push({
        kind: "study", n, week, k, title, job: { text, target },
        tasks: [
          { key: "learn", title: `Learn: ${title}`, minutes: 60 },
          { key: "build", title: "Build without AI", minutes: 90 },
          { key: "dsa", title: `DSA: ${plan.dsa[k].t}`, minutes: 45 },
          { key: "sql", title: plan.sql[k] ? `SQL: ${plan.sql[k].t}` : "SQL: two from memory", minutes: 30 },
          { key: "apply", title: early ? "Get ready to apply" : "Job applications", minutes: early ? 30 : 45 },
        ],
      });
      k++;
    }
  }
  days.forEach((day, i) => {
    day.tasks = [
      ...(i > 0 ? [{ key: "recall", title: "Recall from earlier days", minutes: 15 } as const] : []),
      ...day.tasks,
      { key: "english", title: `English: ${plan.english[i].t}`, minutes: 25 },
    ];
  });
  return days;
}
export const days = makeDays();

/** A question for the Recall deck. It joins the deck after task `need` on day `n` is ticked. */
export type Card = { id: string; n: number; need: TaskKey; tag: string; q: string; a: string };
export const cards: Card[] = days.flatMap(day => {
  const list: Card[] = [];
  if (day.kind === "study") {
    const lesson = plan.lessons[day.k], dsa = plan.dsa[day.k];
    lesson.q.forEach(([q, a], i) => list.push({ id: `L${day.k}-${i}`, n: day.n, need: "learn", tag: lesson.t, q, a }));
    list.push({
      id: `D${day.k}`, n: day.n, need: "dsa", tag: `DSA: ${dsa.t}`,
      q: `${dsa.s} Which pattern fits, and what is the key idea?`, a: `${dsa.p}. ${dsa.e}`,
    });
  }
  const fix = plan.english[day.n - 1].x[0];
  if (fix) list.push({ id: `E${day.n}`, n: day.n, need: "english", tag: "English", q: `Correct this sentence: ${fix[0]}`, a: fix[1] });
  return list;
});

/** The small part of each day that the header and route need in the browser. */
export type DaySummary = { n: number; week: number; title: string; note: string; rank?: Rank; tasks: TaskKey[] };
export const summaries: DaySummary[] = days.map(d => ({
  n: d.n, week: d.week, title: d.title,
  note: d.kind === "study" ? plan.dsa[d.k].t : "",
  rank: d.kind === "study" ? plan.lessons[d.k].rank : undefined,
  tasks: d.tasks.map(t => t.key),
}));
