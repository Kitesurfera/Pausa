import { EMOTION_IDS, SENSATION_IDS, TRIGGER_IDS } from "@/lib/catalog";
import type {
  EmotionId,
  MoodEntry,
  RoutineSession,
  SensationId,
  SessionAnswer,
  SessionKind,
  TriggerId,
} from "@/types/domain";

/** Validación defensiva para datos importados desde un archivo. */

const MAX_TEXT = 4000;
const SESSION_KINDS: SessionKind[] = ["manana", "tarde", "noche", "sos"];

const isIsoDate = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
const isId = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 64;

function pickList<T extends string>(value: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((v): v is T => allowed.includes(v as T))));
}

function cleanText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, MAX_TEXT) : undefined;
}

export function sanitizeMood(value: unknown): MoodEntry | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (!isId(v.id) || !isIsoDate(v.createdAt)) return null;
  const anxiety = Number(v.anxiety);
  if (!Number.isFinite(anxiety)) return null;
  const entry: MoodEntry = {
    id: v.id,
    createdAt: new Date(v.createdAt).toISOString(),
    anxiety: Math.min(10, Math.max(0, Math.round(anxiety))),
    emotions: pickList<EmotionId>(v.emotions, EMOTION_IDS),
    sensations: pickList<SensationId>(v.sensations, SENSATION_IDS),
    triggers: pickList<TriggerId>(v.triggers, TRIGGER_IDS),
  };
  const note = cleanText(v.note);
  if (note) entry.note = note;
  return entry;
}

function sanitizeAnswers(value: unknown): SessionAnswer[] {
  if (!Array.isArray(value)) return [];
  const answers: SessionAnswer[] = [];
  for (const item of value.slice(0, 20)) {
    if (!item || typeof item !== "object") continue;
    const a = item as Record<string, unknown>;
    const answer = cleanText(a.answer);
    if (!isId(a.promptId) || typeof a.prompt !== "string" || !answer) continue;
    answers.push({ promptId: a.promptId, prompt: a.prompt.slice(0, 200), answer });
  }
  return answers;
}

export function sanitizeSession(value: unknown): RoutineSession | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (!isId(v.id) || !isIsoDate(v.startedAt) || !isIsoDate(v.endedAt)) return null;
  if (typeof v.kind !== "string" || !SESSION_KINDS.includes(v.kind as SessionKind)) return null;
  const duration = Number(v.durationSec);
  const session: RoutineSession = {
    id: v.id,
    kind: v.kind as SessionKind,
    startedAt: new Date(v.startedAt).toISOString(),
    endedAt: new Date(v.endedAt).toISOString(),
    completed: v.completed !== false,
    durationSec: Number.isFinite(duration) ? Math.max(0, Math.round(duration)) : 0,
    answers: sanitizeAnswers(v.answers),
  };
  const triggers = pickList<TriggerId>(v.triggers, TRIGGER_IDS);
  if (triggers.length) session.triggers = triggers;
  const note = cleanText(v.note);
  if (note) session.note = note;
  return session;
}
