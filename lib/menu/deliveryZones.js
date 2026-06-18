import {
  getNeighborhoods,
  resolveGovernorate,
  resolveNeighborhood,
} from "../geo/iraqLocations.js";

const MENU_PRICE_STEP = 250;
const VALID_FEE_TYPES = new Set(["fixed", "distance", "conditional"]);

function roundFee(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n / MENU_PRICE_STEP) * MENU_PRICE_STEP;
}

function nullableAmount(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? roundFee(n) : null;
}

function normalizeZonePricing(raw = {}) {
  const feeType = VALID_FEE_TYPES.has(raw?.feeType) ? raw.feeType : "fixed";
  return {
    feeType,
    baseFee: roundFee(raw?.baseFee ?? 0),
    minOrder: nullableAmount(raw?.minOrder),
    freeDeliveryThreshold: nullableAmount(raw?.freeDeliveryThreshold),
    estimatedMinutes:
      raw?.estimatedMinutes === null || raw?.estimatedMinutes === undefined || raw?.estimatedMinutes === ""
        ? null
        : Math.max(0, Math.round(Number(raw.estimatedMinutes) || 0)),
  };
}

function createZoneId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return `zone_${globalThis.crypto.randomUUID().slice(0, 8)}`;
  }
  return `zone_${Date.now().toString(36)}`;
}

