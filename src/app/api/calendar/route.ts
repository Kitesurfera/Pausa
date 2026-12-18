import { isValidMessageId } from "@/lib/reminders/messages";
import { buildIcs, decodeCalendarQuery } from "@/lib/reminders/ics";

export const dynamic = "force-dynamic";

/**
 * Genera un calendario .ics a partir de la URL (sin guardar nada en el servidor).
 * En iPhone, Safari ofrece añadir los eventos al Calendario con su aviso.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const options = decodeCalendarQuery(url.searchParams);
  if (!options || !options.reminders.every((r) => isValidMessageId(r.routine, r.messageId))) {
    return new Response("Parámetros no válidos.", { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const body = buildIcs({ ...options, origin: url.origin });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pausa-recordatorios.ics"',
      "Cache-Control": "no-store",
    },
  });
}
