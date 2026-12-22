import type { Card } from "./plan";
import { recordOf, type CardState, type Progress } from "./progress";

/** Days until a card returns, by box. A missed card goes back to box 0. */
const GAPS = [1, 3, 10, 30, 60];
const DAILY_LIMIT = 15;

const stateOf = (p: Progress, c: Card): CardState => p.recall[c.id] ?? [0, c.n + 1, 0];
/** A fixed shuffle, so that topics are mixed but the order is the same after a reload. */
const mix = (c: Card) => (c.id.charCodeAt(0) * 7 + c.id.length * 13 + c.n * 31) % 17;

export function deckFor(p: Progress, cards: Card[], today: number) {
  const known = cards.filter(c => c.n < today && recordOf(p, c.n).done[c.need]);
  const answered = known.filter(c => stateOf(p, c)[2] === today).length;
  const due = known
    .filter(c => stateOf(p, c)[1] <= today)
    .sort((a, b) => stateOf(p, a)[1] - stateOf(p, b)[1] || mix(a) - mix(b))
    .slice(0, Math.max(0, DAILY_LIMIT - answered));
  return { known: known.length, answered, due };
}

export function grade(p: Progress, c: Card, today: number, knew: boolean): CardState {
  const box = knew ? Math.min(GAPS.length - 1, stateOf(p, c)[0] + 1) : 0;
  return [box, today + GAPS[box], today];
}
