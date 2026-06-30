"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { menuApi } from "../../features/menu/menu.api";
import { useToastStore } from "../ui/toastStore";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { isOrderingEnabledForMenu } from "../../lib/menuOperatingStatus";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { useLocaleStore } from "../../store/localeStore";
import { useI18n } from "../../lib/i18n/useI18n";
import { useAnalyticsTracker } from "./useAnalyticsTracker";
import {
  resolveGuestFulfillmentOptions,
  normalizeApiFulfillmentType,
} from "../../lib/menu/fulfillmentOptions";
import { isDeliveryEnabled, buildDeliveryAddress, resolveCoverage } from "../../lib/menu/deliveryZones";
import { getGovernorates, getNeighborhoods, resolveNeighborhood, governorateLabel, neighborhoodLabel } from "../../lib/geo/iraqLocations";
import { computeOrderPricing, isPricingPlaceable } from "../../lib/menu/orderPricing";
import { resolveCheckoutTheme } from "./checkoutTheme";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { writeMallLastOrderPointer } from "../../lib/mall/mallLastOrder";
import {
  clearPersistedCheckout,
  readPersistedCheckout,
  writePersistedCheckout,
} from "../../lib/cart/cartStorage.js";
import { normalizePreferencesMap } from "../../lib/cart/cartLineKey.js";
import {
  preferenceKeyForGroup,
  resolveSelectedOptions,
  useCart,
} from "../../lib/cart/useCart.js";

function lastOrderStorageKey(menuId) {
  const safe = String(menuId ?? "unknown");
  return `safrah:lastOrder:${safe}`;
}

