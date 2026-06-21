import { buildDeliveryAddress, formatItemLine, fulfillmentLabel, formatOrderTimestamp, isDeliveryFulfillment } from "./formatOrderMeta";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildItemsHtml(order, { showPrices = true, formatPrice }) {
  const items = Array.isArray(order?.items) ? order.items : [];
  if (!items.length) return `<p>${escapeHtml("—")}</p>`;
  return items
    .map((item) => {
      const line = formatItemLine(item);
      const price =
        showPrices && formatPrice
          ? `<div style="font-weight:600;margin-top:4px">${escapeHtml(formatPrice(item.line_total))}</div>`
          : "";
      return `<div style="margin-bottom:12px;padding-bottom:12px;border-bottom:1px dashed #ddd">
        <div style="font-size:${showPrices ? "16px" : "20px"};font-weight:700">${escapeHtml(line)}</div>
        ${price}
      </div>`;
    })
    .join("");
}

export function printOrderDocument({
  order,
  mode = "receipt",
  t,
  locale,
  formatPrice,
  menuPhone,
  menuWhatsapp,
}) {
  if (!order || typeof window === "undefined") return;
  const isKitchen = mode === "kitchen";
  const title = isKitchen
    ? t("orders.print.kitchenTitle", { id: order.id })
    : t("orders.drawer.title", { id: order.id });
  const fulfillment = fulfillmentLabel(order.fulfillment_type, t);
  const address = buildDeliveryAddress(order) || order.address || "—";
  const note = String(order.customer_note || order.notes || "").trim();
  const requestedTime = String(order.requested_time || "").trim();

  const w = window.open("", "_blank", "width=720,height=900");
  if (!w) return;

  const body = `
    <h1>${escapeHtml(title)}</h1>
    <p><strong>${escapeHtml(t("orders.drawer.customer"))}:</strong> ${escapeHtml(order.customer_name || "—")}</p>
    <p><strong>${escapeHtml(t("common.phone"))}:</strong> ${escapeHtml(order.phone || "—")}</p>
    <p><strong>${escapeHtml(t("common.fulfillment"))}:</strong> ${escapeHtml(fulfillment)}</p>
    ${isDeliveryFulfillment(order.fulfillment_type) ? `<p><strong>${escapeHtml(t("common.address"))}:</strong> ${escapeHtml(address)}</p>` : ""}
    ${note ? `<p style="background:#fff7ed;padding:8px;border-radius:8px"><strong>${escapeHtml(t("common.note"))}:</strong> ${escapeHtml(note)}</p>` : ""}
    ${requestedTime ? `<p><strong>${escapeHtml(t("common.preferredTime"))}:</strong> ${escapeHtml(requestedTime)}</p>` : ""}
    <hr />
    ${buildItemsHtml(order, { showPrices: !isKitchen, formatPrice })}
    ${
      !isKitchen
        ? `<p style="font-size:18px;font-weight:700;margin-top:16px">${escapeHtml(t("common.total"))}: ${escapeHtml(formatPrice(order.total))}</p>`
        : ""
    }
    ${menuPhone || menuWhatsapp ? `<p style="margin-top:24px;font-size:12px;color:#666">${escapeHtml(menuPhone || menuWhatsapp)}</p>` : ""}
  `;

  w.document.write(`<!DOCTYPE html><html dir="${locale === "ar" ? "rtl" : "ltr"}"><head><title>${escapeHtml(title)}</title>
    <style>
      body{font-family:system-ui,sans-serif;padding:24px;color:#111;max-width:640px;margin:0 auto}
      h1{font-size:${isKitchen ? "22px" : "18px"};margin:0 0 12px}
      p{margin:4px 0;font-size:14px;line-height:1.5}
    </style></head><body>${body}</body></html>`);
  w.document.close();
  w.focus();
  w.print();
  w.close();
}
