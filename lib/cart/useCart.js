"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { computeUnitPrice } from "../menu/optionPricing.js";
import { buildLineKey, clampCartQuantity } from "./cartLineKey.js";
import {
  cartStorageKey,
  readPersistedCart,
  sanitizeCartForMenu,
  writePersistedCart,
} from "./cartStorage.js";

function resolveSelectedOptions(item, optionIds) {
  const wanted = new Set((optionIds ?? []).map((id) => Number(id)));
  const selected = [];
  for (const group of item.optionGroups ?? []) {
    for (const option of group.options ?? []) {
      if (wanted.has(Number(option.id))) {
        selected.push({
          ...option,
          group_id: Number(group.id),
          group_name: group.name,
        });
      }
    }
  }
  return selected;
}

function preferenceKeyForGroup(group) {
  const key = String(group.preference_key ?? "").trim();
  if (key) return key;
  return String(group.id);
}

function resolvePreferenceSelections(item, preferencesInput) {
  if (!preferencesInput || typeof preferencesInput !== "object") return [];
  const selections = [];
  for (const group of item.optionGroups ?? []) {
    if ((group.kind ?? "option") !== "preference") continue;
    const key = preferenceKeyForGroup(group);
    const raw = preferencesInput[key];
    const inputType = group.preference_input_type ?? "single";
    if (inputType === "text") {
      const text = String(raw ?? "").trim();
      if (text) {
        selections.push({ groupId: Number(group.id), groupName: group.name, key, inputType, text, values: [] });
      }
      continue;
    }
    const requested = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const values = [];
    for (const value of requested) {
      const option = (group.options ?? []).find((opt) => {
        if (!opt.available) return false;
        if (String(opt.id) === String(value)) return true;
        if (String(opt.value ?? "").trim() && String(opt.value) === String(value)) return true;
        return String(opt.name) === String(value);
      });
      if (option) values.push(String(option.value ?? option.name));
    }
    if (values.length > 0) {
      selections.push({ groupId: Number(group.id), groupName: group.name, key, inputType, text: "", values });
    }
  }
  return selections;
}

/**
 * Cart state, persistence, and line enrichment.
 */
export function useCart({
  menuId,
  itemsFlat,
  lightweight = false,
  onPruned,
  onAddToCartTracked,
}) {
  const [cartLinesState, setCartLinesState] = useState([]);
  const cartLoadedForMenuRef = useRef(null);
  const cartPersistReadyRef = useRef(false);

  useEffect(() => {
    cartLoadedForMenuRef.current = null;
    cartPersistReadyRef.current = false;
  }, [menuId]);

  useEffect(() => {
    if (lightweight || !menuId || itemsFlat.size === 0) return;
    const menuKey = String(menuId);
    if (cartLoadedForMenuRef.current === menuKey) return;
    cartLoadedForMenuRef.current = menuKey;
    cartPersistReadyRef.current = false;
    const stored = readPersistedCart(menuId);
    const { lines, removedCount } = sanitizeCartForMenu(stored, itemsFlat);
    if (removedCount > 0) onPruned?.(removedCount);
    setCartLinesState(lines);
    cartPersistReadyRef.current = true;
  }, [menuId, itemsFlat, lightweight, onPruned]);

  useEffect(() => {
    if (lightweight || !menuId || !cartPersistReadyRef.current) return;
    writePersistedCart(menuId, cartLinesState);
  }, [cartLinesState, menuId, lightweight]);

  useEffect(() => {
    if (lightweight || !menuId || itemsFlat.size === 0) return undefined;
    function onStorage(e) {
      if (e.key !== cartStorageKey(menuId)) return;
      const stored = readPersistedCart(menuId);
      const { lines } = sanitizeCartForMenu(stored, itemsFlat);
      setCartLinesState(lines);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [menuId, itemsFlat, lightweight]);

  const cartLines = useMemo(() => {
    if (lightweight) return [];
    return cartLinesState
      .map((line) => {
        const item = itemsFlat.get(String(line.itemId));
        if (!item) return null;
        const selected = resolveSelectedOptions(item, line.optionIds ?? []);
        const preferenceSelections = resolvePreferenceSelections(item, line.preferences ?? {});
        const basePrice = Number(item.price);
        const unitPrice = computeUnitPrice({
          basePrice,
          optionGroups: item.optionGroups,
          selectedOptions: selected,
        });
        const optionsPrice = unitPrice - basePrice;
        return {
          id: line.id,
          key: line.key,
          item,
          quantity: line.quantity,
          optionIds: line.optionIds ?? [],
          preferences: line.preferences ?? {},
          optionSelections: selected,
          preferenceSelections,
          basePrice,
          optionsPrice,
          unitPrice,
          lineTotal: unitPrice * line.quantity,
        };
      })
      .filter(Boolean);
  }, [cartLinesState, itemsFlat, lightweight]);

  const cartCount = useMemo(() => cartLines.reduce((sum, line) => sum + line.quantity, 0), [cartLines]);
  const cartTotal = useMemo(() => cartLines.reduce((sum, l) => sum + l.lineTotal, 0), [cartLines]);

  const mergeLine = useCallback((itemId, optionIds, preferences, quantity) => {
    const key = buildLineKey(itemId, optionIds, preferences);
    const addQty = clampCartQuantity(quantity);
    setCartLinesState((prev) => {
      const idx = prev.findIndex((line) => line.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: clampCartQuantity(next[idx].quantity + addQty),
        };
        return next;
      }
      return [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
          key,
          itemId: String(itemId),
          optionIds: [...new Set(optionIds.map((id) => Number(id)))],
          preferences,
          quantity: addQty,
        },
      ];
    });
    onAddToCartTracked?.(itemId);
  }, [onAddToCartTracked]);

  const setQty = useCallback((lineId, qty) => {
    setCartLinesState((prev) => {
      const next = [...prev];
      const idx = next.findIndex((line) => line.id === lineId);
      if (idx < 0) return prev;
      if (qty <= 0) next.splice(idx, 1);
      else next[idx] = { ...next[idx], quantity: clampCartQuantity(qty) };
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartLinesState([]);
    if (!lightweight && menuId) writePersistedCart(menuId, null);
  }, [lightweight, menuId]);

  return {
    cartLinesState,
    cartLines,
    cartCount,
    cartTotal,
    mergeLine,
    setQty,
    clearCart,
    buildLineKey,
  };
}

export { resolveSelectedOptions, resolvePreferenceSelections, preferenceKeyForGroup };
