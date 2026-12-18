"use client";

import { useSyncExternalStore } from "react";
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  subscribeSettings,
} from "@/lib/settings/store";
import type { Settings } from "@/lib/settings/schema";

/** Preferencias actuales. En el servidor (y al hidratar) devuelve los valores por defecto. */
export function useSettings(): Settings {
  return useSyncExternalStore(subscribeSettings, getSettingsSnapshot, getServerSettingsSnapshot);
}
