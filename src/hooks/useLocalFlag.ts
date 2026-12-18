"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Pequeñas marcas booleanas en localStorage (p. ej. avisos descartados). */
const listeners = new Set<() => void>();

function read(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useLocalFlag(key: string): [boolean | null, (value: boolean) => void] {
  const value = useSyncExternalStore<boolean | null>(
    subscribe,
    () => read(key),
    () => null,
  );
  const set = useCallback(
    (next: boolean) => {
      try {
        if (next) window.localStorage.setItem(key, "1");
        else window.localStorage.removeItem(key);
      } catch {
        // ignorar
      }
      for (const l of listeners) l();
    },
    [key],
  );
  return [value, set];
}
