import "server-only";
import { createHash } from "node:crypto";
import type { ReminderSchedulePayload } from "@/lib/reminders/schedule";
import { getRedisConfig, isDevelopment } from "./env";
import { RedisRest } from "./redis";

/**
 * Suscripciones push. Solo se guarda lo imprescindible para enviar recordatorios:
 * el destino push, la zona horaria y el horario. Ningún dato emocional.
 */
export interface PushKeys {
  p256dh: string;
  auth: string;
}

export interface StoredSubscription {
  id: string;
  subscription: {
    endpoint: string;
    expirationTime: number | null;
    keys: PushKeys;
  };
  schedule: ReminderSchedulePayload;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionStore {
  readonly kind: "redis" | "memory";
  get(id: string): Promise<StoredSubscription | null>;
  put(record: StoredSubscription): Promise<void>;
  delete(id: string): Promise<void>;
  list(): Promise<StoredSubscription[]>;
  count(): Promise<number>;
  /** Reserva atómica (SET NX). true si esta llamada obtuvo la reserva. */
  claim(key: string, ttlSeconds: number): Promise<boolean>;
  release(key: string): Promise<void>;
  /** Incrementa un contador con caducidad (limitación de peticiones). */
  hit(key: string, ttlSeconds: number): Promise<number>;
}

const PREFIX = "pausa";
const subKey = (id: string) => `${PREFIX}:sub:${id}`;
const INDEX_KEY = `${PREFIX}:subs`;

export function subscriptionId(endpoint: string): string {
  return createHash("sha256").update(endpoint).digest("base64url");
}

class RedisSubscriptionStore implements SubscriptionStore {
  readonly kind = "redis" as const;
  constructor(private readonly redis: RedisRest) {}

  async get(id: string) {
    const raw = await this.redis.command<string | null>("GET", subKey(id));
    return raw ? (JSON.parse(raw) as StoredSubscription) : null;
  }

  async put(record: StoredSubscription) {
    await this.redis.pipeline([
      ["SET", subKey(record.id), JSON.stringify(record)],
      ["SADD", INDEX_KEY, record.id],
    ]);
  }

  async delete(id: string) {
    await this.redis.pipeline([
      ["DEL", subKey(id)],
      ["SREM", INDEX_KEY, id],
    ]);
  }

  async list() {
    const ids = await this.redis.command<string[]>("SMEMBERS", INDEX_KEY);
    if (!ids?.length) return [];
    const raws = await this.redis.command<(string | null)[]>("MGET", ...ids.map(subKey));
    const records: StoredSubscription[] = [];
    const orphans: string[] = [];
    raws.forEach((raw, i) => {
      if (raw) records.push(JSON.parse(raw) as StoredSubscription);
      else orphans.push(ids[i]);
    });
    if (orphans.length) await this.redis.command("SREM", INDEX_KEY, ...orphans);
    return records;
  }

  async count() {
    return Number(await this.redis.command<number>("SCARD", INDEX_KEY)) || 0;
  }

  async claim(key: string, ttlSeconds: number) {
    const result = await this.redis.command<string | null>("SET", `${PREFIX}:${key}`, "1", "NX", "EX", ttlSeconds);
    return result === "OK";
  }

  async release(key: string) {
    await this.redis.command("DEL", `${PREFIX}:${key}`);
  }

  async hit(key: string, ttlSeconds: number) {
    // SET NX crea el contador con caducidad solo la primera vez; INCR conserva esa caducidad.
    const [, count] = await this.redis.pipeline([
      ["SET", `${PREFIX}:${key}`, "0", "EX", ttlSeconds, "NX"],
      ["INCR", `${PREFIX}:${key}`],
    ]);
    return Number(count) || 0;
  }
}

/** Solo para desarrollo local: se pierde al reiniciar el servidor. */
class MemorySubscriptionStore implements SubscriptionStore {
  readonly kind = "memory" as const;
  private records = new Map<string, StoredSubscription>();
  private flags = new Map<string, { value: number; expires: number }>();

  private flag(key: string) {
    const entry = this.flags.get(key);
    if (entry && entry.expires < Date.now()) {
      this.flags.delete(key);
      return undefined;
    }
    return entry;
  }

  async get(id: string) {
    return this.records.get(id) ?? null;
  }
  async put(record: StoredSubscription) {
    this.records.set(record.id, record);
  }
  async delete(id: string) {
    this.records.delete(id);
  }
  async list() {
    return Array.from(this.records.values());
  }
  async count() {
    return this.records.size;
  }
  async claim(key: string, ttlSeconds: number) {
    if (this.flag(key)) return false;
    this.flags.set(key, { value: 1, expires: Date.now() + ttlSeconds * 1000 });
    return true;
  }
  async release(key: string) {
    this.flags.delete(key);
  }
  async hit(key: string, ttlSeconds: number) {
    const entry = this.flag(key);
    const value = (entry?.value ?? 0) + 1;
    this.flags.set(key, { value, expires: entry?.expires ?? Date.now() + ttlSeconds * 1000 });
    return value;
  }
}

const globalStore = globalThis as unknown as { __pausaMemoryStore?: MemorySubscriptionStore };

/** null si no hay almacenamiento configurado en producción (las notificaciones push no se ofrecen). */
export function getSubscriptionStore(): SubscriptionStore | null {
  const redis = getRedisConfig();
  if (redis) return new RedisSubscriptionStore(new RedisRest(redis));
  if (isDevelopment()) {
    globalStore.__pausaMemoryStore ??= new MemorySubscriptionStore();
    return globalStore.__pausaMemoryStore;
  }
  return null;
}
