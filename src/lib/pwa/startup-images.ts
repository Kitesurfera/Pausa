import devices from "./apple-devices.json";

/**
 * Pantallas de inicio («splash») para la app instalada en iPhone.
 * Las imágenes se generan con `npm run icons` en public/splash/.
 */
export const APPLE_STARTUP_IMAGES = devices.map((d) => ({
  url: `/splash/apple-splash-${d.width * d.ratio}x${d.height * d.ratio}.png`,
  media: `(device-width: ${d.width}px) and (device-height: ${d.height}px) and (-webkit-device-pixel-ratio: ${d.ratio}) and (orientation: portrait)`,
}));