export function normalizeDeliverySettings(raw = {}) {
  const enabled = raw?.enabled === true;
  const governorateIds = Array.isArray(raw?.governorateIds)
    ? [...new Set(raw.governorateIds.map(String).filter(Boolean))]
    : [];

  const defaultPricing = normalizeZonePricing(raw?.defaultPricing ?? {});

  const govSet = new Set(governorateIds);
  const zones = (Array.isArray(raw?.zones) ? raw.zones : [])
    .map((zone, index) => {
      const governorateId = String(zone?.governorateId ?? "").trim();
      const neighborhoodId = String(zone?.neighborhoodId ?? "").trim();
      if (!governorateId || !neighborhoodId || !govSet.has(governorateId)) return null;
      const resolved = resolveNeighborhood(neighborhoodId);
      if (!resolved || resolved.neighborhood.governorateId !== governorateId) return null;
      return {
        id: String(zone?.id ?? createZoneId()),
        governorateId,
        neighborhoodId,
        active: zone?.active !== false,
        pricing: normalizeZonePricing(zone?.pricing ?? {}),
        sortOrder: Number(zone?.sortOrder ?? index),
      };
    })
    .filter(Boolean);

  const deduped = [];
  const seen = new Set();
  for (const zone of zones) {
    const key = `${zone.governorateId}:${zone.neighborhoodId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(zone);
  }

  return {
    enabled,
    governorateIds: enabled ? governorateIds : [],
    defaultPricing,
    zones: enabled ? deduped : [],
  };
}

export function isDeliveryEnabled(settings) {
  const delivery = normalizeDeliverySettings(settings?.delivery ?? settings);
  return delivery.enabled && delivery.governorateIds.length > 0;
}

export function resolveCoverage(settings) {
  const delivery = normalizeDeliverySettings(settings?.delivery ?? settings);
  if (!delivery.enabled) {
    return { mode: "disabled", governorateIds: [], zoneCount: 0, deliverAll: false };
  }
  const deliverAll = delivery.zones.length === 0;
  return {
    mode: deliverAll ? "all" : "zones",
    governorateIds: delivery.governorateIds,
    zoneCount: delivery.zones.length,
    deliverAll,
  };
}

function findActiveZone(delivery, { governorateId, neighborhoodId }) {
  return delivery.zones.find(
    (zone) =>
      zone.active !== false &&
      zone.governorateId === governorateId &&
      zone.neighborhoodId === neighborhoodId,
  );
}

export function isNeighborhoodCovered(settings, { governorateId, neighborhoodId }) {
  const delivery = normalizeDeliverySettings(settings?.delivery ?? settings);
  if (!delivery.enabled) return { covered: false, zone: null, mode: "disabled" };

  const govId = String(governorateId ?? "");
  const nbId = String(neighborhoodId ?? "");
  if (!govId || !nbId) return { covered: false, zone: null, mode: delivery.zones.length ? "zones" : "all" };
  if (!delivery.governorateIds.includes(govId)) return { covered: false, zone: null, mode: "zones" };

  const resolved = resolveNeighborhood(nbId);
  if (!resolved || resolved.neighborhood.governorateId !== govId) {
    return { covered: false, zone: null, mode: delivery.zones.length ? "zones" : "all" };
  }

  if (delivery.zones.length === 0) {
    return { covered: true, zone: null, mode: "all" };
  }

  const zone = findActiveZone(delivery, { governorateId: govId, neighborhoodId: nbId });
  return { covered: Boolean(zone), zone: zone ?? null, mode: "zones" };
}

export function resolveDeliveryPricing(settings, { governorateId, neighborhoodId, subtotal = 0 }) {
  const delivery = normalizeDeliverySettings(settings?.delivery ?? settings);
  const sub = Math.max(0, Number(subtotal) || 0);
  const coverage = isNeighborhoodCovered(delivery, { governorateId, neighborhoodId });

  if (!coverage.covered) {
    return {
      deliveryFee: 0,
      pricing: null,
      minOrderMet: false,
      freeDeliveryApplied: false,
      error: "outside_delivery_zone",
    };
  }

  const pricing = coverage.zone?.pricing ?? delivery.defaultPricing ?? normalizeZonePricing({});
  const minOrder = pricing.minOrder;
  const minOrderMet = minOrder == null || sub >= minOrder;

  if (!minOrderMet) {
    return {
      deliveryFee: 0,
      pricing,
      minOrderMet: false,
      freeDeliveryApplied: false,
      error: "min_order_not_met",
    };
  }

  let deliveryFee = pricing.feeType === "fixed" ? pricing.baseFee : pricing.baseFee;
  let freeDeliveryApplied = false;
  if (pricing.freeDeliveryThreshold != null && sub >= pricing.freeDeliveryThreshold) {
    deliveryFee = 0;
    freeDeliveryApplied = true;
  }

  return {
    deliveryFee,
    pricing,
    minOrderMet: true,
    freeDeliveryApplied,
    error: null,
  };
}

export function buildDeliveryAddress({ neighborhoodName, governorateName, addressDetail }) {
  const detail = String(addressDetail ?? "").trim();
  const head = [neighborhoodName, governorateName].filter(Boolean).join("، ");
  return head && detail ? `${head} — ${detail}` : head || detail;
}

export function getDeliverySummary(settings) {
  const delivery = normalizeDeliverySettings(settings?.delivery ?? settings);
  if (!delivery.enabled) return null;

  const govCount = delivery.governorateIds.length;
  const zoneCount = delivery.zones.length;
  const fees = delivery.zones.map((z) => z.pricing?.baseFee ?? 0).filter((n) => n > 0);
  const minFee = fees.length ? Math.min(...fees) : delivery.defaultPricing?.baseFee ?? 0;
  const maxFee = fees.length ? Math.max(...fees) : delivery.defaultPricing?.baseFee ?? 0;

  let neighborhoodCount = 0;
  if (zoneCount === 0) {
    neighborhoodCount = getNeighborhoods({ governorateIds: delivery.governorateIds, activeOnly: true }).length;
  } else {
    neighborhoodCount = delivery.zones.filter((z) => z.active !== false).length;
  }

  return { govCount, zoneCount, neighborhoodCount, minFee, maxFee, deliverAll: zoneCount === 0 };
}

function buildFinding(severity, code, message, fixAction = null) {
  return { severity, code, message, fix_action: fixAction };
}

export function validateDeliveryConfiguration(settings, locale = "ar") {
  const isAr = locale !== "en";
  const delivery = normalizeDeliverySettings(settings?.delivery ?? settings);
  const findings = [];

  if (!delivery.enabled) {
    findings.push(
      buildFinding(
        "warning",
        "delivery_disabled",
        isAr ? "التوصيل للمنزل معطّل." : "Home delivery is disabled.",
        { type: "navigate_delivery_settings", href: "/tenant-dashboard/menu/settings#delivery" },
      ),
    );
    return { findings, summary: "disabled" };
  }

  if (!delivery.governorateIds.length) {
    findings.push(
      buildFinding(
        "error",
        "no_governorates",
        isAr ? "لم تُحدَّد محافظات للتوصيل." : "No delivery governorates selected.",
        { type: "navigate_delivery_settings", href: "/tenant-dashboard/menu/settings#delivery" },
      ),
    );
  }

  if (delivery.zones.length === 0 && delivery.governorateIds.length) {
    const names = delivery.governorateIds
      .map((id) => resolveGovernorate(id))
      .filter(Boolean)
      .map((g) => (isAr ? g.nameAr : g.nameEn))
      .join(isAr ? " و" : ", ");
    findings.push(
      buildFinding(
        "info",
        "deliver_all_mode",
        isAr
          ? `التوصيل متاح حالياً لجميع أحياء ${names || "المحافظات المختارة"}.`
          : `Delivery is available to all neighborhoods in ${names || "selected governorates"}.`,
        { type: "navigate_delivery_settings", href: "/tenant-dashboard/menu/settings#delivery" },
      ),
    );
  }

  for (const zone of delivery.zones) {
    if (zone.active === false) continue;
    const resolved = resolveNeighborhood(zone.neighborhoodId);
    const label = resolved ? (isAr ? resolved.neighborhood.nameAr : resolved.neighborhood.nameEn) : zone.neighborhoodId;
    if (zone.pricing?.feeType === "fixed" && zone.pricing.baseFee === 0 && delivery.zones.length > 0) {
      findings.push(
        buildFinding(
          "info",
          "zone_zero_fee",
          isAr ? `حي ${label}: توصيل مجاني (0 د.ع).` : `${label}: free delivery (0 IQD).`,
        ),
      );
    }
  }

  const summary = findings.some((f) => f.severity === "error")
    ? "issues_found"
    : findings.some((f) => f.severity === "warning")
      ? "warnings"
      : "ok";

  return { findings, summary, delivery };
}

export function createDeliveryZone({ governorateId, neighborhoodId, pricing = {} }) {
  return {
    id: createZoneId(),
    governorateId: String(governorateId),
    neighborhoodId: String(neighborhoodId),
    active: true,
    pricing: normalizeZonePricing(pricing),
  };
}

export { normalizeZonePricing, MENU_PRICE_STEP as DELIVERY_FEE_STEP };
