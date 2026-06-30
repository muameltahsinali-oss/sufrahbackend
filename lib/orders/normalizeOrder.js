const LEGACY_STATUS_MAP = {
  pending: "submitted",
  new: "submitted",
  received: "submitted",
  queued: "submitted",
  sent: "submitted",
  accepted: "paid",
  approved: "paid",
  confirmed: "paid",
  in_progress: "preparing",
  cooking: "preparing",
  awaiting_pickup: "ready",
  done: "completed",
  delivered: "completed",
  closed: "completed",
  canceled: "cancelled",
  rejected: "cancelled",
  failed: "cancelled",
};

export function normalizeOrderStatus(raw) {
  const key = String(raw || "submitted").toLowerCase().trim();
  return LEGACY_STATUS_MAP[key] || key;
}

function pickItems(raw) {
  if (Array.isArray(raw?.items) && raw.items.length) return raw.items;
  if (Array.isArray(raw?.line_items) && raw.line_items.length) return raw.line_items;
  if (Array.isArray(raw?.order_items) && raw.order_items.length) return raw.order_items;
  return Array.isArray(raw?.items) ? raw.items : [];
}

function normalizeItem(item, index) {
  if (!item || typeof item !== "object") return null;
  const quantity = Number(item.quantity ?? item.qty ?? 1) || 1;
  const lineTotal = item.line_total ?? item.lineTotal ?? item.total ?? item.price;
  return {
    ...item,
    id: item.id ?? item.item_id ?? `line-${index}`,
    name: String(item.item_display_name ?? item.name ?? item.item_name ?? item.title ?? ""),
    quantity,
    price: item.price,
    line_total: lineTotal,
    option_selections: Array.isArray(item.option_selections)
      ? item.option_selections
      : Array.isArray(item.options)
        ? item.options
        : [],
    preference_selections: Array.isArray(item.preference_selections)
      ? item.preference_selections
      : Array.isArray(item.preferences)
        ? item.preferences
        : [],
  };
}

export function normalizeOrder(raw) {
  if (!raw || typeof raw !== "object") return raw;
  const items = pickItems(raw)
    .map(normalizeItem)
    .filter(Boolean);

  return {
    ...raw,
    status: normalizeOrderStatus(raw.status),
    items,
    tracking_id: raw.tracking_id ?? raw.trackingId ?? null,
    fulfillment_type: String(raw.fulfillment_type || raw.fulfillmentType || "counter_pickup").toLowerCase(),
    customer_name: raw.customer_name ?? raw.customerName ?? raw.name ?? "",
    phone: raw.phone ?? raw.customer_phone ?? raw.guest_phone ?? raw.customer?.phone ?? "",
    address: raw.address ?? raw.delivery_address ?? "",
    total: raw.total ?? raw.grand_total ?? raw.amount,
    delivery_fee: raw.delivery_fee ?? raw.deliveryFee ?? 0,
    customer_note: raw.customer_note ?? raw.notes ?? raw.note ?? "",
    paid_at: raw.paid_at ?? null,
    ready_at: raw.ready_at ?? null,
    completed_at: raw.completed_at ?? null,
    pricing_snapshot: raw.pricing_snapshot ?? null,
  };
}

export function normalizeOrders(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeOrder);
}