function readPersistedLastOrder(menuId) {
  if (typeof window === "undefined" || !menuId) return null;
  try {
    const raw = window.localStorage.getItem(lastOrderStorageKey(menuId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.id) return parsed;
  } catch {
    /* ignore corrupt entries */
  }
  return null;
}

function writePersistedLastOrder(menuId, payload) {
  if (typeof window === "undefined" || !menuId) return;
  try {
    if (!payload) {
      window.localStorage.removeItem(lastOrderStorageKey(menuId));
      return;
    }
    window.localStorage.setItem(lastOrderStorageKey(menuId), JSON.stringify(payload));
  } catch {
    /* localStorage may be disabled */
  }
}

function readInitialLastOrder(menuId) {
  if (typeof window === "undefined" || !menuId) {
    return { id: "", status: "", placedAt: 0 };
  }
  const persisted = readPersistedLastOrder(menuId);
  if (!persisted?.id) return { id: "", status: "", placedAt: 0 };
  return {
    id: String(persisted.id),
    status: String(persisted.lastStatus || persisted.status || "submitted").toLowerCase(),
    placedAt: Number(persisted.placedAt || 0),
  };
}

function extractOrderId(response) {
  if (!response || typeof response !== "object") return null;
  const candidates = [
    response.tracking_id,
    response.data?.tracking_id,
    response.order?.tracking_id,
    response.data?.order?.tracking_id,
    response.id,
    response.order_id,
    response.orderId,
    response.data?.id,
    response.data?.order_id,
    response.data?.orderId,
    response.order?.id,
    response.data?.order?.id,
  ];
  for (const c of candidates) {
    if (c == null) continue;
    const s = String(c).trim();
    if (s) return s;
  }
  return null;
}

function extractOrderStatus(response) {
  if (!response || typeof response !== "object") return null;
  const candidates = [
    response.status,
    response.data?.status,
    response.order?.status,
    response.data?.order?.status,
  ];
  for (const c of candidates) {
    if (!c) continue;
    const s = String(c).trim().toLowerCase();
    if (s) return s;
  }
  return null;
}

function normalizePhone(s) {
  return String(s ?? "").trim();
}

function normalizeWaNumber(s) {
  return normalizePhone(s).replace(/[^\d]/g, "");
}

function createOrderIdempotencyKey(menuId) {
  const safeMenuId = String(menuId ?? "unknown");
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `order-${safeMenuId}-${crypto.randomUUID()}`;
  }
  return `order-${safeMenuId}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sortPayloadRecursively(value) {
  if (Array.isArray(value)) {
    return value.map(sortPayloadRecursively);
  }
  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortPayloadRecursively(value[key]);
        return acc;
      }, {});
  }
  return value;
}

function orderPayloadFingerprint(payload) {
  return JSON.stringify(sortPayloadRecursively(payload));
}

function resolveOrderIdempotencyKey(menuId, payload, keyRef, fingerprintRef) {
  const fingerprint = orderPayloadFingerprint(payload);
  if (fingerprintRef.current === fingerprint && keyRef.current) {
    return keyRef.current;
  }
  fingerprintRef.current = fingerprint;
  keyRef.current = createOrderIdempotencyKey(menuId);
  return keyRef.current;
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
  const lines = items
    .map((l) => {
      const opts = (l.optionSelections ?? []).map((o) => o.name).join(", ");
      const prefs = (l.preferenceSelections ?? [])
        .map((entry) => {
          if (entry.text) return `${entry.groupName}: ${entry.text}`;
          const values = Array.isArray(entry.values) ? entry.values.join(", ") : "";
          return values ? `${entry.groupName}: ${values}` : "";
        })
        .filter(Boolean)
        .join(" | ");
      const extra = [opts, prefs].filter(Boolean).join(" | ");
      return `- ${l.item.name}${extra ? ` (${extra})` : ""} x ${l.quantity}`;
    })
    .join("\n");
  const typeLine = fulfillmentType === "dine_in" ? "داخل المطعم" : "توصيل";
  const extra = [
    customerNote?.trim() ? `ملاحظة: ${customerNote.trim()}` : null,
    requestedTime?.trim() ? `الوقت المفضل: ${requestedTime.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `طلب جديد
الاسم: ${name}
الهاتف: ${phone}
نوع الطلب: ${typeLine}
العنوان: ${address}
${extra ? `${extra}\n` : ""}
الأصناف:
${lines}

الإجمالي: ${totalFormatted}`;
}

export function useOrderRuntime({ menu, categories, lightweight = false, mallSlug = "" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trackFromUrl = String(searchParams?.get("track") || "").trim();
  const pushToast = useToastStore((s) => s.push);
  const { t } = useI18n();
  const uiLocale = useLocaleStore((s) => s.locale);

  const isMallOrderFlow = useMemo(() => {
    if (String(mallSlug || "").trim()) return true;
    if (menu?.is_mall_mode) return true;
    if (String(menu?.template || "").trim() === "mall-browse") return true;
    return false;
  }, [mallSlug, menu?.is_mall_mode, menu?.template]);

  const orderingEnabled = useMemo(() => isOrderingEnabledForMenu(menu), [menu]);

  const currency = useMemo(() => normalizeMenuSettings(menu?.settings).currency || "IQD", [menu?.settings]);

  const menuSettings = useMemo(() => normalizeMenuSettings(menu?.settings), [menu?.settings]);
  const guestFulfillment = useMemo(
    () => resolveGuestFulfillmentOptions({ menu, menuSettings }),
    [menu, menuSettings],
  );
  const availableFulfillmentMethods = guestFulfillment.methods;
  const showFulfillmentPicker = guestFulfillment.showPicker;
  const defaultFulfillmentApiType = guestFulfillment.defaultApiType;
  const fulfillmentMethodsKey = guestFulfillment.methods.join(",");
  const checkoutTheme = useMemo(
    () => resolveCheckoutTheme(menu?.settings, menu?.template),
    [menu?.settings, menu?.template],
  );
  const menuLogo = useMemo(() => resolveAssetUrl(menuSettings.logo), [menuSettings.logo]);
  const deliverySettings = menuSettings.delivery;
  const deliveryEnabled = useMemo(() => isDeliveryEnabled(menuSettings), [menuSettings]);
  const deliveryCoverage = useMemo(() => resolveCoverage(menuSettings), [menuSettings]);

  const customerGovernorateOptions = useMemo(() => {
    if (!deliveryEnabled) return [];
    return getGovernorates().filter((g) => deliveryCoverage.governorateIds.includes(g.id));
  }, [deliveryEnabled, deliveryCoverage.governorateIds]);

  const formatMoney = useCallback(
    (value) => formatMenuCurrency(value, currency, uiLocale === "en" ? "en" : "ar"),
    [currency, uiLocale],
  );

  const itemsFlat = useMemo(() => {
    if (lightweight) return new Map();
    const map = new Map();
    for (const c of categories ?? []) {
      for (const it of c.items ?? []) {
        map.set(String(it.id), {
          ...it,
          id: String(it.id),
          categoryId: String(c.id),
          categoryName: c.name,
          optionGroups: Array.isArray(it.option_groups) ? it.option_groups : [],
        });
      }
    }
    return map;
  }, [categories, lightweight]);

  const tracker = useAnalyticsTracker(menu?.id, lightweight, lightweight);

  const handleCartPruned = useCallback(
    (removedCount) => {
      if (removedCount <= 0) return;
      pushToast({
        title: t("cart.pruned.title"),
        message: t("cart.pruned.msg"),
        variant: "warning",
      });
    },
    [pushToast, t],
  );

  const {
    cartLines,
    cartCount,
    cartTotal,
    mergeLine,
    setQty,
    clearCart,
    buildLineKey,
  } = useCart({
    menuId: menu?.id,
    itemsFlat,
    lightweight,
    onPruned: handleCartPruned,
    onAddToCartTracked: (itemId) => tracker.trackAddToCart(itemId),
  });

  const [checkoutOpen, setCheckoutOpenState] = useState(false);
  const [orderTrackingOpen, setOrderTrackingOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [customizingItemId, setCustomizingItemId] = useState("");
  const [mallView, setMallView] = useState("browse");
  const [mallActiveTab, setMallActiveTab] = useState("home");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [addressDetail, setAddressDetail] = useState("");
  const [deliveryGovernorateId, setDeliveryGovernorateId] = useState("");
  const [deliveryNeighborhoodId, setDeliveryNeighborhoodId] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState("counter_pickup");
  const [requestedTime, setRequestedTime] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [waLink, setWaLink] = useState("");
  const [submittedAt] = useState(() => Date.now());
  const requestRef = useRef(null);
  const idempotencyKeyRef = useRef("");
  const idempotencyPayloadFingerprintRef = useRef("");
  const [lastOrderId, setLastOrderIdState] = useState("");
  const [lastOrderStatus, setLastOrderStatusState] = useState("");
  const [lastOrderPlacedAt, setLastOrderPlacedAt] = useState(0);
  const checkoutHydratedRef = useRef(false);

  const openCheckout = useCallback(() => {
    setError("");
    setSuccess(false);
    setCheckoutOpenState(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutOpenState(false);
  }, []);

  const setCheckoutOpen = useCallback(
    (open) => {
      if (open) {
        openCheckout();
        if (isMallOrderFlow) {
          setMallView("cart");
          setMallActiveTab("cart");
        }
        return;
      }
      if (placing) return;
      closeCheckout();
      if (isMallOrderFlow && !success) {
        setMallView("browse");
        setMallActiveTab("home");
      }
    },
    [openCheckout, closeCheckout, isMallOrderFlow, success, placing],
  );

  const clearOrderTrackingOpen = useCallback(() => {
    setOrderTrackingOpen(false);
  }, []);

  const resetCheckoutFields = useCallback(() => {
    setCustomerName("");
    setPhone("");
    setAddress("");
    setAddressDetail("");
    setDeliveryGovernorateId("");
    setDeliveryNeighborhoodId("");
    setCustomerNote("");
    setFulfillmentType(defaultFulfillmentApiType);
    setRequestedTime("");
    setSuccess(false);
    setWaLink("");
    setError("");
    idempotencyKeyRef.current = "";
    idempotencyPayloadFingerprintRef.current = "";
    if (!lightweight && menu?.id) clearPersistedCheckout(menu.id);
  }, [defaultFulfillmentApiType, lightweight, menu?.id]);

  const dismissCheckoutSuccess = useCallback(() => {
    resetCheckoutFields();
    setCheckoutOpen(false);
    if (lastOrderId) setOrderTrackingOpen(true);
  }, [resetCheckoutFields, setCheckoutOpen, lastOrderId]);

  useEffect(() => {
    if (lightweight || !menu?.id || checkoutHydratedRef.current) return;
    const saved = readPersistedCheckout(menu.id);
    if (!saved) {
      checkoutHydratedRef.current = true;
      return;
    }
    if (saved.customerName) setCustomerName(String(saved.customerName));
    if (saved.phone) setPhone(String(saved.phone));
    if (saved.address) setAddress(String(saved.address));
    if (saved.addressDetail) setAddressDetail(String(saved.addressDetail));
    if (saved.deliveryGovernorateId) setDeliveryGovernorateId(String(saved.deliveryGovernorateId));
    if (saved.deliveryNeighborhoodId) setDeliveryNeighborhoodId(String(saved.deliveryNeighborhoodId));
    if (saved.customerNote) setCustomerNote(String(saved.customerNote));
    if (saved.fulfillmentType) setFulfillmentType(String(saved.fulfillmentType));
    if (saved.requestedTime) setRequestedTime(String(saved.requestedTime));
    checkoutHydratedRef.current = true;
  }, [menu?.id, lightweight]);

  useEffect(() => {
    checkoutHydratedRef.current = false;
  }, [menu?.id]);

  useEffect(() => {
    if (lightweight || !menu?.id || !checkoutHydratedRef.current) return;
    writePersistedCheckout(menu.id, {
      customerName,
      phone,
      address,
      addressDetail,
      deliveryGovernorateId,
      deliveryNeighborhoodId,
      customerNote,
      fulfillmentType,
      requestedTime,
    });
  }, [
    customerName,
    phone,
    address,
    addressDetail,
    deliveryGovernorateId,
    deliveryNeighborhoodId,
    customerNote,
    fulfillmentType,
    requestedTime,
    menu?.id,
    lightweight,
  ]);

  useEffect(() => {
    if (lightweight) return;
    const next = readInitialLastOrder(menu?.id);
    setLastOrderIdState(next.id);
    setLastOrderStatusState(next.status);
    setLastOrderPlacedAt(next.placedAt);

    const isRecent = Date.now() - next.placedAt < 7200000;
    if (
      isMallOrderFlow &&
      next.id &&
      next.status !== "cancelled" &&
      next.status !== "declined" &&
      isRecent
    ) {
      setMallView("tracking");
      setMallActiveTab("cart");
    }
  }, [menu?.id, lightweight, isMallOrderFlow]);

  useEffect(() => {
    if (lightweight || !trackFromUrl || !menu?.id) return;

    const placedAt = Date.now();
    setLastOrderIdState(trackFromUrl);
    setLastOrderStatusState("submitted");
    setLastOrderPlacedAt(placedAt);
    writePersistedLastOrder(menu.id, {
      id: trackFromUrl,
      lastStatus: "submitted",
      placedAt,
    });

    if (isMallOrderFlow) {
      setMallView("tracking");
      setMallActiveTab("cart");
      if (menu?.slug) {
        writeMallLastOrderPointer({
          trackingId: trackFromUrl,
          menuSlug: menu.slug,
          mallSlug,
          menuId: menu.id,
        });
      }
    }
  }, [trackFromUrl, menu?.id, menu?.slug, lightweight, isMallOrderFlow, mallSlug]);

  useEffect(() => {
    if (lightweight) return;
    const normalized = normalizeApiFulfillmentType(fulfillmentType, {
      methods: guestFulfillment.methods,
      defaultApiType: defaultFulfillmentApiType,
    });
    if (normalized !== fulfillmentType) {
      setFulfillmentType(normalized);
    }
  }, [fulfillmentType, fulfillmentMethodsKey, defaultFulfillmentApiType, lightweight]);

  useEffect(() => {
    setCustomizeOpen(false);
    setCustomizingItemId("");
  }, [uiLocale]);

  const setLastOrderStatus = useCallback(
    (next) => {
      const value = next ? String(next).toLowerCase() : "";
      setLastOrderStatusState(value);
      if (lightweight) return;
      const persisted = readPersistedLastOrder(menu?.id);
      if (persisted && persisted.id) {
        writePersistedLastOrder(menu?.id, { ...persisted, lastStatus: value });
      }
    },
    [menu?.id, lightweight],
  );

  const clearLastOrder = useCallback(() => {
    setLastOrderIdState("");
    setLastOrderStatusState("");
    setLastOrderPlacedAt(0);
    if (!lightweight) writePersistedLastOrder(menu?.id, null);
  }, [menu?.id, lightweight]);

  const customizingItem = useMemo(() => {
    if (!customizingItemId) return null;
    return itemsFlat.get(String(customizingItemId)) ?? null;
  }, [customizingItemId, itemsFlat]);

  const isDelivery = fulfillmentType === "delivery";
  const isDineIn = fulfillmentType === "dine_in" || fulfillmentType === "table_delivery";

  const pricing = useMemo(
    () =>
      computeOrderPricing({
        cartLines,
        fulfillmentType,
        deliverySettings,
        governorateId: deliveryGovernorateId,
        neighborhoodId: deliveryNeighborhoodId,
      }),
    [cartLines, fulfillmentType, deliverySettings, deliveryGovernorateId, deliveryNeighborhoodId],
  );

  const deliveryNeighborhoodOptions = useMemo(() => {
    if (!deliveryEnabled || !isDelivery) return [];
    const govIds = deliveryGovernorateId
      ? [deliveryGovernorateId]
      : deliveryCoverage.governorateIds;
    return getNeighborhoods({ governorateIds: govIds, activeOnly: true });
  }, [deliveryEnabled, isDelivery, deliveryGovernorateId, deliveryCoverage.governorateIds]);

  useEffect(() => {
    if (!deliveryEnabled || fulfillmentType !== "delivery") return;
    if (customerGovernorateOptions.length === 1 && !deliveryGovernorateId) {
      setDeliveryGovernorateId(customerGovernorateOptions[0].id);
    }
  }, [deliveryEnabled, fulfillmentType, customerGovernorateOptions, deliveryGovernorateId]);

  function validateOptionSelection(item, optionIds) {
    const normalized = [...new Set((optionIds ?? []).map((id) => Number(id)).filter((id) => id > 0))];
    const selected = resolveSelectedOptions(item, normalized);
    if (selected.length !== normalized.length) return { ok: false, reason: "invalid" };

    for (const group of item.optionGroups ?? []) {
      if ((group.kind ?? "option") !== "option") continue;
      const picksInGroup = selected.filter((opt) => Number(opt.group_id) === Number(group.id)).length;
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      const max = Math.max(1, Number(group.max_select ?? 1));
      if (picksInGroup < min || picksInGroup > max) {
        return { ok: false, reason: "required" };
      }
    }
    return { ok: true };
  }

  function itemNeedsConfig(item) {
    return (item.optionGroups ?? []).some((group) => {
      if ((group.kind ?? "option") !== "option") return false;
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      return min > 0;
    });
  }

  function itemHasCustomization(item) {
    return (item.optionGroups ?? []).some((group) => {
      const kind = group.kind ?? "option";
      if (kind === "option") return (group.options ?? []).length > 0;
      if (kind === "preference") {
        const inputType = group.preference_input_type ?? "single";
        if (inputType === "text") return true;
        return (group.options ?? []).length > 0;
      }
      return false;
    });
  }

  function validatePreferenceSelection(item, preferencesInput) {
    const preferences = normalizePreferencesMap(preferencesInput);
    const allowedKeys = new Set();
    for (const group of item.optionGroups ?? []) {
      if ((group.kind ?? "option") !== "preference") continue;
      const key = preferenceKeyForGroup(group);
      allowedKeys.add(key);
      const inputType = group.preference_input_type ?? "single";
      const required = Boolean(group.required) || Number(group.min_select ?? 0) > 0;
      const raw = preferences[key];

      if (inputType === "text") {
        const text = String(raw ?? "").trim();
        const maxLength = Math.max(1, Number(group.preference_max_length ?? 250));
        if (required && !text) return { ok: false, reason: "required_pref" };
        if (text && text.length > maxLength) return { ok: false, reason: "pref_length", groupName: group.name };
        continue;
      }

      const requested = Array.isArray(raw) ? raw : raw ? [raw] : [];
      const validValues = new Set(
        (group.options ?? [])
          .filter((opt) => opt.available)
          .flatMap((opt) => [String(opt.id), String(opt.name), String(opt.value ?? "").trim()].filter(Boolean)),
      );
      const allValid = requested.every((value) => validValues.has(String(value)));
      if (!allValid) return { ok: false, reason: "invalid_pref", groupName: group.name };

      const count = requested.length;
      const min = inputType === "single" ? (required ? 1 : 0) : Math.max(0, Number(group.min_select ?? 0), required ? 1 : 0);
      const max = inputType === "single" ? 1 : Math.max(1, Number(group.max_select ?? 1));
      if (count < min || count > max) return { ok: false, reason: "required_pref", groupName: group.name };
    }

    const unknown = Object.keys(preferences).filter((key) => !allowedKeys.has(key));
    if (unknown.length > 0) return { ok: false, reason: "invalid_pref" };
    return { ok: true };
  }

  function openItemDetail(itemId) {
    if (!itemId) return false;
    const item = itemsFlat.get(String(itemId));
    if (!item) return false;
    setCustomizingItemId(String(itemId));
    setCustomizeOpen(true);
    setMallView("item");
    tracker.trackProductView(itemId);
    return true;
  }

  function openCustomize(itemId) {
    return openItemDetail(itemId);
  }

  function closeCustomize() {
    setCustomizeOpen(false);
    setCustomizingItemId("");
    setMallView("browse");
  }

  function addToCart(itemId, config = {}) {
    setError("");
    setSuccess(false);
    const item = itemsFlat.get(String(itemId));
    if (!item) return false;
    if (!isItemAvailable(item)) {
      setError(t("preview.unavailable"));
      return false;
    }

    const optionIds = Array.isArray(config.optionIds) ? config.optionIds : [];
    const preferences = normalizePreferencesMap(config.preferences ?? {});
    const hasConfigInput = Array.isArray(config.optionIds) || typeof config.preferences === "object";
    if (itemHasCustomization(item) && !hasConfigInput) {
      openItemDetail(itemId);
      return false;
    }
    const valid = validateOptionSelection(item, optionIds);
    if (!valid.ok) {
      if (itemNeedsConfig(item)) {
        setError(t("checkout.hint.itemNeedsOptions"));
        return false;
      }
      if (valid.reason === "invalid") {
        setError(t("checkout.hint.invalidOptions"));
        return false;
      }
    }
    const prefValid = validatePreferenceSelection(item, preferences);
    if (!prefValid.ok) {
      if (prefValid.reason === "pref_length") {
        setError(t("checkout.hint.invalidOptions"));
        return false;
      }
      setError(t("checkout.hint.itemNeedsOptions"));
      return false;
    }

    mergeLine(itemId, optionIds, preferences, config.quantity ?? 1);
    return true;
  }

  const isDineInLegacy = isDineIn;
  const needsAddress = isDelivery || isDineInLegacy;
  const addressOk = isDelivery
    ? addressDetail.trim().length > 0
    : address.trim().length > 0;
  const normalizedAddressDetail = addressDetail.trim();
  const normalizedAddress = isDelivery
    ? buildDeliveryAddress({
        neighborhoodName: neighborhoodLabel(
          resolveNeighborhood(deliveryNeighborhoodId)?.neighborhood,
          uiLocale,
        ),
        governorateName: governorateLabel(
          customerGovernorateOptions.find((g) => g.id === deliveryGovernorateId) ??
            resolveNeighborhood(deliveryNeighborhoodId)?.governorate,
          uiLocale,
        ),
        addressDetail: normalizedAddressDetail,
      })
    : address.trim() || (needsAddress ? "" : "استلام من الكاونتر");
  const normalizedName = customerName.trim();
  const normalizedPhone = normalizePhone(phone);
  const normalizedNote = customerNote.trim();
  const normalizedTime = requestedTime.trim();

  const fieldErrors = useMemo(() => {
    const errs = {};
    if (!normalizedName) errs.customerName = t("checkout.hint.name");
    else if (normalizedName.length > 100) errs.customerName = "الاسم طويل جداً (الحد الأقصى 100 حرف).";

    if (!normalizedPhone) {
      errs.phone = t("checkout.hint.phone") || "أدخل رقم الهاتف.";
    } else if (normalizedPhone.length > 50 || !/^[0-9+\-\s]+$/.test(normalizedPhone)) {
      errs.phone = "صيغة رقم الهاتف غير صحيحة.";
    }

    if (needsAddress) {
      if (isDelivery) {
        if (!deliveryGovernorateId) errs.deliveryGovernorate = t("checkout.hint.governorate");
        if (!deliveryNeighborhoodId) errs.deliveryNeighborhood = t("checkout.hint.neighborhood");
        if (!normalizedAddressDetail) errs.addressDetail = t("checkout.hint.addressDetail");
        else if (normalizedAddressDetail.length > 500) errs.addressDetail = t("checkout.hint.addressDetailLong");
        if (pricing.meta?.deliveryError === "outside_delivery_zone") {
          errs.deliveryNeighborhood = t("checkout.outsideZone");
        }
        if (pricing.meta?.deliveryError === "min_order_not_met") {
          errs.minOrder = t("checkout.minOrderNotMet");
        }
      } else if (!addressOk) {
        errs.address = isDineInLegacy ? t("checkout.hint.tableNumber") : t("checkout.hint.address");
      } else if (normalizedAddress.length > 255) {
        errs.address = t("checkout.hint.addressLong");
      }
    }

    if (normalizedNote.length > 2000) errs.customerNote = "الملاحظة طويلة جداً (الحد الأقصى 2000 حرف).";
    if (normalizedTime.length > 255) errs.requestedTime = "الوقت المفضل طويل جداً (الحد الأقصى 255 حرف).";
    return errs;
  }, [
    normalizedName,
    normalizedPhone,
    addressOk,
    normalizedAddress,
    normalizedAddressDetail,
    normalizedNote,
    normalizedTime,
    isDineInLegacy,
    isDelivery,
    deliveryGovernorateId,
    deliveryNeighborhoodId,
    pricing.meta?.deliveryError,
    t,
    needsAddress,
  ]);

  const canPlace =
    orderingEnabled &&
    !!menu?.id &&
    cartLines.length > 0 &&
    Object.keys(fieldErrors).length === 0 &&
    isPricingPlaceable(pricing) &&
    !placing;

  const checkoutHint = useMemo(() => {
    if (!orderingEnabled) return t("checkout.hint.closed");
    if (!menu?.id) return "";
    if (cartLines.length === 0) return t("checkout.hint.cart");
    if (fieldErrors.customerName) return fieldErrors.customerName;
    if (fieldErrors.phone) return fieldErrors.phone;
    if (fieldErrors.address) return fieldErrors.address;
    if (fieldErrors.addressDetail) return fieldErrors.addressDetail;
    if (fieldErrors.deliveryNeighborhood) return fieldErrors.deliveryNeighborhood;
    if (fieldErrors.deliveryGovernorate) return fieldErrors.deliveryGovernorate;
    if (fieldErrors.minOrder) return fieldErrors.minOrder;
    if (fieldErrors.customerNote) return fieldErrors.customerNote;
    if (fieldErrors.requestedTime) return fieldErrors.requestedTime;
    return "";
  }, [
    orderingEnabled,
    menu?.id,
    cartLines.length,
    fieldErrors,
    t,
  ]);

  async function placeOrder() {
    if (lightweight) return;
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
        guest_locale: uiLocale,
        customer_name: normalizedName,
        phone: normalizedPhone,
        address: normalizedAddress,
        ...(isDelivery
          ? {
              address_detail: normalizedAddressDetail,
              delivery_governorate_id: deliveryGovernorateId,
              delivery_neighborhood_id: deliveryNeighborhoodId,
            }
          : {}),
        items: cartLines.map((l) => ({
          item_id: Number(l.item.id),
          quantity: l.quantity,
          option_ids: l.optionIds ?? [],
          item_display_name: String(l.item?.name ?? "").trim() || undefined,
          ...(l.preferences && Object.keys(l.preferences).length > 0 ? { preferences: l.preferences } : {}),
        })),
        ...(note ? { customer_note: note } : {}),
        fulfillment_type: fulfillmentType,
        ...(time ? { requested_time: time } : {}),
        website: "",
        submitted_at: submittedAt,
      };

      const idempotencyKey = resolveOrderIdempotencyKey(
        menu?.id,
        payload,
        idempotencyKeyRef,
        idempotencyPayloadFingerprintRef,
      );

      const placedResponse = await menuApi.placePublicOrder(payload, {
        signal: requestRef.current.signal,
        idempotencyKey,
      });

      const newOrderId = extractOrderId(placedResponse);
      const newOrderStatus = extractOrderStatus(placedResponse) || "submitted";
      if (newOrderId) {
        const placedAt = Date.now();
        setLastOrderIdState(newOrderId);
        setLastOrderStatusState(newOrderStatus);
        setLastOrderPlacedAt(placedAt);
        writePersistedLastOrder(menu?.id, {
          id: newOrderId,
          lastStatus: newOrderStatus,
          placedAt,
        });
      }

      // Check if tracking_id is available (usually it's the newOrderId now due to priority)
      // Actually we prioritize tracking_id in extractOrderId
      const trackingId = placedResponse?.data?.tracking_id || placedResponse?.tracking_id;

      const totalFormatted = formatMoney(pricing.total);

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
      setPlacing(false);

      if (trackingId && isMallOrderFlow) {
        resetCheckoutFields();
        setCheckoutOpen(false);
        setMallView("tracking");
        setMallActiveTab("cart");
        if (menu?.slug) {
          writeMallLastOrderPointer({
            trackingId,
            menuSlug: menu.slug,
            mallSlug,
            menuId: menu.id,
          });
        }
        pushToast({
          title: t("toast.orderPlaced.title"),
          message: t("toast.orderPlaced.msg"),
          variant: "success",
        });
        return;
      }

      pushToast({
        title: t("toast.orderPlaced.title"),
        message: t("toast.orderPlaced.msg"),
        variant: "success",
      });

      if (newOrderId) {
        resetCheckoutFields();
        setCheckoutOpen(false);
        setOrderTrackingOpen(true);
        return;
      }

      setSuccess(true);
    } catch (e) {
      if (e?.name !== "AbortError") {
        const code = e?.payload?.code;
        const message = String(e?.message || "");
        if (e?.status === 409 && /idempotency-key/i.test(message)) {
          idempotencyKeyRef.current = "";
          idempotencyPayloadFingerprintRef.current = "";
        }
        if (code === "orders_paused") {
          setError(t("checkout.hint.closed"));
        } else if (code === "outside_delivery_zone") {
          setError(t("checkout.outsideZone"));
        } else if (code === "min_order_not_met") {
          setError(t("checkout.minOrderNotMet"));
        } else if (code === "address_detail_required") {
          setError(t("checkout.hint.addressDetail"));
        } else if (code === "delivery_disabled") {
          setError(t("checkout.deliveryDisabled"));
        } else {
          setError(e?.message || "تعذّر إرسال الطلب.");
        }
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
    mallView,
    setMallView,
    mallActiveTab,
    setMallActiveTab,
    cartLines,
    cartCount,
    cartTotal,
    pricing,
    currency,
    formatMoney,
    deliveryEnabled,
    availableFulfillmentMethods,
    showFulfillmentPicker,
    deliverySettings,
    deliveryCoverage,
    customerGovernorateOptions,
    deliveryNeighborhoodOptions,
    deliveryGovernorateId,
    setDeliveryGovernorateId,
    deliveryNeighborhoodId,
    setDeliveryNeighborhoodId,
    addressDetail,
    setAddressDetail,
    addToCart,
    setQty,
    clearCart,
    itemNeedsConfig,
    validateOptionSelection,
    validatePreferenceSelection,
    resolveSelectedOptions,
    buildLineKey,
    openItemDetail,
    openCustomize,
    closeCustomize,
    customizeOpen,
    customizingItem,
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
    fieldErrors,
    checkoutHint,
    placeOrder,
    lastOrderId,
    lastOrderStatus,
    lastOrderPlacedAt,
    setLastOrderStatus,
    clearLastOrder,
    lightweight,
    checkoutTheme,
    menuName: menu?.name || "",
    menuLogo,
    dismissCheckoutSuccess,
    resetCheckoutFields,
    orderTrackingOpen,
    clearOrderTrackingOpen,
    openCheckout,
    closeCheckout,
  };
}
