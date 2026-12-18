import { getPushContext } from "@/lib/server/context";
import { errorResponse, isSameOrigin, json, readJson, withinRateLimit } from "@/lib/server/http";
import { subscriptionId } from "@/lib/server/subscriptions";

export const dynamic = "force-dynamic";

/** Elimina la suscripción de este dispositivo del servidor. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errorResponse(403, "forbidden", "Origen no permitido.");
  const context = getPushContext();
  if (context instanceof Response) return context;
  const { store } = context;

  if (!(await withinRateLimit(store, request, "unsubscribe", 20))) {
    return errorResponse(429, "rate-limited", "Demasiadas peticiones. Inténtalo en un minuto.");
  }

  const body = (await readJson(request)) as Record<string, unknown> | undefined;
  const endpoint = body?.endpoint;
  if (typeof endpoint !== "string" || endpoint.length === 0 || endpoint.length > 2048) {
    return errorResponse(400, "invalid-endpoint", "Suscripción no válida.");
  }
  await store.delete(subscriptionId(endpoint));
  return json({ ok: true });
}
