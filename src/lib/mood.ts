import { createId } from "@/lib/storage";
import type { EmotionId, MoodEntry, SensationId, TriggerId } from "@/types/domain";

export function buildMoodEntry(input: {
  anxiety: number;
  emotions: EmotionId[];
  sensations: SensationId[];
  triggers: TriggerId[];
  note: string;
}): MoodEntry {
  const entry: MoodEntry = {
    id: createId(),
    createdAt: new Date().toISOString(),
    anxiety: Math.min(10, Math.max(0, Math.round(input.anxiety))),
    emotions: input.emotions,
    sensations: input.sensations,
    triggers: input.triggers,
  };
  const note = input.note.trim();
  if (note) entry.note = note;
  return entry;
}
