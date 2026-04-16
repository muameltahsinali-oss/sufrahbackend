"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { useToastStore } from "../ui/toastStore";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { useLocaleStore } from "../../store/localeStore";
import { useI18n } from "../../lib/i18n/useI18n";

function normalizePhone(s) {
  return String(s ?? "").trim();
}

function normalizeWaNumber(s) {
  return normalizePhone(s).replace(/[^\d]/g, "");
}

function buildWhatsAppMessage({
  name,
  phone,
  address,
  items,
  totalFormatted,
  customerNote,
  fulfillmentType,
  requestedTime,
}) {
  const lines = items.map((l) => `- ${l.item.name} x ${l.quantity}`).join("\n");
  const typeLine = fulfillmentType === "pickup" ? "Pickup" : "Delivery";
  const extra = [
    customerNote?.trim() ? `Note: ${customerNote.trim()}` : null,
    requestedTime?.trim() ? `Preferred time: ${requestedTime.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `New Order
Name: ${name}
Phone: ${phone}
Type: ${typeLine}
Address: ${address}
${extra ? `${extra}\n` : ""}
Items:
${lines}

Total: ${totalFormatted}`;
}

export function useOrderRuntime({ menu, categories }) {
  const pushToast = useToastStore((s) => s.push);
  const { t } = useI18n();
  const uiLocale = useLocaleStore((s) => s.locale);

  const mode = String(menu?.mode || "online");
  const orderingEnabled = mode === "online" || mode === "both";

  const currency = useMemo(() => normalizeMenuSettings(menu?.settings).currency || "IQD", [menu?.settings]);

  const formatMoney = useCallback(
    (value) => formatMenuCurrency(value, currency, uiLocale === "ar" ? "ar" : "en"),
    [currency, uiLocale],
  );

  const itemsFlat = useMemo(() => {
    const map = new Map();
    for (const c of categories ?? []) {
      for (const it of c.items ?? []) {
        map.set(String(it.id), {
          ...it,
          id: String(it.id),
          categoryId: String(c.id),
          categoryName: c.name,
        });
      }
    }
    return map;
  }, [categories]);

  const [cart, setCart] = useState(() => new Map());
  const [checkoutOpen, setCheckoutOpenState] = useState(false);

  const setCheckoutOpen = useCallback((open) => {
    if (open) setError("");
    setCheckoutOpenState(open);
  }, []);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState("delivery");
  const [requestedTime, setRequestedTime] = useState("");

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [waLink, setWaLink] = useState("");
  const [submittedAt] = useState(() => Date.now());
  const requestRef = useRef(null);

  const cartLines = useMemo(() => {
    const lines = [];
    for (const [id, qty] of cart.entries()) {
      const item = itemsFlat.get(id);
      if (!item) continue;
      lines.push({ item, quantity: qty, lineTotal: Number(item.price) * qty });
    }
    lines.sort((a, b) => a.item.name.localeCompare(b.item.name));
    return lines;
  }, [cart, itemsFlat]);

  const cartCount = useMemo(() => {
    let total = 0;
    for (const qty of cart.values()) total += qty;
    return total;
  }, [cart]);

  const cartTotal = useMemo(() => cartLines.reduce((sum, l) => sum + l.lineTotal, 0), [cartLines]);

  function addToCart(itemId) {
    setError("");
    setSuccess(false);
    setCart((prev) => {
      const next = new Map(prev);
      next.set(itemId, (next.get(itemId) ?? 0) + 1);
      return next;
    });
  }

  function setQty(itemId, qty) {
    setCart((prev) => {
      const next = new Map(prev);
      if (qty <= 0) next.delete(itemId);
      else next.set(itemId, qty);
      return next;
    });
  }

  function clearCart() {
    setCart(new Map());
  }

  const addressOk = fulfillmentType === "pickup" || address.trim().length > 0;

  const canPlace =
    orderingEnabled &&
    !!menu?.id &&
    cartLines.length > 0 &&
    customerName.trim().length > 0 &&
    normalizePhone(phone).length > 0 &&
    addressOk &&
    !placing;

  const checkoutHint = useMemo(() => {
    if (!orderingEnabled) return t("checkout.hint.noOrder");
    if (!menu?.id) return "";
    if (cartLines.length === 0) return t("checkout.hint.cart");
    if (!customerName.trim()) return t("checkout.hint.name");
    if (!normalizePhone(phone).length) return t("checkout.hint.phone");
    if (!addressOk) {
      return fulfillmentType === "delivery" ? t("checkout.hint.address") : "";
    }
    return "";
  }, [
    orderingEnabled,
    menu?.id,
    cartLines.length,
    customerName,
    phone,
    addressOk,
    fulfillmentType,
    t,
  ]);

  async function placeOrder() {
    setError("");
    setSuccess(false);
    setWaLink("");
    if (!canPlace) return;

    requestRef.current?.abort?.();
    requestRef.current = new AbortController();
    setPlacing(true);
    try {
      const note = customerNote.trim();
      const time = requestedTime.trim();
      const payload = {
        menu_id: menu.id,
        customer_name: customerName.trim(),
        phone: normalizePhone(phone),
        address: fulfillmentType === "pickup" ? (address.trim() || "Pickup") : address.trim(),
        items: cartLines.map((l) => ({ item_id: Number(l.item.id), quantity: l.quantity })),
        ...(note ? { customer_note: note } : {}),
        fulfillment_type: fulfillmentType,
        ...(time ? { requested_time: time } : {}),
        website: "",
        submitted_at: submittedAt,
      };

      await menuApi.placePublicOrder(payload, { signal: requestRef.current.signal });

      const totalFormatted = formatMoney(cartTotal);

      const waPhone = normalizeWaNumber(menu?.whatsapp || menu?.phone);
      if (waPhone) {
        const msg = buildWhatsAppMessage({
          name: payload.customer_name,
          phone: payload.phone,
          address: payload.address,
          items: cartLines,
          totalFormatted,
          customerNote: customerNote.trim(),
          fulfillmentType,
          requestedTime: requestedTime.trim(),
        });
        setWaLink(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`);
      }

      clearCart();
      setSuccess(true);
      pushToast({
        title: t("toast.orderPlaced.title"),
        message: t("toast.orderPlaced.msg"),
        variant: "success",
      });
      setCheckoutOpen(false);
      setCustomerName("");
      setPhone("");
      setAddress("");
      setCustomerNote("");
      setFulfillmentType("delivery");
      setRequestedTime("");
    } catch (e) {
      if (e?.name !== "AbortError") {
        setError(e?.message || "Failed to place order.");
      }
    } finally {
      requestRef.current = null;
      setPlacing(false);
    }
  }

  return {
    orderingEnabled,
    checkoutOpen,
    setCheckoutOpen,
    cartLines,
    cartCount,
    cartTotal,
    currency,
    formatMoney,
    addToCart,
    setQty,
    clearCart,
    customerName,
    setCustomerName,
    phone,
    setPhone,
    address,
    setAddress,
    customerNote,
    setCustomerNote,
    fulfillmentType,
    setFulfillmentType,
    requestedTime,
    setRequestedTime,
    placing,
    error,
    success,
    waLink,
    canPlace,
    checkoutHint,
    placeOrder,
  };
}
