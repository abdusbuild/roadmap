import type { Metadata } from "next";
import { QuestionBank, type BankItem } from "@/components/QuestionBank";
import { langOf } from "@/lib/code-link";
import { days, plan } from "@/lib/plan";

export const metadata: Metadata = { title: "Questions" };

const items: BankItem[] = days.flatMap(day => {
  if (day.kind !== "study") return [];
  const { k, n } = day, dsa = plan.dsa[k], sql = plan.sql[k], lesson = plan.lessons[k];
  const list: BankItem[] = [{
    id: `dsa-${k}`, kind: "dsa", lang: "js", day: n, title: dsa.t, topic: dsa.p,
    question: dsa.s, answer: dsa.e, code: dsa.c, cost: dsa.o,
  }];
  if (sql) list.push({ id: `sql-${k}`, kind: "sql", lang: "sql", day: n, title: sql.t, topic: sql.s, question: sql.s, answer: sql.n, code: sql.c });
  lesson.q.forEach(([title, answer], i) =>
    list.push({ id: `talk-${k}-${i}`, kind: "talk", lang: langOf(lesson.code), day: n, title, topic: lesson.t, answer }));
  return list;
});

export default function QuestionsPage() {
  return <main className="wrap"><h1>Every question in the plan</h1><QuestionBank items={items} /></main>;
}
