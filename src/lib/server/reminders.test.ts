import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultSettings, toSchedulePayload } from "@/lib/settings/schema";
import type { StoredSubscription } from "./subscriptions";

const sendPush = vi.fn();
vi.mock("./push", async (original) => ({
  ...(await original<typeof import("./push")>()),
  sendPush: (...args: unknown[]) => sendPush(...args),
}));

/** Redis mínimo en memoria que responde como la API REST de Upstash. */
function fakeUpstash() {
  const strings = new Map<string, string>();
  const sets = new Map<string, Set<string>>();
  const run = (cmd: (string | number)[]) => {
    const [name, ...args] = cmd.map(String);
    switch (name.toUpperCase()) {
      case "GET":
        return strings.get(args[0]) ?? null;
      case "SET": {
        if (args.includes("NX") && strings.has(args[0])) return null;
        strings.set(args[0], args[1]);
        return "OK";
      }
      case "DEL":
        return args.filter((k) => strings.delete(k)).length;
      case "INCR": {
        const next = Number(strings.get(args[0]) ?? "0") + 1;
        strings.set(args[0], String(next));
        return next;
      }
      case "SADD":
        sets.set(args[0], new Set([...(sets.get(args[0]) ?? []), ...args.slice(1)]));
        return 1;
      case "SREM":
        args.slice(1).forEach((m) => sets.get(args[0])?.delete(m));
        return 1;
      case "SMEMBERS":
        return [...(sets.get(args[0]) ?? [])];
      case "SCARD":
        return sets.get(args[0])?.size ?? 0;
      case "MGET":
        return args.map((k) => strings.get(k) ?? null);
      default:
        throw new Error(`comando no simulado: ${name}`);
    }
  };
  return vi.fn(async (url: string, init: RequestInit) => {
    expect(init.headers).toMatchObject({ Authorization: "Bearer token-de-prueba" });
    const body = JSON.parse(String(init.body));
    const result = url.endsWith("/pipeline")
      ? (body as (string | number)[][]).map((c) => ({ result: run(c) }))
      : { result: run(body) };
    return new Response(JSON.stringify(result), { status: 200 });
  });
}

const VAPID = { publicKey: "pub", privateKey: "priv", subject: "mailto:test@example.invalid" };

function record(id: string, expirationTime: number | null = null): StoredSubscription {
  const schedule = toSchedulePayload(createDefaultSettings(), "Europe/Madrid");
  return {
    id,
    subscription: { endpoint: `https://fcm.googleapis.com/fcm/send/${id}`, expirationTime, keys: { p256dh: "p", auth: "a" } },
    schedule,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  };
}

describe("envío de recordatorios", () => {
  beforeEach(() => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.invalid");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token-de-prueba");
    vi.stubGlobal("fetch", fakeUpstash());
    sendPush.mockReset();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("envía una vez por rutina y día, y limpia suscripciones caducadas", async () => {
    const { getSubscriptionStore } = await import("./subscriptions");
    const { runDueReminders } = await import("./reminders");
    const store = getSubscriptionStore()!;
    expect(store.kind).toBe("redis");

    await store.put(record("activa"));
    await store.put(record("caducada", Date.parse("2026-12-01T00:00:00Z")));
    expect(await store.count()).toBe(2);

    sendPush.mockResolvedValue("sent");
    // 08:10 en Madrid: toca la pausa de la mañana (08:00).
    const now = new Date("2026-12-18T07:10:00Z");
    expect(await runDueReminders(store, VAPID, now, 30)).toEqual({ checked: 2, sent: 1, removed: 1, failed: 0 });
    expect(sendPush).toHaveBeenCalledTimes(1);
    expect(sendPush.mock.calls[0][1]).toMatchObject({ title: "Pausa matinal", url: "/rutinas/manana" });

    // Otra ejecución minutos después no repite el aviso.
    expect(await runDueReminders(store, VAPID, new Date("2026-12-18T07:20:00Z"), 30)).toMatchObject({ sent: 0 });
    // Fuera del margen no se envía nada.
    expect(await runDueReminders(store, VAPID, new Date("2026-12-18T08:00:00Z"), 30)).toMatchObject({ sent: 0 });
  });

  it("borra la suscripción si el servicio push indica que ya no existe", async () => {
    const { getSubscriptionStore } = await import("./subscriptions");
    const { runDueReminders } = await import("./reminders");
    const store = getSubscriptionStore()!;
    await store.put(record("revocada"));
    sendPush.mockResolvedValue("gone");
    const result = await runDueReminders(store, VAPID, new Date("2026-12-18T14:05:00Z"), 30);
    expect(result).toMatchObject({ sent: 0, removed: 1 });
    expect(await store.get("revocada")).toBeNull();
  });

  it("reintenta en la siguiente ejecución si el envío falla", async () => {
    const { getSubscriptionStore } = await import("./subscriptions");
    const { runDueReminders } = await import("./reminders");
    const store = getSubscriptionStore()!;
    await store.put(record("intermitente"));
    sendPush.mockResolvedValueOnce("failed").mockResolvedValueOnce("sent");
    expect(await runDueReminders(store, VAPID, new Date("2026-12-18T18:02:00Z"), 30)).toMatchObject({ failed: 1 });
    expect(await runDueReminders(store, VAPID, new Date("2026-12-18T18:07:00Z"), 30)).toMatchObject({ sent: 1 });
  });

  it("respeta la pausa de recordatorios", async () => {
    const { getSubscriptionStore } = await import("./subscriptions");
    const { runDueReminders } = await import("./reminders");
    const store = getSubscriptionStore()!;
    const paused = record("en-pausa");
    paused.schedule.pausedUntil = "2026-12-20T00:00:00.000Z";
    await store.put(paused);
    sendPush.mockResolvedValue("sent");
    expect(await runDueReminders(store, VAPID, new Date("2026-12-18T07:05:00Z"), 30)).toMatchObject({ sent: 0 });
  });

  it("limita las peticiones con un contador que caduca", async () => {
    const { getSubscriptionStore } = await import("./subscriptions");
    const store = getSubscriptionStore()!;
    expect(await store.hit("rl:test", 60)).toBe(1);
    expect(await store.hit("rl:test", 60)).toBe(2);
  });
});
