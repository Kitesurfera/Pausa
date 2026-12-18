import "server-only";

/** Configuración del servidor. Las claves privadas nunca se exponen al cliente. */

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export interface RedisConfig {
  url: string;
  token: string;
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function getVapidConfig(): VapidConfig | null {
  const publicKey = clean(process.env.VAPID_PUBLIC_KEY) ?? clean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
  const privateKey = clean(process.env.VAPID_PRIVATE_KEY);
  if (!publicKey || !privateKey) return null;
  const productionHost = clean(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  const subject =
    clean(process.env.VAPID_SUBJECT) ?? (productionHost ? `https://${productionHost}` : "https://localhost");
  return { publicKey, privateKey, subject };
}

/** Admite las variables de la integración de Upstash en Vercel (KV_*) o las de Upstash directamente. */
export function getRedisConfig(): RedisConfig | null {
  const url = clean(process.env.UPSTASH_REDIS_REST_URL) ?? clean(process.env.KV_REST_API_URL);
  const token = clean(process.env.UPSTASH_REDIS_REST_TOKEN) ?? clean(process.env.KV_REST_API_TOKEN);
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function getCronSecret(): string | null {
  const secret = clean(process.env.CRON_SECRET);
  return secret && secret.length >= 16 ? secret : null;
}

function intFromEnv(name: string, fallback: number, min: number, max: number): number {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Minutos de margen tras la hora programada en los que aún se envía un recordatorio. */
export const reminderWindowMinutes = () => intFromEnv("REMINDER_WINDOW_MINUTES", 30, 5, 120);

/** Límite de dispositivos suscritos (es una app personal). */
export const maxSubscriptions = () => intFromEnv("PUSH_MAX_SUBSCRIPTIONS", 20, 1, 1000);

export const isDevelopment = () => process.env.NODE_ENV !== "production";
