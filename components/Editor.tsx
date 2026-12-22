"use client";
import { actions, useProgress } from "@/lib/progress";

export const useCode = (id: string, starter = "") => useProgress().code[id] ?? starter;

export function Editor({ id, value, label, rows }: { id: string; value: string; label: string; rows: number }) {
  return (
    <textarea
      id={`editor-${id}`} className="editor" rows={rows} value={value} aria-label={label}
      spellCheck={false} autoCapitalize="off" autoComplete="off"
      onChange={e => actions.setCode(id, e.target.value)}
      onKeyDown={e => {
        const el = e.currentTarget;
        if (e.key === "Escape") el.blur(); // so keyboard users can leave the editor
        if (e.key !== "Tab" || e.shiftKey) return;
        e.preventDefault();
        el.setRangeText("  ", el.selectionStart, el.selectionEnd, "end");
        const caret = el.selectionStart;
        actions.setCode(id, el.value);
        requestAnimationFrame(() => el.setSelectionRange(caret, caret));
      }}
    />
  );
}
