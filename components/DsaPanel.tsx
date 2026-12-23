"use client";
import { useState } from "react";
import type { Dsa } from "@/lib/plan";
import { actions } from "@/lib/progress";
import { runTests, type TestResult } from "@/lib/runners";
import { ByDepth } from "./Depth";
import { CodeExample } from "./CodeLink";
import { Editor, useCode } from "./Editor";
import { Code, Reveal, Rich } from "./Rich";

type Run =
  | { state: "idle" | "running" }
  | { state: "error"; message: string }
  | { state: "done"; results: TestResult[] };

type Props = { k: number; problem: Dsa; help: string; teach?: React.ReactNode; answer?: React.ReactNode };

export function DsaPanel({ k, problem: d, help, teach, answer }: Props) {
  const id = `dsa-${k}`;
  const code = useCode(id, `${d.fn.startsWith("class") ? "" : "function "}${d.fn} {\n  \n}`);
  const [run, setRun] = useState<Run>({ state: "idle" });

  async function check() {
    setRun({ state: "running" });
    const r = await runTests(code, d.x, help);
    setRun("error" in r ? { state: "error", message: r.error } : { state: "done", results: r.results });
  }

  const examples = d.x.slice(0, 2).filter(([call]) => call.length < 90).map(([call, want]) => `${call}  // ${want}`);
  return (
    <>
      <ByDepth full={teach && <Reveal title="Learn the idea first">{teach}</Reveal>} />
      <p className="muted">{d.p}. {d.lv}.</p>
      <p><Rich text={d.s} /></p>
      <Code>{examples.join("\n") || "// Press Run tests to check your class"}</Code>
      {d.h.map((h, i) => <Reveal key={h} title={`Hint ${i + 1}`}><p><Rich text={h} /></p></Reveal>)}
      <p className="muted"><b>Method:</b> try alone for 15 minutes. Then open the answer and say why each line is there. Clear the editor and write it again from memory.</p>
      <Editor id={id} value={code} label={`Your JavaScript code for ${d.t}`} rows={10} />
      <div className="row gap-top">
        <button className="solid" onClick={check} disabled={run.state === "running"}>Run tests</button>
        <button onClick={() => { actions.setCode(id, null); setRun({ state: "idle" }); }}>Clear</button>
      </div>
      <div className="output" role="status"><Outcome run={run} /></div>
      <Reveal title="Show the answer">
        <ByDepth short={<p><Rich text={d.e} /></p>} full={answer && <>{answer}<h3>Final code</h3></>} />
        <CodeExample lang="js" title={d.t}>{d.c}</CodeExample>
        <p><b>Cost:</b> {d.o}</p>
      </Reveal>
    </>
  );
}

function Outcome({ run }: { run: Run }) {
  if (run.state === "running") return "Running";
  if (run.state === "error") return <p className="bad">{run.message}</p>;
  if (run.state !== "done") return null;
  const failed = run.results.filter(r => r.got !== r.want);
  const total = run.results.length;
  return (
    <>
      <p className={failed.length ? "bad" : "good"}>
        {total - failed.length} of {total} tests pass.{!failed.length && " Now say the time and space cost out loud."}
      </p>
      {failed.map(r => <Code key={r.call}>{`${r.call}\nexpected ${r.want}\ngot      ${r.got}`}</Code>)}
    </>
  );
}
