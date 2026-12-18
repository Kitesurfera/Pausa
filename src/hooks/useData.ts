"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { addDays, endOfDay, startOfDay, toDayKey } from "@/lib/date";
import { getRepository, subscribeDataChange } from "@/lib/storage";
import type { DataStoreName } from "@/lib/storage/repository";
import type { MoodEntry, RoutineSession } from "@/types/domain";

export interface QueryState<T> {
  data: T | undefined;
  error: Error | null;
  loading: boolean;
}

/**
 * Consulta asíncrona a los datos locales que se recarga sola cuando cambian.
 * `key` identifica la consulta: si cambia, se vuelve a ejecutar.
 */
export function useLiveQuery<T>(
  key: string | null,
  fetcher: () => Promise<T>,
  stores: readonly DataStoreName[],
): QueryState<T> {
  const [state, setState] = useState<QueryState<T> & { key: string | null }>({
    data: undefined,
    error: null,
    loading: true,
    key: null,
  });
  const [version, setVersion] = useState(0);
  const storesKey = stores.join(",");

  useEffect(() => {
    const watched = storesKey.split(",");
    return subscribeDataChange((store) => {
      if (watched.includes(store)) setVersion((v) => v + 1);
    });
  }, [storesKey]);

  const run = useEffectEvent(() => fetcher());

  useEffect(() => {
    if (key === null) return;
    let cancelled = false;
    run().then(
      (data) => {
        if (!cancelled) setState({ data, error: null, loading: false, key });
      },
      (error: unknown) => {
        if (!cancelled) {
          setState({
            data: undefined,
            error: error instanceof Error ? error : new Error("No se pudieron leer los datos."),
            loading: false,
            key,
          });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [key, version]);

  // Mientras cambia la consulta, se muestra como «cargando» con los datos anteriores.
  const loading = key === null || state.loading || state.key !== key;
  return { data: state.data, error: state.error, loading };
}

/** Rango de N días que termina hoy (incluido). */
export function dayRange(now: Date, days: number) {
  return { from: startOfDay(addDays(now, -(days - 1))), to: endOfDay(now) };
}

export function useMoods(now: Date | null, days: number) {
  const key = now ? `moods:${toDayKey(now)}:${days}` : null;
  return useLiveQuery<MoodEntry[]>(
    key,
    () => getRepository().listMoods(now ? dayRange(now, days) : undefined),
    ["moods"],
  );
}

export function useSessions(now: Date | null, days: number) {
  const key = now ? `sessions:${toDayKey(now)}:${days}` : null;
  return useLiveQuery<RoutineSession[]>(
    key,
    () => getRepository().listSessions(now ? dayRange(now, days) : undefined),
    ["sessions"],
  );
}
