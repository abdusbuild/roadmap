export type Lang = "js" | "ts" | "react" | "sql" | "python";
export type Snippet = { lang: Lang; title: string; code: string };

/** Which editor suits a piece of code. Undefined for commands, config files and plain notes. */
export function langOf(code: string): Lang | undefined {
  if (/^(# \w+\n|curl |Say it |FROM \S+:|services:|name: ci|server \{|# Caddyfile|# compose|# \.dockerignore|  (migrate|docker):|(GET|POST) +\/)/.test(code)) return;
  if (/^app\./.test(code)) return "js";
  if (/^\s*(def |from \w[\w.]* import |import \w+(, \w+)*$|class \w+(\(\w+\))?:$|@\w+[\w.]*\(.*\)$|for .+ in .+:|with .+:$)/m.test(code)
    || /\[.+ for \w+ in .+\]|"""|\*\* 10|^cases = \[/.test(code)) return "python";
  if (/^(--|SELECT|WITH|CREATE|INSERT|EXPLAIN|UPDATE|DELETE|ALTER|BEGIN)\b|^-- /m.test(code)) return "sql";
  if (/use(State|Effect|Memo|Callback|Ref|ActionState)\b|React\.|set[A-Z]\w+\(\w+ =>|<\/\w+>|"use (client|server)"|generateStaticParams/.test(code)) return "react";
  if (/^\s*(export )?(interface|type) \w+|: (string|number|unknown|boolean|Promise<|T\b)|function \w+<|private |implements /m.test(code)) return "ts";
  if (/\b(const|let|var|function|class|await|new|return|require)\b.*[;{(=]|=>|console\.|\.\w+\(.*\);/.test(code)) return "js";
}

/** The snippet travels after the #, so it never leaves the browser. */
export const codeHref = ({ lang, title, code }: Snippet) => `/code#${new URLSearchParams({ lang, title, code })}`;

const LANGS: Lang[] = ["js", "ts", "react", "sql", "python"];
export function readSnippet(hash: string): Snippet {
  const p = new URLSearchParams(hash.slice(1));
  return { lang: LANGS.find(l => l === p.get("lang")) ?? "js", title: p.get("title") ?? "", code: p.get("code") ?? "" };
}

/** A short stable key, so each snippet keeps its own saved code. */
export function snippetId({ lang, title, code }: Snippet) {
  let h = 5381;
  for (const c of `${lang}\n${title}\n${code}`) h = (Math.imul(h, 33) ^ c.codePointAt(0)!) >>> 0;
  return `try-${h.toString(36)}`;
}
