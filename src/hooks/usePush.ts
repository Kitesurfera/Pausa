"use client";

import { useCallback, useEffect, useState } from "react";
import { usePlatform } from "@/hooks/usePlatform";
import {
  disablePush,
  enablePush,
  fetchPushConfig,
  forgetLocalSubscription,
  isPushActive,
  PushError,
  sendTestPush,
} from "@/lib/push/client";
import type { PlatformInfo } from "@/lib/pwa/platform";
import type { ReminderSchedulePayload } from "@/lib/reminders/schedule";

export type PushStatus =
  | { kind: "checking" }
  | { kind: "unsupported" }
  | { kind: "needs-install" }
  | { kind: "ios-too-old" }
  | { kind: "offline" }
  | { kind: "server-off" }
  | { kind: "denied" }
  | { kind: "off"; publicKey: string; devStorage: boolean }
  | { kind: "on"; publicKey: string; devStorage: boolean };

export type PushAction = "enable" | "disable" | "test" | null;

const message = (error: unknown) =>
  error instanceof PushError || error instanceof Error ? error.message : "Algo no ha ido bien. Inténtalo de nuevo.";

/** Comprueba, sin pedir nada a la persona, qué es posible en este dispositivo. */
async function computeStatus(platform: PlatformInfo): Promise<PushStatus> {
  if (platform.isIOS && platform.iosVersion !== null && platform.iosVersion < 16) return { kind: "ios-too-old" };
  if (platform.isIOS && !platform.isStandalone) return { kind: "needs-install" };
  if (!platform.hasServiceWorker || !platform.hasPush || !platform.hasNotifications) {
    return { kind: platform.isIOS ? "ios-too-old" : "unsupported" };
  }
  let config;
  try {
    config = await fetchPushConfig();
  } catch {
    return { kind: "offline" };
  }
  if (!config.available) return { kind: "server-off" };
  if (Notification.permission === "denied") return { kind: "denied" };
  const devStorage = config.storage === "memory";
  const active = await isPushActive();
  return { kind: active ? "on" : "off", publicKey: config.publicKey, devStorage };
}

/** Estado real de las notificaciones push en este dispositivo y acciones para cambiarlo. */
export function usePush() {
  const platform = usePlatform();
  const [status, setStatus] = useState<PushStatus>({ kind: "checking" });
  const [action, setAction] = useState<PushAction>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (platform) setStatus(await computeStatus(platform));
  }, [platform]);

  useEffect(() => {
    if (!platform) return;
    let cancelled = false;
    computeStatus(platform).then((next) => {
      if (!cancelled) setStatus(next);
    });
    return () => {
      cancelled = true;
    };
  }, [platform]);

  /** Llamar directamente desde el gesto del usuario (requisito de iOS). */
  const enable = useCallback(
    async (schedule: ReminderSchedulePayload) => {
      if (status.kind !== "off") return false;
      setAction("enable");
      setError(null);
      try {
        await enablePush(status.publicKey, schedule);
        setStatus({ ...status, kind: "on" });
        return true;
      } catch (e) {
        setError(message(e));
        if (e instanceof PushError && e.code === "denied") setStatus({ kind: "denied" });
        return false;
      } finally {
        setAction(null);
      }
    },
    [status],
  );

  const disable = useCallback(async () => {
    if (status.kind !== "on") return;
    setAction("disable");
    setError(null);
    try {
      await disablePush();
    } catch (e) {
      setError(message(e));
    } finally {
      setAction(null);
      await refresh();
    }
  }, [status, refresh]);

  const test = useCallback(async () => {
    setAction("test");
    setError(null);
    try {
      await sendTestPush();
      return true;
    } catch (e) {
      setError(message(e));
      if (e instanceof PushError && (e.code === "subscription-gone" || e.code === "not-subscribed")) {
        await forgetLocalSubscription();
        await refresh();
      }
      return false;
    } finally {
      setAction(null);
    }
  }, [refresh]);

  return { status, action, error, enable, disable, test, refresh };
}
