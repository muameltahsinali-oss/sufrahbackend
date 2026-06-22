export function isDeliveryFulfillment(fulfillmentType) {
  return String(fulfillmentType || "").toLowerCase() === "delivery";
}

export function fulfillmentLabel(fulfillmentType, t) {
  const type = String(fulfillmentType || "").toLowerCase();
  if (type === "delivery") return t("checkout.delivery");
  if (type === "table_delivery") return t("checkout.table");
  if (type === "dine_in") return t("checkout.dineIn") || t("checkout.table");
  if (type === "takeaway") return t("checkout.pickup");
  return t("checkout.pickup");
}

export function formatOrderTimestamp(value, locale) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString(
      locale === "ar" ? "ar-IQ" : locale === "ku" ? "ckb-IQ" : "en-US",
      {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return String(value);
  }
}

export function formatElapsed(value, locale, t) {
  if (!value) return "";
  const ts = new Date(value).getTime();
  if (!Number.isFinite(ts)) return "";
  const diffMs = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return t("orders.elapsed.justNow");
  if (mins < 60) return t("orders.elapsed.minutes", { count: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t("orders.elapsed.hours", { count: hours });
  const days = Math.floor(hours / 24);
  return t("orders.elapsed.days", { count: days });
}

function formatOptionSelections(selections) {
  return (Array.isArray(selections) ? selections : [])
    .map((opt) => {
      const group = opt.group_name ? `${opt.group_name}: ` : "";
      return `${group}${opt.name ?? ""}`.trim();
    })
    .filter(Boolean);
}

function formatPreferenceSelections(selections) {
  return (Array.isArray(selections) ? selections : [])
    .map((pref) => {
      if (pref.text) return `${pref.group_name}: ${pref.text}`;
      const values = Array.isArray(pref.values)
        ? pref.values.map((v) => v.name || v.value).filter(Boolean).join(", ")
        : "";
      return values ? `${pref.group_name}: ${values}` : "";
    })
    .filter(Boolean);
}

export function formatItemLine(item) {
  const name = String(item?.item_display_name ?? item?.name ?? "");
  const qty = Number(item?.quantity ?? 1) || 1;
  const extras = [...formatOptionSelections(item?.option_selections), ...formatPreferenceSelections(item?.preference_selections)];
  const suffix = extras.length ? ` (${extras.join(" · ")})` : "";
  return `${name} × ${qty}${suffix}`;
}

export function buildDeliveryAddress(order) {
  if (!order || typeof order !== "object") return "";
  const parts = [
    order.delivery_neighborhood_name,
    order.delivery_governorate_name,
    order.address_detail,
    order.address,
  ]
    .map((p) => String(p || "").trim())
    .filter(Boolean);
  return parts.join(" · ");
}

export function hasKitchenAlert(order) {
  if (!order) return false;
  const note = String(order.customer_note || order.notes || "").trim();
  const time = String(order.requested_time || "").trim();
  return Boolean(note || time);
}

export function summarizeItems(items, maxLines = 3) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return { lines: [], extra: 0 };
  const visible = list.slice(0, maxLines);
  const extra = Math.max(0, list.length - maxLines);
  return {
    lines: visible.map((it) => ({
      id: it.id,
      text: formatItemLine(it),
      hasExtras: formatOptionSelections(it?.option_selections).length > 0 || formatPreferenceSelections(it?.preference_selections).length > 0,
    })),
    extra,
  };
}

export function orderMatchesSearch(order, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  const id = String(order?.id ?? "");
  const name = String(order?.customer_name ?? "").toLowerCase();
  const phone = String(order?.phone ?? "").replace(/\s+/g, "");
  const phoneQ = q.replace(/\s+/g, "");
  const tracking = String(order?.tracking_id ?? "").toLowerCase();
  const hashId = q.startsWith("#") ? q.slice(1) : q;
  return (
    name.includes(q) ||
    phone.includes(phoneQ) ||
    id.includes(hashId) ||
    tracking.includes(q)
  );
}
