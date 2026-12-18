/**
 * Notificaciones push en el cliente.
 * El permiso solo se pide tras una acción explícita de la persona y nunca se
 * activa nada sin su consentimiento. Al servidor solo se envía la suscripción
 * técnica y el horario de recordatorios (ningún dato emocional).
 */
import type { ReminderSchedulePayload } from "@/lib/reminders/schedule";

export type PushServerConfig =
  | { available: true; publicKey: string; storage: "redis" | "memory" }
  | { available: false; reason: string };

export class PushError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function fetchPushConfig(): Promise<PushServerConfig> {
  const response = await fetch("/api/push/config", { cache: "no-store" });
  if (!response.ok) throw new PushError("config-failed", "No se pudo consultar el servidor.");
  return (await response.json()) as PushServerConfig;
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const padded = (value + "===".slice((value.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function bytesToBase64Url(buffer: ArrayBuffer | null): string {
  if (!buffer) return "";
  let binary = "";
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function postJson(url: string, body: unknown): Promise<void> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    });
  } catch {
    throw new PushError("offline", "No hay conexión. Inténtalo de nuevo cuando vuelvas a tenerla.");
  }
  if (!response.ok) {
    let data: { error?: string; message?: string } = {};
    try {
      data = await response.json();
    } catch {
      // respuesta sin JSON
    }
    throw new PushError(data.error ?? `http-${response.status}`, data.message ?? "El servidor no pudo completar la petición.");
  }
}

export async function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  return (await navigator.serviceWorker.getRegistration("/")) ?? null;
}

export async function getCurrentSubscription(): Promise<PushSubscription | null> {
  const registration = await getServiceWorkerRegistration();
  return registration ? registration.pushManager.getSubscription() : null;
}

/* ---------- Marca de sincronización (evita reenviar el mismo horario) ---------- */

const SYNC_KEY = "pausa:push-sync";

interface SyncMarker {
  endpoint: string;
  hash: string;
  at: number;
}

export function readSyncMarker(): SyncMarker | null {
  try {
    const raw = window.localStorage.getItem(SYNC_KEY);
    return raw ? (JSON.parse(raw) as SyncMarker) : null;
  } catch {
    return null;
  }
}

function writeSyncMarker(marker: SyncMarker | null) {
  try {
    if (marker) window.localStorage.setItem(SYNC_KEY, JSON.stringify(marker));
    else window.localStorage.removeItem(SYNC_KEY);
  } catch {
    // ignorar
  }
}

export const scheduleHash = (schedule: ReminderSchedulePayload) => JSON.stringify(schedule);

/* ---------- Acciones ---------- */

/**
 * Activa las notificaciones en este dispositivo. Debe llamarse directamente
 * desde un gesto (toque o clic): Safari en iOS lo exige para pedir permiso.
 */
export async function enablePush(publicKey: string, schedule: ReminderSchedulePayload): Promise<PushSubscription> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new PushError(
      permission === "denied" ? "denied" : "dismissed",
      permission === "denied"
        ? "Las notificaciones están bloqueadas para PAUSA en los ajustes del dispositivo."
        : "No se ha concedido el permiso. Puedes intentarlo cuando quieras.",
    );
  }

  const registration = (await getServiceWorkerRegistration()) ?? (await navigator.serviceWorker.ready);
  let subscription = await registration.pushManager.getSubscription();
  // Si la clave del servidor cambió, la suscripción antigua ya no sirve.
  if (subscription) {
    const currentKey = bytesToBase64Url(subscription.options.applicationServerKey);
    if (currentKey && currentKey !== publicKey.replace(/=+$/, "")) {
      await subscription.unsubscribe();
      subscription = null;
    }
  }
  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToBytes(publicKey),
      });
    } catch {
      throw new PushError(
        "subscribe-failed",
        "El navegador no pudo registrar este dispositivo para recibir avisos. Inténtalo más tarde o usa el calendario.",
      );
    }
  }

  try {
    await postJson("/api/push/subscribe", { subscription: subscription.toJSON(), schedule });
  } catch (error) {
    // Sin registro en el servidor no llegarían avisos: se deshace para no aparentar que funciona.
    await subscription.unsubscribe().catch(() => undefined);
    writeSyncMarker(null);
    throw error;
  }
  writeSyncMarker({ endpoint: subscription.endpoint, hash: scheduleHash(schedule), at: Date.now() });
  return subscription;
}

export async function disablePush(): Promise<void> {
  const subscription = await getCurrentSubscription();
  writeSyncMarker(null);
  if (!subscription) return;
  try {
    await postJson("/api/push/unsubscribe", { endpoint: subscription.endpoint });
  } finally {
    // Aunque el servidor no responda, el navegador deja de aceptar mensajes.
    await subscription.unsubscribe().catch(() => undefined);
  }
}

/** Actualiza el horario en el servidor si ha cambiado (o cada 24 h, por si se perdió). */
export async function syncPushSchedule(schedule: ReminderSchedulePayload): Promise<"synced" | "skipped"> {
  if (!("Notification" in window) || Notification.permission !== "granted") return "skipped";
  const subscription = await getCurrentSubscription();
  if (!subscription) {
    writeSyncMarker(null);
    return "skipped";
  }
  const hash = scheduleHash(schedule);
  const marker = readSyncMarker();
  const fresh = marker && Date.now() - marker.at < 24 * 60 * 60 * 1000;
  if (marker?.endpoint === subscription.endpoint && marker.hash === hash && fresh) return "skipped";

  await postJson("/api/push/subscribe", { subscription: subscription.toJSON(), schedule });
  writeSyncMarker({ endpoint: subscription.endpoint, hash, at: Date.now() });
  return "synced";
}

/** El servidor indicó que la suscripción ya no vale: se olvida también en el dispositivo. */
export async function forgetLocalSubscription(): Promise<void> {
  writeSyncMarker(null);
  const subscription = await getCurrentSubscription();
  await subscription?.unsubscribe().catch(() => undefined);
}

export async function sendTestPush(): Promise<void> {
  const subscription = await getCurrentSubscription();
  if (!subscription) throw new PushError("not-subscribed", "Activa primero las notificaciones.");
  await postJson("/api/push/test", { endpoint: subscription.endpoint });
}

/** true si este dispositivo tiene avisos push activos y registrados en el servidor. */
export async function isPushActive(): Promise<boolean> {
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  const subscription = await getCurrentSubscription();
  return Boolean(subscription && readSyncMarker()?.endpoint === subscription.endpoint);
}
