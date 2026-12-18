import { createId, getRepository } from "@/lib/storage";
import type { RoutineSession, SessionAnswer, SessionKind, TriggerId } from "@/types/domain";

export interface CollectedData {
  answers: Record<string, SessionAnswer>;
  triggers: TriggerId[];
  note: string;
}

export function secondsSince(startedAtMs: number | null): number {
  if (startedAtMs === null) return 0;
  return Math.max(0, Math.round((Date.now() - startedAtMs) / 1000));
}

export function buildSession(
  kind: SessionKind,
  startedAtMs: number | null,
  collected: CollectedData,
  completed: boolean,
): RoutineSession {
  const endedAt = Date.now();
  const startedAt = startedAtMs ?? endedAt;
  const session: RoutineSession = {
    id: createId(),
    kind,
    startedAt: new Date(startedAt).toISOString(),
    endedAt: new Date(endedAt).toISOString(),
    completed,
    durationSec: Math.round((endedAt - startedAt) / 1000),
    answers: Object.values(collected.answers),
  };
  if (collected.triggers.length) session.triggers = collected.triggers;
  const note = collected.note.trim();
  if (note) session.note = note;
  return session;
}

/** Guarda la pausa en el dispositivo. */
export function saveSession(
  kind: SessionKind,
  startedAtMs: number | null,
  collected: CollectedData,
  completed: boolean,
): Promise<void> {
  return getRepository().addSession(buildSession(kind, startedAtMs, collected, completed));
}

export function markStart(): number {
  return Date.now();
}
