/** Text with `code` marks, as React nodes. No raw HTML is ever inserted. */
export function Rich({ text }: { text: string }) {
  return text.split(/`([^`]+)`/g).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

export function Prose({ lines }: { lines: string[] }) {
  const blocks: (string | string[])[] = [];
  for (const line of lines) {
    if (!line.startsWith("- ")) { blocks.push(line); continue; }
    const last = blocks.at(-1);
    if (Array.isArray(last)) last.push(line.slice(2));
    else blocks.push([line.slice(2)]);
  }
  return blocks.map((b, i) => Array.isArray(b)
    ? <ul key={i}>{b.map((x, j) => <li key={j}><Rich text={x} /></li>)}</ul>
    : <p key={i}><Rich text={b} /></p>);
}

export const Code = ({ children }: { children: string }) => <pre tabIndex={0}><code>{children}</code></pre>;

export const Reveal = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details><summary>{title}</summary><div>{children}</div></details>
);

export const InterviewQuestions = ({ items }: { items: string[][] }) =>
  items.map(([q, a]) => <Reveal key={q} title={q.replaceAll("`", "")}><p><Rich text={a} /></p></Reveal>);

export function DataTable({ columns, rows }: { columns: string[]; rows: (string | number | null)[][] }) {
  return (
    <div className="scroll"><table>
      <thead><tr>{columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c ?? "NULL"}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
