import { getCronSecret, reminderWindowMinutes } from "@/lib/server/env";
import { errorResponse, hasBearer, json } from "@/lib/server/http";
import { getPushContext } from "@/lib/server/context";
import { runDueReminders } from "@/lib/server/reminders";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Envía los recordatorios pendientes. Debe llamarlo un programador externo cada
 * 5–15 minutos con la cabecera `Authorization: Bearer <CRON_SECRET>` (ver README).
 */
async function handle(request: Request) {
  const secret = getCronSecret();
  if (!secret) {
    return errorResponse(503, "cron-not-configured", "Define CRON_SECRET (16 caracteres o más) para activar el envío.");
  }
  if (!hasBearer(request, secret)) return errorResponse(401, "unauthorized", "No autorizado.");

  const context = getPushContext();
  if (context instanceof Response) return context;

  const result = await runDueReminders(context.store, context.vapid, new Date(), reminderWindowMinutes());
  return json({ ok: true, ...result });
}

export const GET = handle;
export const POST = handle;
