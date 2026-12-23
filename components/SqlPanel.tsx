"use client";
import Link from "next/link";
import { useState } from "react";
import type { Sql } from "@/lib/plan";
import { actions } from "@/lib/progress";
import { runSql, type SqlResult } from "@/lib/runners";
import { ByDepth } from "./Depth";
import { CodeExample } from "./CodeLink";
import { Editor, useCode } from "./Editor";
import { Code, DataTable, Reveal, Rich } from "./Rich";

type Props = { k: number; question: Sql; schema: string; teach?: React.ReactNode };

export function SqlPanel({ k, question: q, schema, teach }: Props) {
  const id = `sql-${k}`;
  const query = useCode(id);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SqlResult | null>(null);

  async function run() {
    if (!query.trim()) return setResult({ error: "Write a query first." });
    setBusy(true);
    setResult(await runSql(query, q, schema));
    setBusy(false);
  }

  const tables = schema.split("\n").filter(l => l.startsWith("CREATE")).join("\n").replaceAll("CREATE TABLE ", "");
  return (
    <>
      <ByDepth full={teach && <><Reveal title="Learn the idea first">{teach}</Reveal><h3>Your question</h3></>} />
      <p><Rich text={q.s} /></p>
      <Editor id={id} value={query} label={`Your SQL query for ${q.t}`} rows={6} />
      <div className="row gap-top">
        <button className="solid" onClick={run} disabled={busy}>Run query</button>
        <button onClick={() => { actions.setCode(id, null); setResult(null); }}>Clear</button>
      </div>
      <div className="output" role="status">{busy ? "Running" : result && <Outcome result={result} />}</div>
      <Reveal title="Show the tables">
        <Code>{tables}</Code><p>All rows are in the <Link href="/guide">Guide</Link>.</p>
      </Reveal>
      <Reveal title="Show the answer"><CodeExample lang="sql" title={q.s}>{q.c}</CodeExample><p><Rich text={q.n} /></p></Reveal>
    </>
  );
}

function Outcome({ result }: { result: SqlResult }) {
  if ("error" in result) return <p className="bad">{result.error}</p>;
  return (
    <>
      <p className={result.correct ? "good" : "bad"}>{result.message}</p>
      <DataTable columns={result.table.columns} rows={result.table.values.slice(0, 30)} />
    </>
  );
}
