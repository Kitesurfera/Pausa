/** Registro del service worker y precarga para uso sin conexión. */

const WARM_KEY = "pausa:sw-warm";
const WARM_INTERVAL_MS = 12 * 60 * 60 * 1000;

function shouldWarm(): boolean {
  try {
    const last = Number(window.localStorage.getItem(WARM_KEY) ?? "0");
    return Date.now() - last > WARM_INTERVAL_MS;
  } catch {
    return true;
  }
}

function markWarm() {
  try {
    window.localStorage.setItem(WARM_KEY, String(Date.now()));
  } catch {
    // ignorar
  }
}

export async function registerServiceWorker(): Promise<void> {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  // En desarrollo el service worker no guarda nada en caché (solo gestiona notificaciones).
  const url = process.env.NODE_ENV === "production" ? "/sw.js" : "/sw.js?dev=1";
  try {
    const registration = await navigator.serviceWorker.register(url, { scope: "/", updateViaCache: "none" });
    await navigator.serviceWorker.ready;
    const worker = registration.active;
    if (worker && process.env.NODE_ENV === "production" && shouldWarm()) {
      worker.postMessage({ type: "WARM_CACHE" });
      markWarm();
    }
  } catch (error) {
    console.warn("[pwa] No se pudo registrar el service worker", error);
  }
}
