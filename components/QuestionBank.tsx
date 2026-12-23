"use client";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import type { Lang } from "@/lib/code-link";
import { CodeExample, CodeLink } from "./CodeLink";
import { Reveal, Rich } from "./Rich";

export type BankItem = {
  id: string; kind: "dsa" | "sql" | "talk"; day: number; title: string; topic: string;
  question?: string; answer: string; code?: string; cost?: string; lang?: Lang;
};
const KINDS = { dsa: "DSA", sql: "SQL", talk: "Interview" };

export function QuestionBank({ items }: { items: BankItem[] }) {
  const [text, setText] = useState("");
  const [kind, setKind] = useState<"all" | BankItem["kind"]>("all");
  const words = useDeferredValue(text).toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter(i => (kind === "all" || i.kind === kind)
    && words.every(w => `${i.title} ${i.topic}`.toLowerCase().includes(w)));

  return (
    <>
      <p className="muted" role="status">{shown.length} questions</p>
      <div className="find">
        <input type="search" value={text} onChange={e => setText(e.target.value)}
          placeholder="Search: joins, stack, JWT" aria-label="Search questions" />
        <select value={kind} onChange={e => setKind(e.target.value as typeof kind)} aria-label="Type">
          <option value="all">All types</option>
          {Object.entries(KINDS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
        </select>
      </div>
      {shown.map(i => (
        <Reveal key={i.id} title={i.title.replaceAll("`", "")}>
          <p className="muted">{KINDS[i.kind]}. <Link href={`/day/${i.day}`} prefetch={false}>Day {i.day}</Link></p>
          {i.question
            ? <><p><Rich text={i.question} /></p><CodeLink lang={i.lang} title={i.question} /><Reveal title="Answer"><Answer item={i} /></Reveal></>
            : <><Answer item={i} /><CodeLink lang={i.lang} title={i.title} /></>}
        </Reveal>
      ))}
      {!shown.length && <p>Nothing matches. Try a shorter word.</p>}
    </>
  );
}

const Answer = ({ item }: { item: BankItem }) => (
  <>
    <p><Rich text={item.answer} /></p>
    {item.code && <CodeExample lang={item.lang} title={item.title}>{item.code}</CodeExample>}
    {item.cost && <p><b>Cost:</b> {item.cost}</p>}
  </>
);
