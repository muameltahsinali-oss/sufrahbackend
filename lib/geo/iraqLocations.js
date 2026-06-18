/**
 * Iraq governorates + neighborhoods catalog (flat structure — future DB seed).
 */

export const IRAQ_GOVERNORATES = [
  { id: "baghdad", nameAr: "بغداد", nameEn: "Baghdad", active: true, sortOrder: 1 },
  { id: "basra", nameAr: "البصرة", nameEn: "Basra", active: true, sortOrder: 2 },
  { id: "wasit", nameAr: "واسط", nameEn: "Wasit", active: true, sortOrder: 3 },
  { id: "diyala", nameAr: "ديالى", nameEn: "Diyala", active: true, sortOrder: 4 },
  { id: "ninawa", nameAr: "نينوى", nameEn: "Ninawa", active: true, sortOrder: 5 },
  { id: "erbil", nameAr: "أربيل", nameEn: "Erbil", active: true, sortOrder: 6 },
  { id: "najaf", nameAr: "النجف", nameEn: "Najaf", active: true, sortOrder: 7 },
  { id: "karbala", nameAr: "كربلاء", nameEn: "Karbala", active: true, sortOrder: 8 },
];

export const IRAQ_NEIGHBORHOODS = [
  { id: "baghdad-mansour", governorateId: "baghdad", nameAr: "المنصور", nameEn: "Al-Mansour", active: true, sortOrder: 10 },
  { id: "baghdad-karrada", governorateId: "baghdad", nameAr: "الكرادة", nameEn: "Karrada", active: true, sortOrder: 11 },
  { id: "baghdad-jadriya", governorateId: "baghdad", nameAr: "الجادرية", nameEn: "Al-Jadriya", active: true, sortOrder: 12 },
  { id: "baghdad-zayona", governorateId: "baghdad", nameAr: "زيونة", nameEn: "Zayona", active: true, sortOrder: 13 },
  { id: "baghdad-yarmouk", governorateId: "baghdad", nameAr: "اليرموك", nameEn: "Al-Yarmouk", active: true, sortOrder: 14 },
  { id: "baghdad-adhamiya", governorateId: "baghdad", nameAr: "الأعظمية", nameEn: "Adhamiya", active: true, sortOrder: 15 },
  { id: "baghdad-kadhimiya", governorateId: "baghdad", nameAr: "الكاظمية", nameEn: "Kadhimiya", active: true, sortOrder: 16 },
  { id: "baghdad-sadr-city", governorateId: "baghdad", nameAr: "مدينة الصدر", nameEn: "Sadr City", active: true, sortOrder: 17 },
  { id: "baghdad-dora", governorateId: "baghdad", nameAr: "الدورة", nameEn: "Dora", active: true, sortOrder: 18 },
  { id: "baghdad-bayaa", governorateId: "baghdad", nameAr: "البياع", nameEn: "Al-Bayaa", active: true, sortOrder: 19 },
  { id: "baghdad-shaab", governorateId: "baghdad", nameAr: "الشعب", nameEn: "Al-Shaab", active: true, sortOrder: 20 },
  { id: "baghdad-hurriya", governorateId: "baghdad", nameAr: "الحرية", nameEn: "Al-Hurriya", active: true, sortOrder: 21 },
  { id: "baghdad-kamaliya", governorateId: "baghdad", nameAr: "الكمالية", nameEn: "Al-Kamaliya", active: true, sortOrder: 22 },
  { id: "baghdad-baladiyat", governorateId: "baghdad", nameAr: "البلديات", nameEn: "Al-Baladiyat", active: true, sortOrder: 23 },
  { id: "baghdad-mustansiriya", governorateId: "baghdad", nameAr: "المستنصرية", nameEn: "Al-Mustansiriya", active: true, sortOrder: 24 },
  { id: "baghdad-bab-al-sharqi", governorateId: "baghdad", nameAr: "باب الشرqi", nameEn: "Bab Al-Sharqi", active: true, sortOrder: 25 },
  { id: "baghdad-karrada-dakhil", governorateId: "baghdad", nameAr: "الكرادة الداخلية", nameEn: "Inner Karrada", active: true, sortOrder: 26 },
  { id: "baghdad-karrada-kharij", governorateId: "baghdad", nameAr: "الكرادة الخارجية", nameEn: "Outer Karrada", active: true, sortOrder: 27 },
  { id: "baghdad-green-zone", governorateId: "baghdad", nameAr: "المنطقة الخضراء", nameEn: "Green Zone", active: true, sortOrder: 28 },
  { id: "baghdad-ghadeer", governorateId: "baghdad", nameAr: "الغدير", nameEn: "Al-Ghadeer", active: true, sortOrder: 29 },
  { id: "basra-jubaila", governorateId: "basra", nameAr: "الجبيلة", nameEn: "Al-Jubaila", active: true, sortOrder: 10 },
  { id: "basra-tanuma", governorateId: "basra", nameAr: "التنومة", nameEn: "Al-Tanuma", active: true, sortOrder: 11 },
  { id: "basra-zubair", governorateId: "basra", nameAr: "الزبير", nameEn: "Al-Zubair", active: true, sortOrder: 12 },
  { id: "basra-ashar", governorateId: "basra", nameAr: "العشار", nameEn: "Al-Ashar", active: true, sortOrder: 13 },
  { id: "basra-maaqil", governorateId: "basra", nameAr: "المعقل", nameEn: "Al-Maaqil", active: true, sortOrder: 14 },
  { id: "basra-abu-al-khaseeb", governorateId: "basra", nameAr: "أبو الخصيب", nameEn: "Abu Al-Khaseeb", active: true, sortOrder: 15 },
  { id: "wasit-kut", governorateId: "wasit", nameAr: "الكوت", nameEn: "Kut", active: true, sortOrder: 10 },
  { id: "wasit-hay", governorateId: "wasit", nameAr: "الحي", nameEn: "Al-Hay", active: true, sortOrder: 11 },
  { id: "wasit-numaniya", governorateId: "wasit", nameAr: "النعمانية", nameEn: "Al-Nu'maniya", active: true, sortOrder: 12 },
  { id: "wasit-badra", governorateId: "wasit", nameAr: "بدرة", nameEn: "Badra", active: true, sortOrder: 13 },
  { id: "diyala-baquba", governorateId: "diyala", nameAr: "بعقوبة", nameEn: "Baquba", active: true, sortOrder: 10 },
  { id: "diyala-khalis", governorateId: "diyala", nameAr: "الخالص", nameEn: "Al-Khalis", active: true, sortOrder: 11 },
  { id: "diyala-muqdadiya", governorateId: "diyala", nameAr: "المقدادية", nameEn: "Muqdadiya", active: true, sortOrder: 12 },
  { id: "diyala-khanaqin", governorateId: "diyala", nameAr: "خانqin", nameEn: "Khanaqin", active: true, sortOrder: 13 },
  { id: "ninawa-mosul-center", governorateId: "ninawa", nameAr: "موصل - المركز", nameEn: "Mosul Center", active: true, sortOrder: 10 },
  { id: "ninawa-tal-afar", governorateId: "ninawa", nameAr: "تلعfar", nameEn: "Tal Afar", active: true, sortOrder: 11 },
  { id: "erbil-center", governorateId: "erbil", nameAr: "أربيل - المركز", nameEn: "Erbil Center", active: true, sortOrder: 10 },
  { id: "erbil-ankawa", governorateId: "erbil", nameAr: "عنkawa", nameEn: "Ankawa", active: true, sortOrder: 11 },
  { id: "najaf-center", governorateId: "najaf", nameAr: "النجف - المركز", nameEn: "Najaf Center", active: true, sortOrder: 10 },
  { id: "karbala-center", governorateId: "karbala", nameAr: "كربلاء - المركز", nameEn: "Karbala Center", active: true, sortOrder: 10 },
];

