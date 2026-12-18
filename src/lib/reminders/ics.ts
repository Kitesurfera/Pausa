/**
 * Calendario .ics con los momentos de PAUSA como eventos repetidos con aviso.
 * Es una alternativa fiable a las notificaciones push (por ejemplo, si no se
 * instala la app o el navegador no las admite). Las horas son «flotantes»:
 * se interpretan en la zona horaria del dispositivo que importa el archivo.
 */
import { ROUTINES } from "@/lib/routines/definitions";
import { isValidTime } from "@/lib/date";
import type { RoutineId, Weekday } from "@/types/domain";
import { buildReminderNotification } from "./messages";
import { REMINDER_ROUTINES, type ReminderConfig } from "./schedule";

const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"] as const;

function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Pliega líneas a 75 octetos como exige RFC 5545. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const pad = (n: number) => String(n).padStart(2, "0");

function utcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

/** Primera fecha (desde `from`, incluida) que cae en uno de los días indicados. */
function firstOccurrence(from: { year: number; month: number; day: number }, days: Weekday[]) {
  const date = new Date(Date.UTC(from.year, from.month - 1, from.day));
  for (let i = 0; i < 7; i++) {
    if (days.includes(date.getUTCDay() as Weekday)) break;
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;
}

export interface IcsOptions {
  reminders: Pick<ReminderConfig, "routine" | "time" | "days" | "messageId">[];
  /** Fecha local «YYYY-MM-DD» desde la que empiezan los eventos. */
  fromDate: string;
  /** Origen de la app para el enlace de cada evento (opcional). */
  origin?: string;
  discreet?: boolean;
  now?: Date;
}

export function buildIcs({ reminders, fromDate, origin, discreet = false, now = new Date() }: IcsOptions): string {
  const [year, month, day] = fromDate.split("-").map(Number);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PAUSA//Recordatorios//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:PAUSA",
  ];

  for (const reminder of reminders) {
    if (reminder.days.length === 0 || !isValidTime(reminder.time)) continue;
    const routine = ROUTINES[reminder.routine];
    const note = buildReminderNotification(reminder.routine, reminder.messageId, discreet);
    const [hh, mm] = reminder.time.split(":");
    const start = firstOccurrence({ year, month, day }, reminder.days);
    const rule =
      reminder.days.length === 7
        ? "FREQ=DAILY"
        : `FREQ=WEEKLY;BYDAY=${[...reminder.days].sort().map((d) => BYDAY[d]).join(",")}`;
    const link = origin ? `${origin}${note.url}` : undefined;
    const summary = discreet ? "PAUSA" : `PAUSA · ${routine.title}`;
    const description = link ? `${note.body}\n${link}` : note.body;

    lines.push(
      "BEGIN:VEVENT",
      `UID:pausa-${reminder.routine}@pausa.app`,
      `DTSTAMP:${utcStamp(now)}`,
      `DTSTART:${start}T${hh}${mm}00`,
      `DURATION:PT${routine.durationMinutes}M`,
      `RRULE:${rule}`,
      `SUMMARY:${escapeText(summary)}`,
      `DESCRIPTION:${escapeText(description)}`,
      ...(link ? [`URL:${link}`] : []),
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(note.body)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/**
 * Formato compacto para la URL del calendario: `manana=08:00.1234560`.
 * Solo contiene horas y días; nada personal.
 */
export function encodeCalendarQuery(
  reminders: Pick<ReminderConfig, "routine" | "time" | "days" | "messageId" | "enabled">[],
  fromDate: string,
  discreet: boolean,
): string {
  const params = new URLSearchParams();
  for (const r of reminders) {
    if (!r.enabled || r.days.length === 0) continue;
    params.set(r.routine, `${r.time}.${r.days.join("")}.${r.messageId}`);
  }
  params.set("desde", fromDate);
  if (discreet) params.set("discreto", "1");
  return params.toString();
}

export function decodeCalendarQuery(params: URLSearchParams): Omit<IcsOptions, "origin" | "now"> | null {
  const fromDate = params.get("desde") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !Number.isFinite(Date.parse(fromDate))) return null;
  const reminders: IcsOptions["reminders"] = [];
  for (const routine of REMINDER_ROUTINES) {
    const value = params.get(routine);
    if (!value) continue;
    const match = /^(\d{2}:\d{2})\.([0-6]{1,7})\.([a-z]+-\d)$/.exec(value);
    if (!match || !isValidTime(match[1])) return null;
    const days = Array.from(new Set(match[2].split("").map(Number))) as Weekday[];
    reminders.push({ routine: routine as RoutineId, time: match[1], days, messageId: match[3] });
  }
  if (reminders.length === 0) return null;
  return { reminders, fromDate, discreet: params.get("discreto") === "1" };
}
