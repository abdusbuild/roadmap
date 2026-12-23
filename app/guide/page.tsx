import type { Metadata } from "next";
import { Backup, CopyButton, MovePlan } from "@/components/GuideTools";
import { DataTable, Reveal } from "@/components/Rich";
import { plan } from "@/lib/plan";

export const metadata: Metadata = { title: "Guide" };

const PATTERNS = [
  ["Pair, count, seen before", "Hash map or Set"],
  ["Sorted array, pair, triplet", "Two pointers"],
  ["Longest or shortest continuous part", "Sliding window"],
  ["Continuous part with a sum, negatives allowed", "Prefix sum + Map"],
  ["Sorted, or smallest value that works", "Binary search"],
  ["Next greater, brackets", "Stack"],
  ["Top k, kth largest", "Heap"],
  ["Tree level by level, fewest steps", "BFS"],
  ["All paths, connected cells", "DFS"],
  ["Order with requirements", "Topological sort"],
  ["All combinations", "Backtracking"],
  ["Best value or number of ways, repeated subproblems", "Dynamic programming"],
  ["Overlapping times", "Sort by start"],
];

const MESSAGES = [
  ["Asking for a referral",`Hi [name], I'm Abdus, a full-stack developer (TypeScript, Node, PostgreSQL, React). I saw the [role] opening at [company] and it fits what I've been building: [one line and link].

If you think it's a fair match, would you be open to referring me? The job link and my resume are below, so it should take only a minute. If not, no problem at all, and thank you for reading.`],
  ["Writing to a founder",`Hi [name], I used [product] and noticed [one specific, true thing]. I build full-stack products for small businesses, most recently [project, result, link].

If you need a junior engineer who can talk to customers and ship, I'd love 15 minutes. I'm also happy to do a paid trial task.`],
  ["Following up after 7 days",`Hi [name], I'm checking in on my application for [role]. Since then I've [one new thing you shipped, with link]. Is there anything else I can send to help your decision? Thank you for your time.`]];

/** Turns CREATE and INSERT lines into tables, so the data lives only in content/schema.sql. */
function practiceTables() {
  return [...plan.schema.matchAll(/CREATE TABLE (\w+) \((.*)\);/g)].map(([, name, body]) => {
    const columns = body.split(/, (?=[a-z_]+ (?:INT|TEXT|DATE))/).map(c => c.split(" ")[0]);
    const values = plan.schema.match(new RegExp(`INSERT INTO ${name} VALUES \\((.*)\\);`))?.[1] ?? "";
    const rows = values.split("),(").map(r => r.split(",").map(v => v.replace(/^'|'$/g, "")));
    return { name, columns, rows };
  });
}

export default function GuidePage() {
  return (
    <main className="wrap guide">
      <h1>How to use each day</h1>
      <ul>
        <li><b>Recall (15 min).</b> Up to 15 questions from earlier days. Answer before you look, and be honest. A missed card comes back tomorrow.</li>
        <li><b>Learn (60 min).</b> Guess, read, write it from memory, then check. Type the code, never paste it.</li>
        <li><b>Build without AI (90 min).</b> Empty file, official docs allowed. Stuck for 20 minutes? Read the answer, close it, write it again from memory.</li>
        <li><b>DSA (45 min).</b> 5 min understand, 10 min plan on paper, 20 min code, 10 min compare. Open hint 1 only after 15 minutes.</li>
        <li><b>SQL (30 min).</b> Read the short lesson first. Guess the number of rows before you press Run. Days 6 to 24 also teach PostgreSQL basics, to try on your laptop.</li>
        <li><b>Applications.</b> From day 20, this is as important as study.</li>
      </ul>
      <p>Tick a task only when you could do it again tomorrow. A false tick hurts only you.</p>

      <h2>How to practise English</h2>
        <ul>
        <li><b>Get corrected after round one, every day.</b> Voice typing can quietly fix your grammar, so also ask a person to listen once a week.</li>
        <li><b>Keep talking.</b> Correct yourself after the round, not in the middle.</li>
        <li><b>Think in English for small things:</b> what you see, what you&apos;ll do next. Don&apos;t translate from Hindi.</li>
        <li><b>Speak to a real person twice a week,</b> even for 10 minutes. No website can replace that.</li>
        </ul>
        <p>25 minutes a day is about 42 hours in 100 days. That can make you clear and confident in interviews. For wider fluency, also use English outside this plan.</p>

      <h2>What to avoid for 100 days</h2>
      <ul>
        <li>Free demos and new side projects. Paying work only, 4 hours a day at most.</li>
        <li>Kubernetes, blockchain, training models, a second frontend framework, paid certificates.</li>
        <li>Watching solutions before trying. It feels like learning and is not.</li>
        <li>Changing the plan because of a new video. Finish first.</li>
        <li>Any company that asks you to pay, or to work for free.</li>
      </ul>

      <h2>Why the plan works this way</h2>
      <p>Each method below has research behind it. This exact 100-day plan has not been tested, so watch your own results too.</p>
      {plan.evidence.map(e => (
        <Reveal key={e.m} title={`${e.m}: ${e.s.toLowerCase()}`}>
          <p>{e.f}</p>
          <p><b>In this plan:</b> {e.h}.</p>
          <p><a href={e.u} target="_blank" rel="noopener noreferrer">Read the source</a></p>
        </Reveal>
      ))}

      <h2>Which DSA pattern to use</h2>
      <DataTable columns={["You see", "Try"]} rows={PATTERNS} />

      <h2>Practice tables for SQL</h2>
      <p>The same small shop is used in every SQL question. The runner here uses SQLite. For PostgreSQL on your laptop, copy the full script.</p>
      {practiceTables().map(t => (
        <Reveal key={t.name} title={`${t.name} (${t.rows.length} rows)`}><DataTable columns={t.columns} rows={t.rows} /></Reveal>
      ))}
      <CopyButton text={plan.schema} label="Copy the full script" />

      <h2>Messages you can adapt</h2>
      <p className="muted">Replace everything in square brackets with something true.</p>
      {MESSAGES.map(([title, text]) => (
        <Reveal key={title} title={title}><p className="message">{text}</p><p><CopyButton text={text} /></p></Reveal>
      ))}

      <h2>If it is not working</h2>
      <ul>
        <li><b>About 150 good applications, fewer than 5 interviews:</b> fix the resume and the type of job you apply for.</li>
        <li><b>Interviews but no offers:</b> fix performance. Do 3 mock interviews a week.</li>
        <li><b>Under 18 study hours for two weeks:</b> cut client work. The plan is already failing.</li>
      </ul>
      <p>These limits are rules of thumb, not guarantees. Nobody can promise a job on day 100.</p>

      <h2>Move the plan</h2>
      <MovePlan />

      <h2>Back up your progress</h2>
      <Backup />
    </main>
  );
}
