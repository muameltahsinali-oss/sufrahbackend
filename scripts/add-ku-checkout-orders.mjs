/**
 * One-off: add ku (Sorani) to checkout / order / orders keys missing ku in dictionaries.js
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dictPath = path.resolve(__dirname, "../lib/i18n/dictionaries.js");
const PREFIXES = ["checkout.", "order.status.", "order.toast.", "orders."];

/** Rough ar → ku mapping for common restaurant/order terms */
const KU_OVERRIDES = {
  "إتمام الطلب": "تەواوکردنی داواکاری",
  "الاسم": "ناو",
  "الهاتف": "تەلەفۆن",
  "توصيل": "گەیاندن",
  "داخل المطعم": "لە ناو چێشتخانە",
  "العنوان": "ناونیشان",
  "رقم الطاولة": "ژمارەی مێز",
  "سلتك": "سەبەتەکەت",
  "سلتك فارغة.": "سەبەتەکەت بەتاڵە.",
  "الإجمالي": "کۆی گشتی",
  "تأكيد الطلب": "داواکاری پشتڕاست بکە",
  "جارٍ الإرسال…": "لە ناردندایە…",
  "الطلبات": "داواکاریەکان",
  "جديد": "نوێ",
  "بانتظار الدفع": "چاوەڕوانی پارەدان",
  "تم الدفع": "پارەدان کرا",
  "مكتمل": "تەواو",
  "قيد التحضير": "لە ئامادەکردندایە",
  "ملغى": "هەڵوەشاوە",
  "جاهز": "ئامادەیە",
  "في الطريق": "لە ڕێگادایە",
  "قبول": "قبوڵکردن",
  "إلغاء": "هەڵوەشاندنەوە",
  "زبون": "میوان",
  "طلب جديد": "داواکاری نوێ",
};

function toKu(ar) {
  if (!ar || typeof ar !== "string") return ar;
  let out = ar;
  for (const [from, to] of Object.entries(KU_OVERRIDES)) {
    out = out.split(from).join(to);
  }
  return out;
}

function addKuToEntry(block) {
  if (/\bku\s*:/.test(block)) return block;
  const arMatch = block.match(/\bar\s*:\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|`((?:\\.|[^`\\])*)`)/);
  if (!arMatch) return block;
  const arVal = arMatch[1] ?? arMatch[2] ?? arMatch[3] ?? "";
  const kuVal = toKu(arVal).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  if (block.trim().endsWith("},")) {
    return block.replace(/\},\s*$/, `, ku: "${kuVal}" },`);
  }
  if (block.trim().endsWith("}")) {
    return block.replace(/\}\s*$/, `, ku: "${kuVal}" }`);
  }
  return block;
}

let src = fs.readFileSync(dictPath, "utf8");
const keyRe = /"((?:checkout|order\.status|order\.toast|orders)\.[^"]+)"\s*:\s*/g;
let match;
const replacements = [];

while ((match = keyRe.exec(src)) !== null) {
  const key = match[1];
  if (!PREFIXES.some((p) => key.startsWith(p))) continue;
  const start = match.index;
  const valueStart = match.index + match[0].length;
  if (src[valueStart] === "{") {
    let depth = 0;
    let i = valueStart;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          const block = src.slice(start, i + 1);
          if (!/\bku\s*:/.test(block)) {
            replacements.push({ start, end: i + 1, key, newBlock: addKuToEntry(block) });
          }
          break;
        }
      }
    }
  }
}

// Apply from end to preserve indices
for (const r of replacements.reverse()) {
  src = src.slice(0, r.start) + r.newBlock + src.slice(r.end);
}

fs.writeFileSync(dictPath, src);
console.log(`Added ku to ${replacements.length} dictionary entries.`);
