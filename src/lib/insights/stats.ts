/**
 * Agregados para la sección Evolución. Funciones puras (sin acceso a datos ni al reloj),
 * fáciles de probar. Describen lo registrado; nunca infieren causas ni diagnósticos.
 */
import { EMOTION_LABELS, SENSATION_LABELS, TRIGGER_LABELS } from "@/lib/catalog";
import { addDays, endOfDay, formatShortDate, startOfDay, startOfWeek, toDayKey } from "@/lib/date";
import type { MoodEntry, RoutineSession, SessionKind, TriggerId } from "@/types/domain";

export type RangeDays = 7 | 30 | 90;
export const RANGE_OPTIONS: RangeDays[] = [7, 30, 90];

export interface TrendPoint {
  key: string;
  /** Etiqueta corta para el eje. */
  label: string;
  /** Etiqueta completa para el tooltip y la tabla. */
  longLabel: string;
  avg: number | null;
  count: number;
}

export type DayBlock = "manana" | "tarde" | "noche";

export interface BlockStat {
  block: DayBlock;
  label: string;
  avg: number | null;
  count: number;
}

export interface CountStat {
  id: string;
  label: string;
  count: number;
}

export interface Insights {
  days: RangeDays;
  moodCount: number;
  avgAnxiety: number | null;
  completedPauses: number;
  sosCount: number;
  /** Días con al menos una pausa o un registro. */
  activeDays: number;
  trend: TrendPoint[];
  trendGranularity: "day" | "week";
  pausesByKind: CountStat[];
  timeOfDay: BlockStat[];
  emotions: CountStat[];
  triggers: CountStat[];
  sensations: CountStat[];
}

const WEEKDAY_SHORT_ES = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export const BLOCK_LABELS: Record<DayBlock, { label: string; plural: string }> = {
  manana: { label: "Mañana", plural: "las mañanas" },
  tarde: { label: "Tarde", plural: "las tardes" },
  noche: { label: "Noche", plural: "las noches" },
};

/** Mañana 6–13 h · Tarde 13–20 h · Noche 20–6 h (hora local). */
export function blockForHour(hour: number): DayBlock {
  if (hour >= 6 && hour < 13) return "manana";
  if (hour >= 13 && hour < 20) return "tarde";
  return "noche";
}

const round1 = (n: number) => Math.round(n * 10) / 10;

function average(values: number[]): number | null {
  if (!values.length) return null;
  return round1(values.reduce((a, b) => a + b, 0) / values.length);
}

