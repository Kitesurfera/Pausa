import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import type { SubscriptionStore } from "./subscriptions";

const NO_STORE = { "Cache-Control": "no-store" };

export function json(body: unknown, init: ResponseInit = {}): Response {
  return Response.json(body, { ...init, headers: { ...NO_STORE, ...init.headers } });
}

export function errorResponse(status: number, code: string, message: string): Response {
  return json({ ok: false, error: code, message }, { status });
}

/** Solo se aceptan peticiones que vienen de la propia aplicación. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Algunos navegadores omiten Origin en peticiones del mismo origen; Fetch Metadata lo confirma.
    return request.headers.get("sec-fetch-site") === "same-origin";
  }
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const MAX_BODY_BYTES = 8 * 1024;

/** Lee un cuerpo JSON pequeño. Devuelve undefined si no es válido o es demasiado grande. */
export async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return undefined;
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return undefined;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return undefined;
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "local";
  // No se guarda la IP: solo un resumen que caduca en un minuto.
  return createHash("sha256").update(ip).digest("base64url").slice(0, 22);
}

/** Limita las peticiones por minuto y dispositivo. true si se puede continuar. */
export async function withinRateLimit(
  store: SubscriptionStore,
  request: Request,
  scope: string,
  limitPerMinute: number,
): Promise<boolean> {
  try {
    const count = await store.hit(`rl:${scope}:${clientKey(request)}`, 60);
    return count <= limitPerMinute;
  } catch {
    // Si el contador no está disponible, no se bloquea a la persona.
    return true;
  }
}

/** Comparación en tiempo constante de «Authorization: Bearer <secreto>». */
export function hasBearer(request: Request, secret: string): boolean {
  const header = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  return received.length === expected.length && timingSafeEqual(received, expected);
}
