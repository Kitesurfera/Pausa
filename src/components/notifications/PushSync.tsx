"use client";

import { useEffect } from "react";
import { useSettings } from "@/hooks/useSettings";
import { syncPushSchedule } from "@/lib/push/client";
import { getTimeZone, toSchedulePayload } from "@/lib/settings/schema";

/**
 * Mantiene al día el horario de recordatorios en el servidor cuando este
 * dispositivo ya tiene las notificaciones activadas. No hace nada si no lo están.
 */
export function PushSync() {
  const settings = useSettings();

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("Notification" in window)) return;
    const run = () => {
      syncPushSchedule(toSchedulePayload(settings, getTimeZone())).catch(() => {
        // Sin conexión o servidor no disponible: se reintenta en el siguiente cambio o al volver.
      });
    };
    // Espera breve para no enviar una petición por cada tecla al cambiar una hora.
    const timer = window.setTimeout(run, 1500);
    const onVisible = () => {
      if (document.visibilityState === "visible") run();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", run);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", run);
    };
  }, [settings]);

  return null;
}
