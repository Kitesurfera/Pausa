"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** true solo en el cliente tras hidratar. Evita desajustes con contenido dependiente del navegador. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/* Reloj compartido: un único intervalo para toda la app. */
const clockListeners = new Set<() => void>();
let clockNow = 0;
let clockTimer: ReturnType<typeof setInterval> | null = null;

function subscribeClock(listener: () => void) {
  clockListeners.add(listener);
  if (!clockTimer) {
    clockNow = Date.now();
    clockTimer = setInterval(() => {
      clockNow = Date.now();
      for (const l of clockListeners) l();
    }, 15_000);
  }
  const onVisible = () => {
    if (document.visibilityState === "visible") {
      clockNow = Date.now();
      listener();
    }
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clockListeners.delete(listener);
    document.removeEventListener("visibilitychange", onVisible);
    if (clockListeners.size === 0 && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

function getClockSnapshot() {
  if (!clockNow) clockNow = Date.now();
  return clockNow;
}

/** Hora actual (se actualiza cada 15 s). null durante el renderizado en servidor. */
export function useNow(): Date | null {
  const now = useSyncExternalStore<number | null>(subscribeClock, getClockSnapshot, () => null);
  return now === null ? null : new Date(now);
}
