import type { Dsa, Sql } from "./plan";

type Failure = { error: string };

/** User code runs in a throwaway worker, so an endless loop cannot freeze the page. */
function runInWorker<T>(source: string, ms: number): Promise<T | Failure> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (value: T | Failure) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => finish({ error: "It ran for too long. Look for a loop that never ends." }), ms);
    worker.onmessage = e => finish(e.data);
    worker.onerror = e => { e.preventDefault(); finish({ error: e.message || "Your code has a syntax error." }); };
  });
}

export type TestResult = { call: string; got: string; want: string };

export function runTests(code: string, tests: Dsa["x"], help: string) {
  const body = tests.map(([call, want]) => `
    { let got; const want = J(${want});
      try { got = J(${call}); } catch (e) { got = "Error: " + e.message; }
      R.push({ call: ${JSON.stringify(call)}, got, want }); }`).join("");
  return runInWorker<{ results: TestResult[] }>(`${code}
;{ ${help}
  const J = x => x === undefined ? "undefined" : JSON.stringify(x), R = [];
  ${body}
  postMessage({ results: R }); }`, 4000);
}

type Cell = string | number | null;
export type Table = { columns: string[]; values: Cell[][] };
export type SqlResult = Failure | { table: Table; correct: boolean; message: string };

let engine: Promise<string> | undefined;
function loadEngine() {
  engine ??= fetch("/sql-asm.js")
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
    .catch(e => { engine = undefined; throw e; });
  return engine;
}

function rowsAsText(table: Table, sorted: boolean) {
  const rows = table.values.map(v => JSON.stringify(v.map(c => (typeof c === "number" ? Number(c.toFixed(3)) : c))));
  return (sorted ? rows.sort() : rows).join();
}

/** Runs each script on its own fresh copy of the practice tables. Gives the last result of each. */
async function runScripts(scripts: string[], schema: string): Promise<Failure | { tables: Table[] }> {
  let source: string;
  try { source = await loadEngine(); }
  catch { return { error: "The SQL engine did not load. Try again." }; }

  return runInWorker<{ tables: Table[] }>(`
    var module = { exports: {} }, exports = module.exports;
    ${source}
    ;(async () => {
      try {
        const SQL = await (module.exports.default || module.exports)();
        const run = (sql) => {
          const db = new SQL.Database();
          db.run(${JSON.stringify(schema)});
          const out = db.exec(sql);
          db.close();
          return out.at(-1) || { columns: [], values: [] };
        };
        postMessage({ tables: ${JSON.stringify(scripts)}.map(run) });
      } catch (e) { postMessage({ error: e.message }); }
    })()`, 12_000);
}

export async function runQuery(query: string, schema: string): Promise<Failure | Table> {
  const result = await runScripts([query], schema);
  return "error" in result ? result : result.tables[0];
}

export async function runSql(query: string, question: Sql, schema: string): Promise<SqlResult> {
  const result = await runScripts([query, question.c], schema);
  if ("error" in result) return result;

  const [mine, answer] = result.tables;
  const orderMatters = /ORDER BY[^()]*;?$/.test(question.c);
  const correct = rowsAsText(mine, !orderMatters) === rowsAsText(answer, !orderMatters);
  const onlyOrderWrong = !correct && rowsAsText(mine, true) === rowsAsText(answer, true);
  const message = correct ? "Correct. Your rows match the answer."
    : onlyOrderWrong ? "Right rows, wrong order. Check your ORDER BY."
    : `Not yet. You have ${mine.values.length} rows, the answer has ${answer.values.length}. Check the columns and their order too.`;
  return { table: mine, correct, message };
}

/** Runs inside the worker. Sends console output as it happens, then says when no work or timers are left. */
const JS_HOST = `
const show = (x, top, seen = []) => {
  if (typeof x === "string") return top ? x : JSON.stringify(x);
  if (typeof x === "bigint") return x + "n";
  if (typeof x === "function") return "[Function " + (x.name || "anonymous") + "]";
  if (typeof x !== "object" || x === null) return Object.is(x, -0) ? "-0" : String(x);
  if (x instanceof Error) return x.name + ": " + x.message;
  if (x instanceof Date || x instanceof RegExp) return String(x instanceof Date && !isNaN(x) ? x.toISOString() : x);
  if (x instanceof Promise) return "Promise";
  if (seen.includes(x)) return "[Circular]";
  const next = [...seen, x], in_ = v => show(v, false, next);
  if (Array.isArray(x)) return "[" + Array.from(x, in_).join(", ") + "]";
  if (x instanceof Map) return "Map {" + [...x].map(([k, v]) => in_(k) + " => " + in_(v)).join(", ") + "}";
  if (x instanceof Set) return "Set {" + [...x].map(in_).join(", ") + "}";
  const name = x.constructor && x.constructor !== Object ? x.constructor.name + " " : "";
  const body = Object.entries(x).map(([k, v]) => k + ": " + in_(v)).join(", ");
  return name + (body ? "{ " + body + " }" : "{}");
};
let count = 0, mainDone = false;
const send = (...a) => {
  if (++count <= 500) postMessage({ line: a.map(x => show(x, true)).join(" ") });
  else if (count === 501) postMessage({ line: "Only the first 500 lines are shown." });
};
for (const k of ["log", "info", "warn", "error", "debug"]) console[k] = send;
const live = new Set(), later = setTimeout.bind(self);
const fail = e => postMessage({ end: e instanceof Error ? e.name + ": " + e.message : "Error: " + show(e, true) });
const check = () => later(() => { if (mainDone && !live.size) postMessage({ end: "" }); }, 30);
const { setTimeout: st, clearTimeout: ct, setInterval: si, clearInterval: ci } = self;
self.setTimeout = (fn, ms, ...a) => { const t = st(() => { live.delete(t); check(); fn(...a); }, ms); live.add(t); return t; };
self.setInterval = (fn, ms, ...a) => { const t = si(fn, ms, ...a); live.add(t); return t; };
self.clearTimeout = self.clearInterval = t => { ct(t); ci(t); live.delete(t); check(); };
self.onunhandledrejection = e => { e.preventDefault(); fail(e.reason); };
`;

/** Runs JavaScript and reports each printed line. Returns a function that stops it. */
export function runJs(code: string, on: { line: (text: string) => void; end: (error: string) => void }) {
  const source = `${JS_HOST}
    try {
      const main = new (async () => {}).constructor(${JSON.stringify(code)});
      main().then(() => { mainDone = true; check(); }, fail);
    } catch (e) { fail(e); }`;
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const worker = new Worker(url);
  const stop = () => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); };
  const finish = (error: string) => { stop(); on.end(error); };
  const timer = setTimeout(() => finish("Stopped after 10 seconds. Look for a loop, timer or promise that never ends."), 10_000);
  worker.onmessage = e => ("line" in e.data ? on.line(e.data.line) : finish(e.data.end));
  worker.onerror = e => { e.preventDefault(); finish(e.message || "Your code has an error."); };
  return stop;
}
