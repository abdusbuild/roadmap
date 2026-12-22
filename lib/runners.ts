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

export async function runSql(query: string, question: Sql, schema: string): Promise<SqlResult> {
  let source: string;
  try { source = await loadEngine(); }
  catch { return { error: "The SQL engine did not load. Try again." }; }

  const result = await runInWorker<{ mine: Table; answer: Table }>(`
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
        postMessage({ mine: run(${JSON.stringify(query)}), answer: run(${JSON.stringify(question.c)}) });
      } catch (e) { postMessage({ error: e.message }); }
    })()`, 12_000);
  if ("error" in result) return result;

  const { mine, answer } = result;
  const orderMatters = /ORDER BY[^()]*;?$/.test(question.c);
  const correct = rowsAsText(mine, !orderMatters) === rowsAsText(answer, !orderMatters);
  const onlyOrderWrong = !correct && rowsAsText(mine, true) === rowsAsText(answer, true);
  const message = correct ? "Correct. Your rows match the answer."
    : onlyOrderWrong ? "Right rows, wrong order. Check your ORDER BY."
    : `Not yet. You have ${mine.values.length} rows, the answer has ${answer.values.length}. Check the columns and their order too.`;
  return { table: mine, correct, message };
}
