const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "../templates/registry.js"), "utf8");
const start = src.indexOf("/** Optional location chip");
const end = src.indexOf("];", src.indexOf("export const TEMPLATE_REGISTRY = [")) + 2;
const footerStart = src.indexOf("export const DEFAULT_TEMPLATE_ID");

let block = src.slice(start, end);
block = block.replace(/export const TEMPLATE_REGISTRY/g, "export const TEMPLATE_REGISTRY_META");
block = block.replace(/\n\s*component: [^\n]+,/g, "");

const header = `/**\n * Template registry metadata — safe for server/API imports (no React components).\n */\n\n`;

const footer = src.slice(footerStart);

fs.writeFileSync(path.join(__dirname, "../templates/registryMeta.js"), header + block + "\n\n" + footer);
console.log("ok");
