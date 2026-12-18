import { isValidTime } from "@/lib/date";
import { defaultMessageId, isValidMessageId } from "@/lib/reminders/messages";
import { ALL_DAYS, REMINDER_ROUTINES, type ReminderSchedulePayload } from "@/lib/reminders/schedule";
import type { RoutineId, Weekday } from "@/types/domain";

export interface RoutineSchedule {
  /** «HH:MM» */
  time: string;
  /** Recordatorio activado. */
  reminder: boolean;
  days: Weekday[];
  messageId: string;
}

export interface Settings {
  version: 1;
  name: string;
  schedule: Record<RoutineId, RoutineSchedule>;
  /** ISO 8601. Mientras sea futuro, los recordatorios están en pausa. */
  remindersPausedUntil: string | null;
  sound: boolean;
  /** Notificaciones con texto genérico (más privacidad en la pantalla bloqueada). */
  discreetNotifications: boolean;
  /** Difumina los textos personales hasta tocarlos. */
  blurNotes: boolean;
}

/** Fecha usada para «hasta que las reactive». */
export const INDEFINITE_PAUSE = "9999-12-31T00:00:00.000Z";

export const DEFAULT_TIMES: Record<RoutineId, string> = {
  manana: "08:00",
  tarde: "15:00",
  noche: "19:00",
};

export function createDefaultSettings(): Settings {
  const schedule = {} as Record<RoutineId, RoutineSchedule>;
  for (const routine of REMINDER_ROUTINES) {
    schedule[routine] = {
      time: DEFAULT_TIMES[routine],
      reminder: true,
      days: [...ALL_DAYS],
      messageId: defaultMessageId(routine),
    };
  }
  return {
    version: 1,
    name: "",
    schedule,
    remindersPausedUntil: null,
    sound: true,
    discreetNotifications: false,
    blurNotes: false,
  };
}

const isWeekday = (v: unknown): v is Weekday =>
  Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 6;

/** Combina datos guardados (o importados) con los valores por defecto, descartando lo inválido. */
export function sanitizeSettings(raw: unknown): Settings {
  const defaults = createDefaultSettings();
  if (!raw || typeof raw !== "object") return defaults;
  const r = raw as Record<string, unknown>;
  const result: Settings = { ...defaults };

  if (typeof r.name === "string") result.name = r.name.slice(0, 40);
  if (typeof r.sound === "boolean") result.sound = r.sound;
  if (typeof r.discreetNotifications === "boolean") result.discreetNotifications = r.discreetNotifications;
  if (typeof r.blurNotes === "boolean") result.blurNotes = r.blurNotes;
  if (typeof r.remindersPausedUntil === "string" && Number.isFinite(Date.parse(r.remindersPausedUntil))) {
    result.remindersPausedUntil = r.remindersPausedUntil;
  }

  const schedule = r.schedule as Record<string, unknown> | undefined;
  if (schedule && typeof schedule === "object") {
    result.schedule = { ...defaults.schedule };
    for (const routine of REMINDER_ROUTINES) {
      const item = schedule[routine] as Record<string, unknown> | undefined;
      if (!item || typeof item !== "object") continue;
      const base = defaults.schedule[routine];
      result.schedule[routine] = {
        time: typeof item.time === "string" && isValidTime(item.time) ? item.time : base.time,
        reminder: typeof item.reminder === "boolean" ? item.reminder : base.reminder,
        days:
          Array.isArray(item.days) && item.days.every(isWeekday)
            ? Array.from(new Set(item.days as Weekday[])).sort()
            : base.days,
        messageId:
          typeof item.messageId === "string" && isValidMessageId(routine, item.messageId)
            ? item.messageId
            : base.messageId,
      };
    }
  }
  return result;
}

export function getTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid";
  } catch {
    return "Europe/Madrid";
  }
}

/** Lo único que se comparte con el servidor de notificaciones. */
export function toSchedulePayload(settings: Settings, timeZone: string): ReminderSchedulePayload {
  return {
    timeZone,
    pausedUntil: settings.remindersPausedUntil,
    discreet: settings.discreetNotifications,
    reminders: REMINDER_ROUTINES.map((routine) => ({
      routine,
      time: settings.schedule[routine].time,
      days: settings.schedule[routine].days,
      enabled: settings.schedule[routine].reminder,
      messageId: settings.schedule[routine].messageId,
    })),
  };
}
