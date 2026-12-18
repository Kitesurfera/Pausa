/**
 * Validación de suscripciones push recibidas del navegador.
 * Solo se aceptan destinos de los servicios push conocidos, para que el servidor
 * no pueda usarse para enviar peticiones a direcciones arbitrarias.
 */
export interface PushSubscriptionInput {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
}

export const DEFAULT_PUSH_HOSTS = [
  "push.apple.com",
  "fcm.googleapis.com",
  "android.googleapis.com",
  "push.services.mozilla.com",
  "notify.windows.com",
];

const BASE64URL = /^[A-Za-z0-9_-]+={0,2}$/;

export function isAllowedPushHost(hostname: string, extraHosts: string[] = []): boolean {
  const host = hostname.toLowerCase();
  return [...DEFAULT_PUSH_HOSTS, ...extraHosts].some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`),
  );
}

export function parseExtraHosts(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter((h) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(h));
}

export function parsePushSubscription(
  value: unknown,
  extraHosts: string[] = [],
): PushSubscriptionInput | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.endpoint !== "string" || v.endpoint.length > 2048) return null;
  let url: URL;
  try {
    url = new URL(v.endpoint);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  if (!isAllowedPushHost(url.hostname, extraHosts)) return null;

  const keys = v.keys as Record<string, unknown> | undefined;
  if (!keys || typeof keys !== "object") return null;
  const { p256dh, auth } = keys;
  if (typeof p256dh !== "string" || p256dh.length < 80 || p256dh.length > 100 || !BASE64URL.test(p256dh)) {
    return null;
  }
  if (typeof auth !== "string" || auth.length < 16 || auth.length > 32 || !BASE64URL.test(auth)) return null;

  const expirationTime =
    typeof v.expirationTime === "number" && Number.isFinite(v.expirationTime) ? v.expirationTime : null;
  return { endpoint: v.endpoint, expirationTime, keys: { p256dh, auth } };
}
