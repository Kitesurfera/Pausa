import type { DataStoreName } from "./repository";

/** Avisa a los componentes (y a otras pestañas) cuando cambian los datos locales. */
type Listener = (store: DataStoreName) => void;

const listeners = new Set<Listener>();
const CHANNEL_NAME = "pausa-data";
let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<DataStoreName>) => {
      for (const listener of listeners) listener(event.data);
    };
  }
  return channel;
}

export function emitDataChange(store: DataStoreName): void {
  for (const listener of listeners) listener(store);
  getChannel()?.postMessage(store);
}

export function subscribeDataChange(listener: Listener): () => void {
  getChannel();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
