"use client";
import { useEffect, useSyncExternalStore } from "react";
import type { English } from "@/lib/plan";
import { CopyButton } from "./GuideTools";
import { Reveal, Rich } from "./Rich";
import { TimerButton } from "./Timer";

const never = () => () => {};
/** Some browsers have no built-in voice, and the server never has one. */
const useCanSpeak = () => useSyncExternalStore(never, () => "speechSynthesis" in window, () => false);

function speak(text: string, rate: number) {
  speechSynthesis.cancel();
  const say = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  say.lang = "en-US";
  say.voice = voices.find(v => /^en[-_]US/.test(v.lang)) ?? voices.find(v => v.lang.startsWith("en")) ?? null;
  say.rate = rate;
  speechSynthesis.speak(say);
}

export function EnglishPanel({ session: e, request }: { session: English; request: string }) {
  const canSpeak = useCanSpeak();
  useEffect(() => () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); }, []);
  return (
    <>
      <h3>1. Learn one thing (3 min)</h3>
      {e.p.map(p => <p key={p}><Rich text={p} /></p>)}
      {e.x.length > 0 && (
        <table className="fixes">
          <thead><tr><th>Avoid</th><th>Say</th></tr></thead>
          <tbody>{e.x.map(([wrong, right]) => <tr key={wrong}><td>{wrong}</td><td><b>{right}</b></td></tr>)}</tbody>
        </table>
      )}
      {e.plus && <p><b>Use today:</b> {e.plus}</p>}

      <h3>2. Shadow the voice (6 min)</h3>
      <p className="muted">Listen once. Then speak together with the voice, three times. Copy the rhythm, not only the words.</p>
      <blockquote>{e.s}</blockquote>
      {canSpeak && (
        <div className="row">
          <button className="solid" onClick={() => speak(e.s, 0.95)}>Listen</button>
          <button onClick={() => speak(e.s, 0.7)}>Slowly</button>
          <button onClick={() => speechSynthesis.cancel()}>Stop</button>
        </div>
      )}

      <h3>3. Speak and get corrected (14 min)</h3>
      <p><b>{e.talk}</b></p>
      <p>{e.own
        ? "Do it three times. This task sets its own length, so ignore the 4-3-2 timing today."
        : "Give the same talk three times, each time shorter. Same ideas, faster speech."}</p>
      <ol>
        <li>Round 1: talk with voice typing on, in your phone&apos;s keyboard or a notes app.</li>
        <li>Paste the text to Claude with the request below. Read the three corrections.</li>
        <li>Rounds 2 and 3: use the corrected sentences.</li>
      </ol>
      <div className="row rounds">
        {!e.own && [4, 3, 2].map((m, i) => <TimerButton key={m} minutes={m} label={`Round ${i + 1}: ${m} min`} />)}
        <CopyButton text={`${request}\n\nTopic: ${e.talk}\n\nTranscript:\n`} label="Copy correction request" />
      </div>

      <h3>4. Check (2 min)</h3>
      <Reveal title={e.c[0].replaceAll("`", "")}><p>{e.c[1]}</p></Reveal>
      <p>Write two corrected sentences in the notes below.</p>
    </>
  );
}
