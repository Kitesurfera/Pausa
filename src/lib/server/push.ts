import "server-only";
import { sendNotification, WebPushError } from "web-push";
import type { VapidConfig } from "./env";
import type { StoredSubscription } from "./subscriptions";

/** Contenido de la notificación. Nunca incluye datos emocionales de la persona. */
export interface PushMessage {
  title: string;
  body: string;
  /** Ruta interna que se abre al tocar la notificación. */
  url: string;
  /** Agrupa avisos del mismo tipo para que no se acumulen. */
  tag: string;
}

export type SendOutcome = "sent" | "gone" | "failed";

/**
 * Envía un mensaje push. «gone» indica que la suscripción ya no existe
 * (caducada o revocada) y debe eliminarse.
 */
export async function sendPush(
  record: StoredSubscription,
  message: PushMessage,
  vapid: VapidConfig,
  options: { ttlSeconds?: number; topic?: string } = {},
): Promise<SendOutcome> {
  try {
    await sendNotification(record.subscription, JSON.stringify(message), {
      vapidDetails: vapid,
      TTL: options.ttlSeconds ?? 30 * 60,
      urgency: "normal",
      topic: options.topic,
      contentEncoding: "aes128gcm",
      timeout: 10_000,
    });
    return "sent";
  } catch (error) {
    if (error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410)) {
      return "gone";
    }
    console.warn("[push] envío fallido", error instanceof WebPushError ? error.statusCode : error);
    return "failed";
  }
}

export function isExpired(record: StoredSubscription, now: Date): boolean {
  const expiration = record.subscription.expirationTime;
  return typeof expiration === "number" && expiration > 0 && expiration < now.getTime();
}
