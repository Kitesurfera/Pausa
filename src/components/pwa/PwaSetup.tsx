"use client";

import { useEffect } from "react";
import { initInstallPromptCapture } from "@/lib/pwa/install";
import { registerServiceWorker } from "@/lib/pwa/service-worker";

// Se captura lo antes posible: el navegador puede ofrecer la instalación nada más cargar.
if (typeof window !== "undefined") initInstallPromptCapture();

/** Registra el service worker una vez cargada la página. */
export function PwaSetup() {
  useEffect(() => {
    if (document.readyState === "complete") {
      void registerServiceWorker();
      return;
    }
    const onLoad = () => void registerServiceWorker();
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);
  return null;
}
