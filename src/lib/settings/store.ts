/**
 * Preferencias sencillas en localStorage, expuestas como «external store»
 * para useSyncExternalStore (sin desajustes de hidratación).
 */
import { createDefaultSettings, sanitizeSettings, type Settings } from "./schema";

const STORAGE_KEY = "pausa:settings";
const listeners = new Set<() => void>();
const SERVER_SNAPSHOT: Settings = createDefaultSettings();

let cachedRaw: string | null | undefined;
let cachedValue: Settings = SERVER_SNAPSHOT;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getSettingsSnapshot(): Settings {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    let parsed: unknown = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }
    cachedValue = sanitizeSettings(parsed);
  }
  return cachedValue;
}

export function getServerSettingsSnapshot(): Settings {
  return SERVER_SNAPSHOT;
}

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveSettings(next: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeSettings(next)));
  } catch {
    // Almacenamiento lleno o bloqueado: se mantiene el estado anterior.
  }
  emit();
}

export function updateSettings(updater: (current: Settings) => Settings): void {
  saveSettings(updater(getSettingsSnapshot()));
}

export function resetSettings(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignorar
  }
  emit();
}
