"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { readSnippet, snippetId, type Lang } from "@/lib/code-link";
import { actions } from "@/lib/progress";
import { runJs, runQuery, type Table } from "@/lib/runners";
import { Editor, useCode } from "./Editor";
import { Code, DataTable, Reveal, Rich } from "./Rich";

const LANGS: Record<Lang, string> = { js: "JavaScript", ts: "TypeScript", react: "React", sql: "SQL", python: "Python" };
/** Languages this page cannot run. Each opens a free website instead. */
const SITES: Partial<Record<Lang, { name: string; url: string }>> = {
  ts: { name: "TypeScript Playground", url: "https://www.typescriptlang.org/play/" },
  react: { name: "StackBlitz", url: "https://vite.new/react-ts" },
  python: { name: "Online Python", url: "https://www.online-python.com/" },
};
const NEEDS_NODE = /^\s*import\s|\b(require|process|pool|redis|jwt|bcrypt|Buffer|app\.(use|get|post)|pipeline)\b/m;

function onHash(cb: () => void) {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
}

export function Playground({ schema }: { schema: string }) {
  const hash = useSyncExternalStore(onHash, () => location.hash, () => "");
  return <Workspace key={hash} hash={hash} schema={schema} />;
}

function Workspace({ hash, schema }: { hash: string; schema: string }) {
  const snippet = readSnippet(hash);
  const id = snippetId(snippet);
  const code = useCode(id, snippet.code);
  const [lang, setLang] = useState(snippet.lang);
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [table, setTable] = useState<Table | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const site = SITES[lang];

  function clearOutput() {
    stop.current?.();
    setLines([]); setTable(null); setNote(""); setError(""); setBusy(false);
  }

  async function run() {
    clearOutput();
    if (!code.trim()) return setError("Write some code first.");
    setBusy(true);
    if (lang === "sql") {
      const r = await runQuery(code, schema);
      setBusy(false);
      if ("error" in r) setError(r.error);
      else if (r.columns.length) setTable(r);
      else setNote("It ran. There are no rows to show.");
      return;
    }
    let printed = false;
    stop.current = runJs(code, {
      line: text => { printed = true; setLines(l => [...l, text]); },
      end: message => {
        setBusy(false);
        if (message) setError(message);
        else if (!printed) setNote("It ran but printed nothing. Use console.log(...) to see a value.");
      },
    });
  }

  async function copy() {
    try { await navigator.clipboard.writeText(code); setNote("Copied."); }
    catch { setError("Copying is blocked here. Select the code and copy it."); }
  }

  return (
    <>
      {snippet.title && <p><Rich text={snippet.title} /></p>}
      <div className="row lang">
        <select value={lang} aria-label="Language" onChange={e => { clearOutput(); setLang(e.target.value as Lang); }}>
          {Object.entries(LANGS).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
        <span className="muted">Your code is saved in this browser.</span>
      </div>
      <Editor id={id} value={code} label={`Your ${LANGS[lang]} code`} rows={13} />
      <div className="row gap-top">
        {!site && <button className="solid" onClick={run} disabled={busy}>{busy ? "Running" : "Run"}</button>}
        {!site && busy && lang === "js" && <button onClick={() => { stop.current?.(); setBusy(false); setNote("Stopped."); }}>Stop</button>}
        <button onClick={copy}>Copy</button>
        {site && <a className="button" href={site.url} target="_blank" rel="noopener noreferrer">Open {site.name}</a>}
        <button onClick={() => { clearOutput(); actions.setCode(id, null); }}>{snippet.code ? "Reset to the example" : "Clear"}</button>
        {snippet.code && <button onClick={() => { clearOutput(); actions.setCode(id, ""); }}>Empty the editor</button>}
      </div>
      {site && <p className="muted gap-top">{LANGS[lang]} does not run on this page. Type here, press Copy, then paste it into {site.name}.</p>}
      <div className="output" role="status">
        {lines.length > 0 && <Code>{lines.join("\n")}</Code>}
        {table && <DataTable columns={table.columns} rows={table.values.slice(0, 100)} />}
        {note && <p>{note}</p>}
        {error && <p className="bad">{error}</p>}
        {error && lang === "js" && NEEDS_NODE.test(code) &&
          <p>This code needs Node.js or a package, so it cannot run in a browser. Run it in VS Code.</p>}
        {error && lang === "sql" &&
          <p>This page uses SQLite with the practice tables. PostgreSQL-only commands and other tables must run on your laptop.</p>}
      </div>
      {lang === "sql" && <Reveal title="Show the practice tables">
        <Code>{schema.split("\n").filter(l => l.startsWith("CREATE")).join("\n").replaceAll("CREATE TABLE ", "")}</Code>
      </Reveal>}
    </>
  );
}
