import { dayKeyToDate, toDayKey } from "./date";

export interface DayGroup<T> {
  key: string;
  date: Date;
  items: T[];
}

/** Agrupa por día local, del más reciente al más antiguo (y dentro del día, lo último primero). */
export function groupByDay<T>(items: T[], getIso: (item: T) => string): DayGroup<T>[] {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = toDayKey(new Date(getIso(item)));
    const list = map.get(key);
    if (list) list.push(item);
    else map.set(key, [item]);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([key, list]) => ({
      key,
      date: dayKeyToDate(key),
      items: [...list].sort((a, b) => (getIso(a) < getIso(b) ? 1 : -1)),
    }));
}
