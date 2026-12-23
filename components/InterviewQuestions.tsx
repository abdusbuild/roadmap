import type { Lang } from "@/lib/code-link";
import { CodeLink } from "./CodeLink";
import { Reveal, Rich } from "./Rich";

/** With a language, each question also gets a button to try it in code. */
export const InterviewQuestions = ({ items, lang }: { items: string[][]; lang?: Lang }) => items.map(([q, a]) => (
  <Reveal key={q} title={q.replaceAll("`", "")}><p><Rich text={a} /></p><CodeLink lang={lang} title={q} /></Reveal>
));
