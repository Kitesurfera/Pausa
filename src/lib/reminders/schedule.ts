/**
 * Lógica pura de programación de recordatorios.
 * La usan el servidor (envío de push) y el cliente (recordatorios locales y calendario).
 */
import { isValidTime, timeToMinutes } from "@/lib/date";
import type { RoutineId, Weekday } from "@/types/domain";
import { isValidMessageId } from "./messages";

export const REMINDER_ROUTINES: RoutineId[] = ["manana", "tarde", "noche"];
export const ALL_DAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6];

export interface ReminderConfig {
  routine: RoutineId;
  /** «HH:MM» en la hora local de la persona. */
  time: string;
  days: Weekday[];
  enabled: boolean;
  messageId: string;
}

/** Lo que el dispositivo comparte con el servidor de notificaciones. Sin datos emocionales. */
export interface ReminderSchedulePayload {
  timeZone: string;
  reminders: ReminderConfig[];
  /** ISO 8601 o null. Mientras sea futuro no se envían recordatorios. */
  pausedUntil: string | null;
  discreet: boolean;
}

export interface ZonedParts {
  /** «2026-12-18» en la zona horaria indicada. */
  dateKey: string;
  weekday: Weekday;
  minutes: number;
}

const WEEKDAY_INDEX: Record<string, Weekday> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function isValidTimeZone(timeZone: string): boolean {
  if (typeof timeZone !== "string" || timeZone.length === 0 || timeZone.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Fecha, día de la semana y minutos desde medianoche en una zona horaria IANA. */
export function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const hour = Number(get("hour")) % 24;
  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: WEEKDAY_INDEX[get("weekday")] ?? 0,
    minutes: hour * 60 + Number(get("minute")),
  };
}

/**
 * Un recordatorio está pendiente si hoy es uno de sus días y su hora ha pasado
 * hace como mucho `windowMinutes`. Así, aunque el programador externo se retrase
 * unos minutos, el aviso llega; y si se retrasa demasiado, no llega a deshora.
 */
export function isReminderDue(
  reminder: Pick<ReminderConfig, "time" | "days" | "enabled">,
  now: ZonedParts,
  windowMinutes: number,
): boolean {
  if (!reminder.enabled || !reminder.days.includes(now.weekday)) return false;
  const diff = now.minutes - timeToMinutes(reminder.time);
  return diff >= 0 && diff <= windowMinutes;
}

export function isPaused(pausedUntil: string | null, now: Date): boolean {
  if (!pausedUntil) return false;
  const until = Date.parse(pausedUntil);
  return Number.isFinite(until) && until > now.getTime();
}

function isWeekday(value: unknown): value is Weekday {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 6;
}

/** Valida y normaliza datos que llegan de fuera (red o importaciones). */
export function parseReminderConfig(value: unknown): ReminderConfig | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.routine !== "string" || !(REMINDER_ROUTINES as string[]).includes(v.routine)) return null;
  const routine = v.routine as RoutineId;
  if (typeof v.time !== "string" || !isValidTime(v.time)) return null;
  if (!Array.isArray(v.days) || v.days.length > 7 || !v.days.every(isWeekday)) return null;
  if (typeof v.enabled !== "boolean") return null;
  if (typeof v.messageId !== "string" || !isValidMessageId(routine, v.messageId)) return null;
  return {
    routine,
    time: v.time,
    days: Array.from(new Set(v.days as Weekday[])).sort(),
    enabled: v.enabled,
    messageId: v.messageId,
  };
}

export function parseSchedulePayload(value: unknown): ReminderSchedulePayload | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.timeZone !== "string" || !isValidTimeZone(v.timeZone)) return null;
  if (!Array.isArray(v.reminders) || v.reminders.length > REMINDER_ROUTINES.length) return null;
  const reminders: ReminderConfig[] = [];
  for (const item of v.reminders) {
    const parsed = parseReminderConfig(item);
    if (!parsed || reminders.some((r) => r.routine === parsed.routine)) return null;
    reminders.push(parsed);
  }
  let pausedUntil: string | null = null;
  if (v.pausedUntil !== null && v.pausedUntil !== undefined) {
    if (typeof v.pausedUntil !== "string" || !Number.isFinite(Date.parse(v.pausedUntil))) return null;
    pausedUntil = new Date(v.pausedUntil).toISOString();
  }
  return {
    timeZone: v.timeZone,
    reminders,
    pausedUntil,
    discreet: v.discreet === true,
  };
}
