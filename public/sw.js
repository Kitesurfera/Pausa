/* PAUSA · service worker
 * - Funcionamiento sin conexión: páginas (red primero) y recursos estáticos (caché primero).
 * - Notificaciones push: muestra los recordatorios y abre la rutina al tocarlos.
 * No guarda ni envía datos personales: los registros viven en IndexedDB del dispositivo.
 */
const VERSION = "pausa-v1";
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;
const DEV = new URL(self.location.href).searchParams.has("dev");

const ROUTES = [
  "/",
  "/rutinas",
  "/rutinas/manana",
  "/rutinas/tarde",
  "/rutinas/noche",
  "/parar",
  "/estado",
  "/diario",
  "/evolucion",
  "/ajustes",
  "/acerca",
  "/offline",
];
const STATIC_FILES = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/icons/badge-96.png",
];
const NETWORK_TIMEOUT_MS = 4000;
const ASSET_PATTERN = /(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\\\s)?#]+/g;

/* ---------- Utilidades de caché ---------- */

function extractAssets(text) {
  const found = new Set();
  for (const match of text.matchAll(ASSET_PATTERN)) {
    const value = match[0];
    found.add(value.startsWith("/_next/") ? value : `/_next/${value}`);
  }
  return found;
}

function isCacheableHtml(response) {
  return (
    response &&
    response.ok &&
    response.type === "basic" &&
    !response.redirected &&
    (response.headers.get("content-type") || "").includes("text/html")
  );
}

async function cacheAssets(urls) {
  const cache = await caches.open(ASSETS);
  const nested = new Set();
  await Promise.all(
    Array.from(urls).map(async (url) => {
      if (await cache.match(url, { ignoreSearch: true })) return;
      try {
        const response = await fetch(url);
        if (!response.ok) return;
        if (url.endsWith(".css")) {
          for (const asset of extractAssets(await response.clone().text())) nested.add(asset);
        }
        await cache.put(url, response);
      } catch {
        /* sin conexión: se intentará en la próxima ocasión */
      }
    }),
  );
  if (nested.size) await cacheAssets(nested);
}

/** Descarga las páginas principales y sus recursos para poder usarlas sin conexión. */
async function warmCache() {
  const pages = await caches.open(PAGES);
  const referenced = new Set(STATIC_FILES);
  await Promise.all(
    ROUTES.map(async (route) => {
      try {
        const response = await fetch(route, { cache: "no-store", credentials: "same-origin" });
        if (!isCacheableHtml(response)) return;
        const html = await response.clone().text();
        for (const asset of extractAssets(html)) referenced.add(asset);
        await pages.put(route, response);
      } catch {
        const cached = await pages.match(route);
        if (cached) for (const asset of extractAssets(await cached.text())) referenced.add(asset);
      }
    }),
  );
  await cacheAssets(referenced);

  // Elimina recursos de versiones anteriores que ya no usa ninguna página guardada.
  const assets = await caches.open(ASSETS);
  for (const request of await assets.keys()) {
    const { pathname } = new URL(request.url);
    if (!referenced.has(pathname)) await assets.delete(request);
  }
}

/* ---------- Ciclo de vida ---------- */

self.addEventListener("install", (event) => {
  self.skipWaiting();
  if (DEV) return;
  event.waitUntil(warmCache().catch(() => undefined));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => DEV || !key.startsWith(VERSION)).map((key) => caches.delete(key)),
      );
      if (!DEV && self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (DEV) return;
  if (event.data && event.data.type === "WARM_CACHE") {
    event.waitUntil(warmCache().catch(() => undefined));
  }
});

/* ---------- Peticiones ---------- */

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Safari no acepta respuestas redirigidas para navegaciones servidas por un service worker. */
function cleanResponse(response) {
  if (!response.redirected) return response;
  return response
    .blob()
    .then((body) => new Response(body, { headers: response.headers, status: response.status, statusText: response.statusText }));
}

async function handleNavigation(event) {
  const url = new URL(event.request.url);
  const cacheKey = url.pathname.replace(/\/+$/, "") || "/";
  const network = (async () => {
    const preloaded = await event.preloadResponse;
    const response = preloaded || (await fetch(event.request));
    if (isCacheableHtml(response)) {
      const copy = response.clone();
      event.waitUntil(caches.open(PAGES).then((cache) => cache.put(cacheKey, copy)));
    }
    return response;
  })();
  event.waitUntil(network.then(() => undefined, () => undefined));

  try {
    return await cleanResponse(await withTimeout(network, NETWORK_TIMEOUT_MS));
  } catch {
    const pages = await caches.open(PAGES);
    const cached = (await pages.match(cacheKey)) || (await pages.match("/offline"));
    if (cached) return cached;
    try {
      return await cleanResponse(await network);
    } catch {
      return new Response("Sin conexión", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(ASSETS);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (DEV || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  // Datos de navegación de React Server Components: siempre por red.
  // Sin conexión, Next.js recurre a una navegación completa que sí se sirve desde la caché.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (STATIC_FILES.includes(url.pathname) || url.pathname.startsWith("/splash/")) {
    event.respondWith(networkFirst(request));
  }
});

/* ---------- Notificaciones ---------- */

function safePath(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = typeof data.title === "string" && data.title ? data.title : "PAUSA";
  // Siempre se muestra una notificación visible (requisito de Safari y Chrome).
  event.waitUntil(
    self.registration.showNotification(title, {
      body: typeof data.body === "string" && data.body ? data.body : "Es un buen momento para una pausa.",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      tag: typeof data.tag === "string" ? data.tag : "pausa",
      lang: "es",
      data: { url: safePath(data.url) },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(safePath(event.notification.data && event.notification.data.url), self.location.origin);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin !== target.origin) continue;
        await client.focus();
        if ("navigate" in client) {
          try {
            await client.navigate(target.href);
            return;
          } catch {
            /* se abre una ventana nueva */
          }
        }
      }
      await self.clients.openWindow(target.href);
    })(),
  );
});

function base64UrlToBytes(value) {
  const padded = (value + "===".slice((value.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** El navegador renovó la suscripción: se actualiza en el servidor conservando el horario. */
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      let subscription = event.newSubscription;
      if (!subscription) {
        const response = await fetch("/api/push/config", { cache: "no-store" });
        const config = await response.json();
        if (!config.available) return;
        subscription = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64UrlToBytes(config.publicKey),
        });
      }
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          previousEndpoint: event.oldSubscription ? event.oldSubscription.endpoint : undefined,
        }),
      });
    })().catch(() => undefined),
  );
});
