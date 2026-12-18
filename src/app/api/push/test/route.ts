import { DISCREET_REMINDER } from "@/lib/reminders/messages";
import { getPushContext } from "@/lib/server/context";
import { errorResponse, isSameOrigin, json, readJson, withinRateLimit } from "@/lib/server/http";
import { sendPush } from "@/lib/server/push";
import { subscriptionId } from "@/lib/server/subscriptions";

export const dynamic = "force-dynamic";

/** Envía una notificación de prueba a este dispositivo (solo si ya está suscrito). */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errorResponse(403, "forbidden", "Origen no permitido.");
  const context = getPushContext();
  if (context instanceof Response) return context;
  const { store, vapid } = context;

  if (!(await withinRateLimit(store, request, "test", 3))) {
    return errorResponse(429, "rate-limited", "Espera un minuto antes de enviar otra prueba.");
  }

  const body = (await readJson(request)) as Record<string, unknown> | undefined;
  const endpoint = body?.endpoint;
  if (typeof endpoint !== "string" || endpoint.length > 2048) {
    return errorResponse(400, "invalid-endpoint", "Suscripción no válida.");
  }
  const record = await store.get(subscriptionId(endpoint));
  if (!record) return errorResponse(404, "not-subscribed", "Este dispositivo no está suscrito.");

  const outcome = await sendPush(
    record,
    record.schedule.discreet
      ? { title: DISCREET_REMINDER.title, body: "Notificación de prueba.", url: "/ajustes", tag: "pausa-test" }
      : {
          title: "PAUSA",
          body: "Así te llegarán los recordatorios. Sin prisa.",
          url: "/ajustes",
          tag: "pausa-test",
        },
    vapid,
    { ttlSeconds: 120 },
  );

  if (outcome === "gone") {
    await store.delete(record.id);
    return errorResponse(410, "subscription-gone", "La suscripción ha caducado. Vuelve a activar los avisos.");
  }
  if (outcome === "failed") {
    return errorResponse(502, "send-failed", "El servicio de notificaciones no respondió. Inténtalo más tarde.");
  }
  return json({ ok: true });
}