function countBy<T extends string>(items: T[][], labels: Record<T, string>, exclude: T[] = []): CountStat[] {
  const counts = new Map<T, number>();
  for (const list of items) {
    for (const id of new Set(list)) {
      if (exclude.includes(id)) continue;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([id, count]) => ({ id, label: labels[id], count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "es"));
}

export function rangeStart(now: Date, days: RangeDays): Date {
  return startOfDay(addDays(now, -(days - 1)));
}

function buildTrend(moods: MoodEntry[], now: Date, days: RangeDays): TrendPoint[] {
  const from = rangeStart(now, days);
  if (days === 7) {
    return Array.from({ length: 7 }, (_, i) => {
      const day = addDays(from, i);
      const key = toDayKey(day);
      const values = moods.filter((m) => toDayKey(new Date(m.createdAt)) === key).map((m) => m.anxiety);
      return {
        key,
        label: `${WEEKDAY_SHORT_ES[day.getDay()]} ${day.getDate()}`,
        longLabel: new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" }).format(day),
        avg: average(values),
        count: values.length,
      };
    });
  }
  const points: TrendPoint[] = [];
  const end = endOfDay(now).getTime();
  for (let week = startOfWeek(from); week.getTime() <= end; week = addDays(week, 7)) {
    const weekStart = week.getTime() < from.getTime() ? from : week;
    const weekEnd = Math.min(addDays(week, 7).getTime(), end + 1);
    const values = moods
      .filter((m) => {
        const t = Date.parse(m.createdAt);
        return t >= weekStart.getTime() && t < weekEnd;
      })
      .map((m) => m.anxiety);
    points.push({
      key: toDayKey(week),
      label: formatShortDate(weekStart),
      longLabel: `Semana del ${formatShortDate(weekStart)}`,
      avg: average(values),
      count: values.length,
    });
  }
  return points;
}

export function computeInsights(
  moods: MoodEntry[],
  sessions: RoutineSession[],
  now: Date,
  days: RangeDays,
): Insights {
  const from = rangeStart(now, days).getTime();
  const to = endOfDay(now).getTime();
  const inRange = (iso: string) => {
    const t = Date.parse(iso);
    return t >= from && t <= to;
  };
  const moodsIn = moods.filter((m) => inRange(m.createdAt));
  const completed = sessions.filter((s) => s.completed && inRange(s.endedAt));

  const kinds: SessionKind[] = ["manana", "tarde", "noche", "sos"];
  const kindLabels: Record<SessionKind, string> = {
    manana: "Mañana",
    tarde: "Tarde",
    noche: "Noche",
    sos: "Necesito parar",
  };
  const pausesByKind = kinds.map((kind) => ({
    id: kind,
    label: kindLabels[kind],
    count: completed.filter((s) => s.kind === kind).length,
  }));

  const blocks: DayBlock[] = ["manana", "tarde", "noche"];
  const timeOfDay = blocks.map((block) => {
    const values = moodsIn
      .filter((m) => blockForHour(new Date(m.createdAt).getHours()) === block)
      .map((m) => m.anxiety);
    return { block, label: BLOCK_LABELS[block].label, avg: average(values), count: values.length };
  });

  const activeDays = new Set([
    ...moodsIn.map((m) => toDayKey(new Date(m.createdAt))),
    ...completed.map((s) => toDayKey(new Date(s.endedAt))),
  ]).size;

  const sosTriggers: TriggerId[][] = completed.filter((s) => s.triggers?.length).map((s) => s.triggers!);

  return {
    days,
    moodCount: moodsIn.length,
    avgAnxiety: average(moodsIn.map((m) => m.anxiety)),
    completedPauses: completed.length,
    sosCount: completed.filter((s) => s.kind === "sos").length,
    activeDays,
    trend: buildTrend(moodsIn, now, days),
    trendGranularity: days === 7 ? "day" : "week",
    pausesByKind,
    timeOfDay,
    emotions: countBy(moodsIn.map((m) => m.emotions), EMOTION_LABELS),
    triggers: countBy([...moodsIn.map((m) => m.triggers), ...sosTriggers], TRIGGER_LABELS),
    sensations: countBy(moodsIn.map((m) => m.sensations), SENSATION_LABELS, ["ninguna"]),
  };
}

/** Bloque del día con la media de ansiedad claramente más alta (con datos suficientes). */
export function highestAnxietyBlock(timeOfDay: BlockStat[]): BlockStat | null {
  const withData = timeOfDay.filter((b) => b.avg !== null && b.count >= 2);
  if (withData.length < 2) return null;
  const sorted = [...withData].sort((a, b) => (b.avg ?? 0) - (a.avg ?? 0));
  const [top, second] = sorted;
  if ((top.avg ?? 0) - (second.avg ?? 0) < 1) return null;
  return top;
}

/**
 * Mensajes amables y descriptivos. No afirman que una rutina haya reducido la ansiedad
 * ni sacan conclusiones médicas: solo describen lo registrado.
 */
export function insightMessages(insights: Insights): string[] {
  const messages: string[] = [];
  const period = insights.days === 7 ? "Esta semana" : `En los últimos ${insights.days} días`;

  if (insights.completedPauses > 0) {
    messages.push(`${period} has dedicado tiempo a cuidarte.`);
  } else {
    messages.push("Cuando te venga bien, una pausa breve puede ser un buen comienzo.");
  }

  const top = highestAnxietyBlock(insights.timeOfDay);
  if (top) {
    messages.push(`Has registrado más estrés durante ${BLOCK_LABELS[top.block].plural}.`);
    messages.push("Quizá te ayude reservar un pequeño espacio para ti en ese momento.");
  }

  const topTrigger = insights.triggers[0];
  if (topTrigger && topTrigger.count >= 3) {
    messages.push(`«${topTrigger.label}» aparece a menudo en tus registros.`);
  }

  if (insights.moodCount === 0) {
    messages.push("Cuando registres cómo te sientes, aquí podrás ver cómo evoluciona.");
  }
  return messages;
}

export function formatDecimal(value: number): string {
  return value.toLocaleString("es-ES", { maximumFractionDigits: 1, minimumFractionDigits: 0 });
}
