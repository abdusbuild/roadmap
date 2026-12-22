"use client";
import Link from "next/link";
import { useState } from "react";
import { clampDay } from "@/lib/dates";
import type { Card } from "@/lib/plan";
import { actions, useProgress, useTodayNumber } from "@/lib/progress";
import { deckFor, grade } from "@/lib/recall";
import { Rich } from "./Rich";

export function RecallDeck({ day, cards }: { day: number; cards: Card[] }) {
  const progress = useProgress();
  const today = useTodayNumber();
  const [shown, setShown] = useState<string | null>(null);
  if (today === null) return null;
  if (day !== clampDay(today)) {
    return <p>Your cards for today are on <Link href={`/day/${clampDay(today)}`}>Day {clampDay(today)}</Link>.</p>;
  }

  const { known, answered, due } = deckFor(progress, cards, today);
  if (!known) return <p>No cards yet. When you tick a lesson, a DSA problem or an English session, its questions appear here the next day.</p>;
  if (!due.length) return (
    <>
      <p><b>{answered ? `Done. You answered ${answered} ${answered === 1 ? "card" : "cards"} today.` : "Nothing is due today."}</b></p>
      <p className="muted">Cards you miss come back tomorrow. Cards you know come back after 3, 10, 30 and 60 days.</p>
    </>
  );

  const card = due[0];
  const answer = (knew: boolean) => actions.setCard(card.id, grade(progress, card, today, knew));
  return (
    <>
      <p className="muted" role="status">{due.length} left today. Say or write the answer before you look.</p>
      <div className="card">
        <small>{card.tag}, day {card.n}</small>
        <p><b><Rich text={card.q} /></b></p>
        {shown === card.id ? (
          <>
            <p><Rich text={card.a} /></p>
            <div className="row">
              <button onClick={() => answer(false)}>I missed it</button>
              <button className="solid" onClick={() => answer(true)}>I knew it</button>
            </div>
          </>
        ) : <button className="solid" onClick={() => setShown(card.id)}>Show answer</button>}
      </div>
    </>
  );
}
