import { codeHref, langOf, type Lang } from "@/lib/code-link";
import { Code } from "./Rich";

/** Opens the editor page in a new tab, so the lesson stays where it is. */
export const CodeLink = ({ lang, title, code = "" }: { lang?: Lang; title: string; code?: string }) => lang && (
  <p><a className="button" href={codeHref({ lang, title, code })} target="_blank" rel="noopener">Open code editor</a></p>
);

/** Code to read, with a button to change it and run it. */
export const CodeExample = ({ title = "Code from the lesson", lang, children }: { title?: string; lang?: Lang; children: string }) => (
  <><Code>{children}</Code><CodeLink lang={lang ?? langOf(children)} title={title} code={children} /></>
);
