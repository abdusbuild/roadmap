"use client";
import { actions } from "@/lib/progress";
import { useCode } from "./Editor";

export function MemoryNotes({ k }: { k: number }) {
  const id = `mem-${k}`;
  const text = useCode(id);
  return (
    <textarea rows={6} value={text} aria-label="What you remember" onChange={e => actions.setCode(id, e.target.value)}
      placeholder="What was the main idea? When do you use it? What goes wrong?" />
  );
}
