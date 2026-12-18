"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";
import { useToast } from "@/components/ui/Toast";
import { useNow } from "@/hooks/useClient";
import { useSettings } from "@/hooks/useSettings";
import { endOfDay, startOfDay } from "@/lib/date";
import { getServiceWorkerRegistration, isPushActive } from "@/lib/push/client";
import { buildReminderNotification } from "@/lib/reminders/messages";
import { getZonedParts, isPaused, isReminderDue, REMINDER_ROUTINES } from "@/lib/reminders/schedule";
import { getTimeZone } from "@/lib/settings/schema";
import { getRepository } from "@/lib/storage";

/** Minutos tras la hora programada en los que aún se muestra el aviso en la app. */
const LOCAL_WINDOW_MINUTES = 20;

function alreadyShown(key: string, dateKey: string): boolean {
  try {
    return window.localStorage.getItem(key) === dateKey;
  } catch {
    return false;
  }
}

/** Evita que una operación lenta (p. ej. IndexedDB ocupada) bloquee los avisos. */
function withTimeout<T>(promise: Promise<T>, fallback: T, ms = 2000): Promise<T> {
  return Promise.race([
    promise.catch(() => fallback),
    new Promise<T>((resolve) => window.setTimeout(() => resolve(fallback), ms)),
  ]);
}

function markShown(key: string, dateKey: string) {
  try {
    window.localStorage.setItem(key, dateKey);
  } catch {
    // ignorar
  }
}

/**
 * Recordatorios mientras PAUSA está abierta (alternativa local si no hay push).
 * Si las notificaciones push están activas en este dispositivo, no hace nada
 * para evitar avisos duplicados.
 */
export function LocalReminders() {
  const settings = useSettings();
  const now = useNow();
  const pathname = usePathname();
  const { show } = useToast();
  const busy = useRef(false);
  const timestamp = now?.getTime() ?? null;

  const check = useEffectEvent(async (at: Date) => {
    if (busy.current || isPaused(settings.remindersPausedUntil, at)) return;
    busy.current = true;
    try {
      if (await withTimeout(isPushActive(), false)) return;
      const parts = getZonedParts(at, getTimeZone());
      for (const routine of REMINDER_ROUTINES) {
        const item = settings.schedule[routine];
        const due = isReminderDue(
          { time: item.time, days: item.days, enabled: item.reminder },
          parts,
          LOCAL_WINDOW_MINUTES,
        );
        const key = `pausa:local-reminder:${routine}`;
        if (!due || alreadyShown(key, parts.dateKey)) continue;

        // Si ya está en una rutina o ya hizo esta pausa hoy, no se interrumpe.
        const inRoutine = pathname.startsWith("/rutinas/") || pathname === "/parar";
        const completed =
          inRoutine ||
          (await withTimeout(
            getRepository()
              .listSessions({ from: startOfDay(at), to: endOfDay(at) })
              .then((sessions) => sessions.some((s) => s.kind === routine && s.completed)),
            false,
          ));
        markShown(key, parts.dateKey);
        if (completed) continue;

        const note = buildReminderNotification(routine, item.messageId, settings.discreetNotifications);
        show({
          title: note.title,
          description: note.body,
          action: { label: "Empezar", href: note.url },
          duration: 20_000,
        });

        if (
          document.visibilityState === "hidden" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          const registration = await withTimeout(getServiceWorkerRegistration(), null);
          await registration?.showNotification(note.title, {
            body: note.body,
            icon: "/icons/icon-192.png",
            badge: "/icons/badge-96.png",
            tag: note.tag,
            data: { url: note.url },
          });
        }
        break;
      }
    } catch {
      // Un fallo puntual no debe molestar: se reintenta en el siguiente ciclo.
    } finally {
      busy.current = false;
    }
  });

  useEffect(() => {
    if (timestamp !== null) void check(new Date(timestamp));
  }, [timestamp, settings]);

  return null;
}
