import "server-only";
import { buildReminderNotification } from "@/lib/reminders/messages";
import { getZonedParts, isPaused, isReminderDue } from "@/lib/reminders/schedule";
import type { VapidConfig } from "./env";
import { isExpired, sendPush } from "./push";
import type { SubscriptionStore } from "./subscriptions";

export interface ReminderRunResult {
  checked: number;
  sent: number;
  removed: number;
  failed: number;
}

/** Una reserva por dispositivo, rutina y día local evita avisos duplicados. */
const SENT_TTL_SECONDS = 36 * 60 * 60;

/**
 * Revisa todas las suscripciones y envía los recordatorios que tocan ahora.
 * Lo llama un programador externo cada pocos minutos (ver README).
 */
export async function runDueReminders(
  store: SubscriptionStore,
  vapid: VapidConfig,
  now: Date,
  windowMinutes: number,
): Promise<ReminderRunResult> {
  const result: ReminderRunResult = { checked: 0, sent: 0, removed: 0, failed: 0 };
  const records = await store.list();

  for (const record of records) {
    result.checked += 1;
    if (isExpired(record, now)) {
      await store.delete(record.id);
      result.removed += 1;
      continue;
    }
    const { schedule } = record;
    if (isPaused(schedule.pausedUntil, now)) continue;

    const parts = getZonedParts(now, schedule.timeZone);
    for (const reminder of schedule.reminders) {
      if (!isReminderDue(reminder, parts, windowMinutes)) continue;

      const claimKey = `sent:${record.id}:${reminder.routine}:${parts.dateKey}`;
      if (!(await store.claim(claimKey, SENT_TTL_SECONDS))) continue;

      const message = buildReminderNotification(reminder.routine, reminder.messageId, schedule.discreet);
      const outcome = await sendPush(record, message, vapid, {
        ttlSeconds: windowMinutes * 60,
        topic: `pausa-${reminder.routine}`,
      });

      if (outcome === "sent") {
        result.sent += 1;
      } else if (outcome === "gone") {
        await store.delete(record.id);
        await store.release(claimKey);
        result.removed += 1;
        break;
      } else {
        // Se libera la reserva para reintentarlo en la siguiente ejecución, dentro del margen.
        await store.release(claimKey);
        result.failed += 1;
      }
    }
  }
  return result;
}
