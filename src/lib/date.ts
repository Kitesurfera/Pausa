/** Utilidades de fecha en hora local del dispositivo. Sin dependencias. */

const LOCALE = "es-ES";

const pad = (n: number) => String(n).padStart(2, "0");

/** Clave de día local: «2026-12-18». */
export function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dayKeyToDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Lunes de la semana de `date` (semana europea). */
export function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  const offset = (day.getDay() + 6) % 7;
  return addDays(day, -offset);
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDayKey(a) === toDayKey(b);
}

/** «jueves, 18 de diciembre» */
export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

/** «18 dic» */
export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" })
    .format(date)
    .replace(".", "");
}

/** «Hoy», «Ayer» o «martes, 16 de diciembre». */
export function formatRelativeDay(date: Date, now: Date): string {
  if (isSameDay(date, now)) return "Hoy";
  if (isSameDay(date, addDays(now, -1))) return "Ayer";
  return formatLongDate(date);
}

/** «14:05» */
export function formatClock(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** «1:05» a partir de segundos. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

export function greetingFor(hour: number): string {
  if (hour >= 6 && hour < 13) return "Buenos días";
  if (hour >= 13 && hour < 21) return "Buenas tardes";
  return "Buenas noches";
}

/** Valida «HH:MM» en formato 24 h. */
export function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** «08:30» → 510 minutos desde medianoche. */
export function timeToMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export const WEEKDAY_SHORT = ["D", "L", "M", "X", "J", "V", "S"] as const;
export const WEEKDAY_NAMES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
] as const;

/** Orden de visualización empezando en lunes. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