const governorateById = new Map(IRAQ_GOVERNORATES.map((g) => [g.id, g]));
const neighborhoodById = new Map(IRAQ_NEIGHBORHOODS.map((n) => [n.id, n]));

export function getGovernorates({ activeOnly = true } = {}) {
  let list = [...IRAQ_GOVERNORATES];
  if (activeOnly) list = list.filter((g) => g.active !== false);
  return list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function getNeighborhoods({ governorateId = null, governorateIds = null, activeOnly = true } = {}) {
  let list = [...IRAQ_NEIGHBORHOODS];
  if (activeOnly) list = list.filter((n) => n.active !== false);
  if (governorateId) list = list.filter((n) => n.governorateId === governorateId);
  if (Array.isArray(governorateIds) && governorateIds.length) {
    const set = new Set(governorateIds.map(String));
    list = list.filter((n) => set.has(n.governorateId));
  }
  return list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function resolveNeighborhood(id) {
  const neighborhood = neighborhoodById.get(String(id ?? ""));
  if (!neighborhood) return null;
  const governorate = governorateById.get(neighborhood.governorateId) ?? null;
  return { neighborhood, governorate };
}

export function resolveGovernorate(id) {
  return governorateById.get(String(id ?? "")) ?? null;
}

export function searchNeighborhoods(query, { governorateIds = null, activeOnly = true } = {}) {
  const q = String(query ?? "").trim().toLowerCase();
  let list = getNeighborhoods({ governorateIds, activeOnly });
  if (!q) return list;
  return list.filter((n) => {
    const ar = String(n.nameAr ?? "").toLowerCase();
    const en = String(n.nameEn ?? "").toLowerCase();
    return ar.includes(q) || en.includes(q);
  });
}

export function neighborhoodLabel(neighborhood, locale = "ar") {
  if (!neighborhood) return "";
  return locale === "en" ? neighborhood.nameEn || neighborhood.nameAr : neighborhood.nameAr || neighborhood.nameEn;
}

export function governorateLabel(governorate, locale = "ar") {
  if (!governorate) return "";
  return locale === "en" ? governorate.nameEn || governorate.nameAr : governorate.nameAr || governorate.nameEn;
}
