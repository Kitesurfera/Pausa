import "server-only";
import { parseExtraHosts } from "@/lib/push/validation";
import { getVapidConfig, type VapidConfig } from "./env";
import { errorResponse } from "./http";
import { getSubscriptionStore, type SubscriptionStore } from "./subscriptions";

export interface PushContext {
  vapid: VapidConfig;
  store: SubscriptionStore;
  extraHosts: string[];
}

/** Devuelve la configuración push o una respuesta 503 honesta si falta algo. */
export function getPushContext(): PushContext | Response {
  const vapid = getVapidConfig();
  const store = getSubscriptionStore();
  if (!vapid || !store) {
    return errorResponse(
      503,
      "push-not-configured",
      "Las notificaciones push no están configuradas en este servidor.",
    );
  }
  return { vapid, store, extraHosts: parseExtraHosts(process.env.PUSH_ALLOWED_HOSTS) };
}
