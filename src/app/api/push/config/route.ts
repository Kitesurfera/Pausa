import { getVapidConfig } from "@/lib/server/env";
import { json } from "@/lib/server/http";
import { getSubscriptionStore } from "@/lib/server/subscriptions";

export const dynamic = "force-dynamic";

/** Indica si este servidor puede enviar notificaciones push y entrega la clave pública VAPID. */
export async function GET() {
  const vapid = getVapidConfig();
  const store = getSubscriptionStore();
  if (!vapid || !store) {
    return json({ available: false, reason: !vapid ? "missing-vapid" : "missing-storage" });
  }
  return json({ available: true, publicKey: vapid.publicKey, storage: store.kind });
}
