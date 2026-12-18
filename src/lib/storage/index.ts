import { indexedDbRepository } from "./indexeddb";
import type { PausaRepository } from "./repository";

export type { DataSnapshot, DateRange, PausaRepository } from "./repository";
export { subscribeDataChange } from "./events";

/**
 * Punto único de acceso a los datos. Si en el futuro se añade sincronización
 * voluntaria, aquí se elegiría la implementación según la preferencia del usuario.
 */
export function getRepository(): PausaRepository {
  return indexedDbRepository;
}

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
