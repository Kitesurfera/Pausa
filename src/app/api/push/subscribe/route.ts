import { parsePushSubscription } from "@/lib/push/validation";
import { parseSchedulePayload } from "@/lib/reminders/schedule";
import { getPushContext } from "@/lib/server/context";
import { maxSubscriptions } from "@/lib/server/env";
import { errorResponse, isSameOrigin, json, readJson, withinRateLimit } from "@/lib/server/http";
import { subscriptionId, type StoredSubscription } from "@/lib/server/subscriptions";

export const dynamic = "force-dynamic";

/**
 * Guarda o actualiza la suscripción de este dispositivo junto con su horario.
 * También sustituye una suscripción anterior (evento `pushsubscriptionchange`):
 * en ese caso, si no llega horario, se conserva el que ya había.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errorResponse(403, "forbidden", "Origen no permitido.");
  const context = getPushContext();
  if (context instanceof Response) return context;
  const { store, extraHosts } = context;

  if (!(await withinRateLimit(store, request, "subscribe", 20))) {
    return errorResponse(429, "rate-limited", "Demasiadas peticiones. Inténtalo en un minuto.");
  }

  const body = (await readJson(request)) as Record<string, unknown> | undefined;
  const subscription = parsePushSubscription(body?.subscription, extraHosts);
  if (!subscription) return errorResponse(400, "invalid-subscription", "Suscripción no válida.");

  const id = subscriptionId(subscription.endpoint);
  const existing = await store.get(id);

  let previous: StoredSubscription | null = null;
  const previousEndpoint = body?.previousEndpoint;
  if (typeof previousEndpoint === "string" && previousEndpoint.length <= 2048) {
    const previousId = subscriptionId(previousEndpoint);
    if (previousId !== id) previous = await store.get(previousId);
  }

  const schedule =
    body?.schedule !== undefined ? parseSchedulePayload(body.schedule) : (existing ?? previous)?.schedule;
  if (!schedule) return errorResponse(400, "invalid-schedule", "Horario no válido.");

  if (!existing && !previous && (await store.count()) >= maxSubscriptions()) {
    return errorResponse(409, "limit-reached", "Se ha alcanzado el número máximo de dispositivos.");
  }

  const now = new Date().toISOString();
  await store.put({
    id,
    subscription,
    schedule,
    createdAt: existing?.createdAt ?? previous?.createdAt ?? now,
    updatedAt: now,
  });
  if (previous) await store.delete(previous.id);

  return json({ ok: true });
}
