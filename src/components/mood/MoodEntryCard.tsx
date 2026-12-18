"use client";

import { Trash2 } from "lucide-react";
import { PrivateText } from "@/components/ui/PrivateText";
import { EMOTION_LABELS, SENSATION_LABELS, TRIGGER_LABELS } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { formatClock } from "@/lib/date";
import type { MoodEntry } from "@/types/domain";
import { anxietyTone } from "./anxietyTone";

function TagList({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="mt-3">
      <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{label}</p>
      <p className="mt-1 text-[15px] text-night">{items.join(" · ")}</p>
    </div>
  );
}

export function MoodEntryCard({ entry, onDelete }: { entry: MoodEntry; onDelete: (entry: MoodEntry) => void }) {
  return (
    <article className="rounded-3xl border border-beige-100 bg-white/85 p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-night tabular-nums">{formatClock(new Date(entry.createdAt))}</span>
          <span className={cx("rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums", anxietyTone(entry.anxiety))}>
            Ansiedad {entry.anxiety}/10
          </span>
        </div>
        <button
          type="button"
          onClick={() => onDelete(entry)}
          className="-mr-1 rounded-full p-2 text-ink-soft hover:bg-beige-100 hover:text-night"
          aria-label="Borrar este registro"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>
      <TagList label="Estado" items={entry.emotions.map((e) => EMOTION_LABELS[e])} />
      <TagList label="Sensaciones" items={entry.sensations.map((s) => SENSATION_LABELS[s])} />
      <TagList label="Situación" items={entry.triggers.map((t) => TRIGGER_LABELS[t])} />
      {entry.note && (
        <div className="mt-3 rounded-2xl bg-beige-50 px-4 py-3 text-[15px] leading-relaxed text-night">
          <PrivateText>{entry.note}</PrivateText>
        </div>
      )}
    </article>
  );
}
