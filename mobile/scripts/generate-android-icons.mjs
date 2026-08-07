/**
 * Generate Android launcher + splash assets from Tawlah favicon.
 * Usage: node mobile/scripts/generate-android-icons.mjs
 */
import sharp from "sharp";
import { mkdir, copyFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const resRoot = path.join(root, "mobile", "android", "app", "src", "main", "res");

const candidates = [
  path.join(root, "Tawlah Logos", "favicon.webp"),
  path.join(root, "public", "favicon.webp"),
];

async function resolveSource() {
  for (const p of candidates) {
    try {
      await access(p);
      return p;
    } catch {
      /* next */
    }
  }
  throw new Error("No favicon source found");
}

const mipmapSizes = {
  "mipmap-mdpi": 48,
  "mipmap-hdpi": 72,
  "mipmap-xhdpi": 96,
  "mipmap-xxhdpi": 144,
  "mipmap-xxxhdpi": 192,
};

const foregroundSizes = {
  "mipmap-mdpi": 108,
  "mipmap-hdpi": 162,
  "mipmap-xhdpi": 216,
  "mipmap-xxhdpi": 324,
  "mipmap-xxxhdpi": 432,
};

const splashPorts = {
  "drawable-port-mdpi": 320,
  "drawable-port-hdpi": 480,
  "drawable-port-xhdpi": 720,
  "drawable-port-xxhdpi": 1080,
  "drawable-port-xxxhdpi": 1440,
};

const splashLands = {
  "drawable-land-mdpi": 480,
  "drawable-land-hdpi": 800,
  "drawable-land-xhdpi": 1280,
  "drawable-land-xxhdpi": 1600,
  "drawable-land-xxxhdpi": 1920,
};

async function writePng(buf, outPath) {
  await mkdir(path.dirname(outPath), { recursive: true });
  await sharp(buf).png().toFile(outPath);
}

async function makeIcon(source, size) {
  const padded = Math.round(size * 0.78);
  const logo = await sharp(source)
    .resize(padded, padded, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 11, g: 11, b: 12, alpha: 1 },
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function makeForeground(source, size) {
  // Adaptive icon safe zone ~66% of 108dp canvas
  const logoSize = Math.round(size * 0.55);
  const logo = await sharp(source)
    .resize(logoSize, logoSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function makeSplash(source, width, height) {
  const logoSize = Math.round(Math.min(width, height) * 0.28);
  const logo = await sharp(source)
    .resize(logoSize, logoSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 11, g: 11, b: 12, alpha: 1 },
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
}

const source = await resolveSource();
console.log("Icon source:", source);

for (const [dir, size] of Object.entries(mipmapSizes)) {
  const buf = await makeIcon(source, size);
  const folder = path.join(resRoot, dir);
  await writePng(buf, path.join(folder, "ic_launcher.png"));
  await writePng(buf, path.join(folder, "ic_launcher_round.png"));
  const fg = await makeForeground(source, foregroundSizes[dir]);
  await writePng(fg, path.join(folder, "ic_launcher_foreground.png"));
  console.log("wrote", dir);
}

// Adaptive background color
const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0B0B0C</color>
</resources>
`;
await mkdir(path.join(resRoot, "values"), { recursive: true });
await import("node:fs/promises").then((fs) =>
  fs.writeFile(path.join(resRoot, "values", "ic_launcher_background.xml"), bgXml, "utf8"),
);

// Default splash drawable
const splashDefault = await makeSplash(source, 480, 800);
await writePng(splashDefault, path.join(resRoot, "drawable", "splash.png"));

for (const [dir, w] of Object.entries(splashPorts)) {
  const h = Math.round(w * 1.78);
  const buf = await makeSplash(source, w, h);
  await writePng(buf, path.join(resRoot, dir, "splash.png"));
  console.log("wrote", dir);
}

for (const [dir, w] of Object.entries(splashLands)) {
  const h = Math.round(w * 0.56);
  const buf = await makeSplash(source, w, Math.max(h, 320));
  await writePng(buf, path.join(resRoot, dir, "splash.png"));
  console.log("wrote", dir);
}

console.log("Android icons + splash generated.");
