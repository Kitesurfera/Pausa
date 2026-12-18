/** Detección de capacidades del navegador. Solo debe llamarse en el cliente. */

export interface PlatformInfo {
  isIOS: boolean;
  isAndroid: boolean;
  /** Abierta desde la pantalla de inicio (app instalada). */
  isStandalone: boolean;
  /** Safari en iOS (para instrucciones de instalación). */
  isIOSSafari: boolean;
  iosVersion: number | null;
  hasServiceWorker: boolean;
  hasPush: boolean;
  hasNotifications: boolean;
}

export function getPlatformInfo(): PlatformInfo {
  const ua = navigator.userAgent;
  const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || isIPadOS;
  const versionMatch = ua.match(/OS (\d+)[_.](\d+)/);
  const safariVersion = ua.match(/Version\/(\d+)/);
  const iosVersion = isIOS
    ? versionMatch
      ? Number(versionMatch[1])
      : safariVersion
        ? Number(safariVersion[1])
        : null
    : null;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return {
    isIOS,
    isAndroid: /Android/i.test(ua),
    isStandalone,
    isIOSSafari: isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua),
    iosVersion,
    hasServiceWorker: "serviceWorker" in navigator,
    hasPush: "PushManager" in window,
    hasNotifications: "Notification" in window,
  };
}
