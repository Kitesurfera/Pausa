/**
 * Genera los iconos y las pantallas de inicio de PAUSA en public/.
 * Uso: npm run icons   (usa sharp, incluido como dependencia de Next.js)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const iconsDir = path.join(root, "public", "icons");
const splashDir = path.join(root, "public", "splash");

const CREAM = "#FAF9F6";
const gradient = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#36ab9f"/>
      <stop offset="1" stop-color="#1f857c"/>
    </linearGradient>
  </defs>`;
const bars = (fill = CREAM) => `
  <rect x="21" y="19" width="8" height="26" rx="4" fill="${fill}"/>
  <rect x="35" y="19" width="8" height="26" rx="4" fill="${fill}" opacity="0.82"/>`;

/** Icono con esquinas redondeadas (favicon y «any»). */
const roundedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${gradient}
  <rect width="64" height="64" rx="16" fill="url(#g)"/>${bars()}
</svg>`;

/** Icono a sangre: iOS y Android aplican su propia máscara. */
const fullBleedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${gradient}
  <rect width="64" height="64" fill="url(#g)"/>${bars()}
</svg>`;

/** Insignia monocroma para la barra de estado de Android. */
const badgeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="17" y="12" width="11" height="40" rx="5.5" fill="#fff"/>
  <rect x="36" y="12" width="11" height="40" rx="5.5" fill="#fff"/>
</svg>`;

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: Math.max(72, Math.ceil((size / 64) * 72)) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** ICO con una imagen PNG incrustada (admitido por todos los navegadores actuales). */
function ico(pngBuffer, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(size >= 256 ? 0 : size, 6);
  header.writeUInt8(size >= 256 ? 0 : size, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(pngBuffer.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, pngBuffer]);
}

async function splash(width, height) {
  const mark = Math.round(width * 0.24);
  const markPng = await png(roundedSvg.replace('rx="16"', 'rx="20"'), mark);
  const glow = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <radialGradient id="r" cx="50%" cy="46%" r="60%">
        <stop offset="0" stop-color="#e6efe4"/>
        <stop offset="1" stop-color="${CREAM}"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#r)"/>
  </svg>`;
  return sharp(Buffer.from(glow))
    .composite([{ input: markPng, left: Math.round((width - mark) / 2), top: Math.round(height * 0.46 - mark / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  await mkdir(iconsDir, { recursive: true });
  await mkdir(splashDir, { recursive: true });

  await writeFile(path.join(iconsDir, "icon.svg"), roundedSvg.trim() + "\n");
  await writeFile(path.join(iconsDir, "icon-192.png"), await png(roundedSvg, 192));
  await writeFile(path.join(iconsDir, "icon-512.png"), await png(roundedSvg, 512));
  await writeFile(path.join(iconsDir, "maskable-512.png"), await png(fullBleedSvg, 512));
  await writeFile(path.join(iconsDir, "apple-touch-icon.png"), await png(fullBleedSvg, 180));
  await writeFile(path.join(iconsDir, "badge-96.png"), await png(badgeSvg, 96));
  await writeFile(path.join(root, "public", "favicon.ico"), ico(await png(roundedSvg, 48), 48));

  const devices = JSON.parse(await readFile(path.join(root, "src", "lib", "pwa", "apple-devices.json"), "utf8"));
  const seen = new Set();
  for (const d of devices) {
    const w = d.width * d.ratio;
    const h = d.height * d.ratio;
    const name = `apple-splash-${w}x${h}.png`;
    if (seen.has(name)) continue;
    seen.add(name);
    await writeFile(path.join(splashDir, name), await splash(w, h));
  }
  console.log(`Iconos y ${seen.size} pantallas de inicio generados.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
