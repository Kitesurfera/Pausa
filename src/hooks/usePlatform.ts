"use client";

import { useSyncExternalStore } from "react";
import { getInstallState, subscribeInstallPrompt, type InstallState } from "@/lib/pwa/install";
import { getPlatformInfo, type PlatformInfo } from "@/lib/pwa/platform";

let cached: PlatformInfo | null = null;
const getPlatformSnapshot = () => (cached ??= getPlatformInfo());
const noopSubscribe = () => () => {};

/** Información de plataforma; null en el servidor y durante la hidratación. */
export function usePlatform(): PlatformInfo | null {
  return useSyncExternalStore(noopSubscribe, getPlatformSnapshot, () => null);
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribeInstallPrompt, getInstallState, () => "unavailable");
}
