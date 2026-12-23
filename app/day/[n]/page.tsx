import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Applications, Notes } from "@/components/DayFields";
import { CodeExample, CodeLink } from "@/components/CodeLink";
import { ByDepth, DepthSwitch } from "@/components/Depth";
import { DsaPanel } from "@/components/DsaPanel";
import { EnglishPanel } from "@/components/EnglishPanel";
import { InterviewQuestions } from "@/components/InterviewQuestions";
import { Prose, Reveal, Rich } from "@/components/Rich";
import { MemoryNotes } from "@/components/MemoryNotes";
import { Parts } from "@/components/Parts";
import { RecallDeck } from "@/components/RecallDeck";
import { SqlPanel } from "@/components/SqlPanel";
import { StationSign } from "@/components/StationSign";
import { TaskCard } from "@/components/TaskCard";
import { langOf } from "@/lib/code-link";
import { cards, days, plan, summaries, type BuildDay, type Day, type ReviewDay, type StudyDay } from "@/lib/plan";

type Props = { params: Promise<{ n: string }> };

export const dynamicParams = false; // only days 1 to 100 exist
export const generateStaticParams = () => days.map(d => ({ n: String(d.n) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { n } = await params;
  const day = days[Number(n) - 1];
  return day ? { title: `Day ${n}: ${day.title}` } : {};
}

export default async function DayPage({ params }: Props) {
  const { n } = await params;
  const day = days[Number(n) - 1];
  if (!day) notFound();
  return (
    <>
      <StationSign day={day.n} days={summaries} />
      <main className="wrap" key={day.n}>
        <DepthSwitch hasFull={hasFull(day)} />
        {day.tasks[0].key === "recall" && (
          <TaskCard day={day.n} task={day.tasks[0]}>
            <RecallDeck day={day.n} cards={cards} />
          </TaskCard>
        )}
        {day.kind === "study" && <Study day={day} />}
        {day.kind === "build" && <Build day={day} />}
        {day.kind === "review" && <Review day={day} />}
        <TaskCard day={day.n} task={day.tasks[day.tasks.length - 1]}>
          <EnglishPanel session={plan.english[day.n - 1]} request={plan.correction} />
        </TaskCard>
        <Notes day={day.n} />
      </main>
    </>
  );
}

/** Is there any in-depth content on this day, so that the switch has something to change? */
function hasFull(day: Day) {
  const { lesson, dsa, sat, review } = plan.deep;
  if (day.kind === "study") return Boolean(lesson[day.k] || dsa[day.k]);
  if (day.kind === "build") return Boolean(sat[day.week] || day.redo.some(k => dsa[k]));
  return Boolean(review[day.week] || mockProblems(day).some(k => dsa[k]));
}

/** The tasks that belong only to this kind of day. Recall and English are on every day. */
const mainTasks = (day: Day) => day.tasks.filter(t => t.key !== "recall" && t.key !== "english");

const Avoid = ({ text }: { text: string }) => <div className="avoid"><p><b>Avoid this:</b> <Rich text={text} /></p></div>;

function Problem({ k }: { k: number }) {
  const { teach, answer } = plan.deep.dsa[k] ?? {};
  return (
    <DsaPanel k={k} problem={plan.dsa[k]} help={plan.help}
      teach={teach && <Parts parts={teach} openFirst />} answer={answer && <Parts parts={answer} openFirst />} />
  );
}
/** The lesson, then the question. When it is repeated from memory, the lesson stays closed. */
function Query({ k, again = false }: { k: number; again?: boolean }) {
  const { teach = [], pg } = plan.deep.sql[k] ?? {};
  return (
    <>
      {again
        ? <Reveal title="Forgot it? Open the lesson"><Parts parts={teach} /></Reveal>
        : <><h3>1. Learn it (10 min)</h3><Parts parts={teach} openFirst /><h3>2. Your question</h3></>}
      <SqlPanel k={k} question={plan.sql[k]} schema={plan.schema} />
      {pg && !again && <><h3>3. PostgreSQL basics</h3><Parts parts={pg} /></>}
    </>
  );
}

function Study({ day }: { day: StudyDay }) {
  const lesson = plan.lessons[day.k];
  const full = plan.deep.lesson[day.k]?.full;
  const summary = <><Prose lines={lesson.body} /><CodeExample title={lesson.t}>{lesson.code}</CodeExample></>;
  const lang = langOf(lesson.code) ?? langOf(lesson.ans);
  const [learn, build, dsa, sql, apply] = mainTasks(day);
  return (
    <>
      <Avoid text={lesson.avoid} />
      <TaskCard day={day.n} task={learn} rank={lesson.rank}>
        <h3>1. Guess first (3 min)</h3>
        <p>Answer out loud before you read. Being wrong is fine.</p>
        <ul>{lesson.q.map(([q]) => <li key={q}><Rich text={q} /></li>)}</ul>
        <h3>2. Read</h3>
        <ByDepth short={summary} full={full && (
          <>
            <p className="muted">Open one part, read it, close it, and say it in your own words. Then open the next.</p>
            <Parts parts={full} openFirst />
          </>
        )} />
        <h3>3. Write it from memory (8 min)</h3>
        <p>Close every part above. Write the main ideas and one small code example. Then open the lesson and add what you missed.</p>
        <MemoryNotes k={day.k} />
        <h3>4. Check the two questions</h3>
        <InterviewQuestions items={lesson.q} lang={lang} />
        <p className="muted">When you tick this lesson, its questions join your Recall deck tomorrow.</p>
      </TaskCard>
      <TaskCard day={day.n} task={build}>
        <p><Rich text={lesson.drill} /></p>
        <p><b>You are done when:</b> <Rich text={lesson.done} /></p>
        <CodeLink lang={langOf(lesson.ans) ?? lang} title={lesson.drill} />
        <Reveal title="Show one good answer"><CodeExample title={`One good answer: ${lesson.t}`}>{lesson.ans}</CodeExample></Reveal>
      </TaskCard>
      <TaskCard day={day.n} task={dsa}><Problem k={day.k} /></TaskCard>
      <TaskCard day={day.n} task={sql}>
        {plan.sql[day.k] ? <Query k={day.k} /> : (
          <>
            <p>Write these again without looking.</p>
            {[day.k - 52, day.k - 30].map(k => <div key={k}><h3>{plan.sql[k].t}</h3><Query k={k} again /></div>)}
          </>
        )}
      </TaskCard>
      <TaskCard day={day.n} task={apply}>
        <p>{day.job.text}</p>
        {day.job.target > 0 && <Applications day={day.n} target={day.job.target} />}
        <p className="muted">Message templates are in the Guide.</p>
      </TaskCard>
    </>
  );
}

function Build({ day }: { day: BuildDay }) {
  const { saturday: s } = day;
  const guide = plan.deep.sat[day.week]?.guide;
  const [project, redo] = mainTasks(day);
  return (
    <>
      <Avoid text={`Do not start a second project. All 14 Saturdays go into ${plan.project.name}.`} />
      {day.week === 0 && <p>{plan.project.about}</p>}
      <TaskCard day={day.n} task={project}>
        <ul>{s.s.map(x => <li key={x}><Rich text={x} /></li>)}</ul>
        <p><b>You are done when:</b> <Rich text={s.d} /></p>
        <Reveal title="Help for this step"><p><Rich text={s.h} /></p></Reveal>
        <ByDepth full={guide && <><h3>Step-by-step guide</h3><Parts parts={guide} /></>} />
      </TaskCard>
      <TaskCard day={day.n} task={redo}>
        <p>These are this week&apos;s problems. Write each one from an empty editor. If you cannot, repeat that one on Monday.</p>
        {day.redo.map(k => <Reveal key={k} title={plan.dsa[k].t}><Problem k={k} /></Reveal>)}
      </TaskCard>
    </>
  );
}

/** Two problems already covered, picked by day number so they stay the same on every visit. */
function mockProblems(day: ReviewDay) {
  const covered = Math.max(...day.lessons) + 1;
  const a = (day.n * 7) % covered, b = (day.n * 13 + 3) % covered;
  return [a, a === b ? (b + 1) % covered : b];
}

function Review({ day }: { day: ReviewDay }) {
  const [mock, speak, review] = mainTasks(day);
  const guide = plan.deep.review[day.week]?.guide;
  return (
    <>
      <Avoid text="No new topics today. Finish in 2 hours, then rest properly." />
      <ByDepth full={guide && <div className="before-tasks"><h3>How to do this well</h3><Parts parts={guide} /></div>} />
      <TaskCard day={day.n} task={mock}>
        <p>Set 25 minutes for each. Talk while you code, as if someone is listening. No hints for the first 15 minutes.</p>
        {mockProblems(day).map(k => <div key={k}><h3>{plan.dsa[k].t}</h3><Problem k={k} /></div>)}
      </TaskCard>
      <TaskCard day={day.n} task={speak}>
        <p>Answer each in under 60 seconds and record it. Then compare.</p>
        {day.lessons.map(k => <InterviewQuestions key={k} items={plan.lessons[k].q} lang={langOf(plan.lessons[k].code)} />)}
      </TaskCard>
      <TaskCard day={day.n} task={review}>
        <p><b>Gate question:</b> <Rich text={day.gate} /></p>
        <p>
          If the answer is no, repeat that part before you move on. Then write three lines in the notes below:
          what worked, what did not, and one change for next week.
        </p>
      </TaskCard>
    </>
  );
}
