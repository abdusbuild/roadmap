import type { Block, Part } from "@/lib/plan";
import { CodeExample } from "./CodeLink";
import { Code, Rich } from "./Rich";

/** A full lesson: parts that open one at a time, so a phone screen never shows a wall of text. */
export const Parts = ({ parts, openFirst = false }: { parts: Part[]; openFirst?: boolean }) =>
  parts.map((part, i) => (
    <details key={part.t} className="part" open={openFirst && i === 0}>
      <summary>{part.t}</summary>
      <div><Blocks blocks={part.b} /></div>
    </details>
  ));

const Blocks = ({ blocks }: { blocks: Block[] }) => blocks.map((block, i) => <OneBlock key={i} block={block} />);

function OneBlock({ block }: { block: Block }) {
  if ("p" in block) return <p><Rich text={block.p} /></p>;
  if ("ul" in block) return <ul>{block.ul.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ul>;
  if ("ol" in block) return <ol>{block.ol.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ol>;
  if ("link" in block) return <p><a href={block.link} target="_blank" rel="noopener noreferrer">{block.text}</a></p>;
  if ("q" in block) return (
    <details className="ask">
      <summary><small>{block.level}</small><Rich text={block.q} /></summary>
      <div><Blocks blocks={block.a} /></div>
    </details>
  );
  if (block.pg) return <><Code>{block.code}</Code><p className="label">PostgreSQL only. Run it on your laptop.</p></>;
  return (
    <>
      <CodeExample>{block.code}</CodeExample>
      {block.out !== undefined && <><p className="label">Output</p><div className="result"><Code>{block.out}</Code></div></>}
    </>
  );
}
