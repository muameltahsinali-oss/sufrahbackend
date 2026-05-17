"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "../ui/Modal";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

function normalizeOptionId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function ItemCustomizeSheet({ open, item, runtime, onClose }) {
  const { t } = useI18n();
  const [selectedMap, setSelectedMap] = useState(() => new Map());
  const [preferencesMap, setPreferencesMap] = useState({});
  const itemId = item?.id ? String(item.id) : "";

  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
  const optionOnlyGroups = optionGroups.filter((group) => (group.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((group) => (group.kind ?? "option") === "preference");

  useEffect(() => {
    if (!open || !item) {
      queueMicrotask(() => {
        setSelectedMap(new Map());
        setPreferencesMap({});
      });
      return;
    }
    const groups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
    const nextSelections = new Map();
    const nextPreferences = {};
    for (const group of groups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      const inputType = group.preference_input_type ?? "single";
      if ((group.kind ?? "option") === "option" && min > 0) {
        nextSelections.set(String(group.id), (group.options ?? []).slice(0, min).map((opt) => Number(opt.id)));
      } else if ((group.kind ?? "option") === "preference") {
        const key = String(group.preference_key ?? "").trim() || String(group.id);
        if (inputType !== "text" && min > 0) {
          nextPreferences[key] = (group.options ?? []).slice(0, min).map((opt) => String(opt.value ?? opt.id));
        } else {
          nextPreferences[key] = inputType === "text" ? "" : [];
        }
      }
    }
    queueMicrotask(() => {
      setSelectedMap(nextSelections);
      setPreferencesMap(nextPreferences);
    });
  }, [open, itemId, item]);

  const selectedOptionIds = useMemo(() => {
    const ids = [];
    for (const arr of selectedMap.values()) ids.push(...arr);
    return [...new Set(ids)];
  }, [selectedMap]);

  const selectedOptions = useMemo(() => {
    if (!item) return [];
    return runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [];
  }, [item, runtime, selectedOptionIds]);

  const optionsPrice = selectedOptions.reduce((sum, opt) => sum + Number(opt.price_delta || 0), 0);
  const itemPrice = Number(item?.price || 0);
  const finalPrice = itemPrice + optionsPrice;
  const contentsLines = useMemo(
    () =>
      String(item?.contents ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    [item?.contents],
  );

  function pick(group, optionId, checked) {
    const gid = String(group.id);
    const max = Math.max(1, Number(group.max_select ?? 1));
    const multi = max > 1;
    setSelectedMap((prev) => {
      const next = new Map(prev);
      const current = new Set(next.get(gid) ?? []);
      const id = normalizeOptionId(optionId);
      if (checked) {
        if (!multi) current.clear();
        current.add(id);
        if (multi && current.size > max) {
          const arr = [...current];
          current.clear();
          for (const kept of arr.slice(arr.length - max)) current.add(kept);
        }
      } else {
        current.delete(id);
      }
      next.set(gid, [...current]);
      return next;
    });
  }

  function submit() {
    if (!item) return;
    const ok = runtime?.addToCart?.(item.id, {
      optionIds: selectedOptionIds,
      preferences: preferencesMap,
    });
    if (ok) onClose?.();
  }

  function preferenceKey(group) {
    return String(group.preference_key ?? "").trim() || String(group.id);
  }

  function setTextPreference(group, value) {
    const key = preferenceKey(group);
    setPreferencesMap((prev) => ({ ...prev, [key]: value }));
  }

  function togglePreferenceOption(group, option) {
    const key = preferenceKey(group);
    const max = Math.max(1, Number(group.max_select ?? 1));
    const multi = (group.preference_input_type ?? "single") === "multi" || max > 1;
    const optionValue = String(option.value ?? option.id);
    setPreferencesMap((prev) => {
      const current = Array.isArray(prev[key]) ? [...prev[key]] : [];
      const exists = current.includes(optionValue);
      let next = current;
      if (exists) {
        next = current.filter((v) => v !== optionValue);
      } else if (multi) {
        next = [...current, optionValue];
        if (next.length > max) next = next.slice(next.length - max);
      } else {
        next = [optionValue];
      }
      return { ...prev, [key]: next };
    });
  }

  const selectionValid = useMemo(() => {
    if (!item) return false;
    const optionValid = runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true;
    const prefValid = runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true;
    return optionValid && prefValid;
  }, [item, preferencesMap, runtime, selectedOptionIds]);

  const optionProgress = useMemo(() => {
    let totalRequired = 0;
    let satisfiedRequired = 0;
    for (const group of optionOnlyGroups) {
      const pickedCount = (selectedMap.get(String(group.id)) ?? []).length;
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      if (min > 0) {
        totalRequired += 1;
        if (pickedCount >= min) satisfiedRequired += 1;
      }
    }
    return { totalRequired, satisfiedRequired };
  }, [optionOnlyGroups, selectedMap]);

  const preferenceProgress = useMemo(() => {
    let totalRequired = 0;
    let satisfiedRequired = 0;
    for (const group of preferenceGroups) {
      const required = Boolean(group.required) || Number(group.min_select ?? 0) > 0;
      if (!required) continue;
      totalRequired += 1;
      const key = preferenceKey(group);
      const inputType = group.preference_input_type ?? "single";
      if (inputType === "text") {
        if (String(preferencesMap[key] ?? "").trim()) satisfiedRequired += 1;
      } else if (Array.isArray(preferencesMap[key]) && preferencesMap[key].length > 0) {
        satisfiedRequired += 1;
      }
    }
    return { totalRequired, satisfiedRequired };
  }, [preferenceGroups, preferencesMap]);

  const allRequiredCount = optionProgress.totalRequired + preferenceProgress.totalRequired;
  const allSatisfiedCount = optionProgress.satisfiedRequired + preferenceProgress.satisfiedRequired;

  return (
    <Modal
      open={open && !!item}
      onClose={onClose}
      title={item?.name || t("customizeSheet.titleDefault")}
      description={t("customizeSheet.subtitle")}
      className="max-w-[min(720px,calc(100%-1rem))]"
    >
      {!item ? null : (
        <div className="space-y-5">
          <div className="grid gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 sm:grid-cols-[120px_1fr]">
            <div className="h-28 w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
              {item?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={String(item.image)} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-500">
                  {item?.name || "-"}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="text-base font-semibold text-zinc-900">{item?.name}</div>
              <div className="text-sm font-semibold text-zinc-700">{runtime?.formatMoney?.(itemPrice)}</div>
              {item?.description ? (
                <p className="text-sm leading-relaxed text-zinc-600">{String(item.description)}</p>
              ) : null}
              {contentsLines.length > 0 ? (
                <div>
                  <div className="text-xs font-semibold text-zinc-700">{t("item.modal.contents")}</div>
                  <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-zinc-600">
                    {contentsLines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-zinc-700">
                {t("customizeSheet.progress", { done: allSatisfiedCount, total: allRequiredCount })}
              </div>
              <div
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  selectionValid
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700",
                )}
              >
                {selectionValid ? t("customizeSheet.ready") : t("customizeSheet.needMore")}
              </div>
            </div>
          </div>

          {optionOnlyGroups.map((group) => {
            const picked = new Set(selectedMap.get(String(group.id)) ?? []);
            const pickedCount = picked.size;
            const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
            const max = Math.max(1, Number(group.max_select ?? 1));
            const multi = max > 1;
            const required = min > 0;
            return (
              <section key={group.id} className="space-y-2 rounded-2xl border border-zinc-200/70 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-zinc-900">{group.name}</div>
                  <div className="text-xs text-zinc-500">
                    {required ? t("customizeSheet.required", { min, max }) : t("customizeSheet.optional", { max })}
                  </div>
                </div>
                <div className="text-[11px] text-zinc-500">
                  {t("customizeSheet.selectedCount", { count: pickedCount, max })}
                </div>
                <div className="space-y-2">
                  {(group.options ?? []).map((option) => {
                    const id = normalizeOptionId(option.id);
                    const checked = picked.has(id);
                    return (
                      <label
                        key={option.id}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm transition",
                          checked
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-zinc-200 text-zinc-800 hover:bg-zinc-50",
                        )}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium">{option.name}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs tabular-nums opacity-80">+{runtime?.formatMoney?.(option.price_delta ?? 0)}</span>
                          <input
                            type={multi ? "checkbox" : "radio"}
                            name={`opt-${group.id}`}
                            checked={checked}
                            onChange={(e) => pick(group, id, e.target.checked)}
                            className="h-4 w-4 accent-zinc-900"
                          />
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {preferenceGroups.map((group) => {
            const key = preferenceKey(group);
            const inputType = group.preference_input_type ?? "single";
            const required = Boolean(group.required) || Number(group.min_select ?? 0) > 0;
            const max = Math.max(1, Number(group.max_select ?? 1));
            return (
              <section key={group.id} className="space-y-2 rounded-2xl border border-zinc-200/70 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-zinc-900">{group.name}</div>
                  <div className="text-xs text-zinc-500">
                    {required ? t("customizeSheet.prefRequired") : t("customizeSheet.prefOptional")} ·{" "}
                    {inputType === "text"
                      ? t("customizeSheet.prefTypeText")
                      : inputType === "multi"
                        ? t("customizeSheet.prefTypeMulti", { max })
                        : t("customizeSheet.prefTypeSingle")}
                  </div>
                </div>
                {inputType !== "text" ? (
                  <div className="text-[11px] text-zinc-500">
                    {t("customizeSheet.selectedCount", {
                      count: Array.isArray(preferencesMap[key]) ? preferencesMap[key].length : 0,
                      max,
                    })}
                  </div>
                ) : null}
                {inputType === "text" ? (
                  <textarea
                    value={String(preferencesMap[key] ?? "")}
                    onChange={(e) => setTextPreference(group, e.target.value)}
                    maxLength={Math.max(1, Number(group.preference_max_length ?? 250))}
                    className="min-h-[84px] w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                    placeholder={t("customizeSheet.prefTextPlaceholder")}
                  />
                ) : (
                  <div className="space-y-2">
                    {(group.options ?? []).map((option) => {
                      const optionValue = String(option.value ?? option.id);
                      const selectedValues = Array.isArray(preferencesMap[key]) ? preferencesMap[key] : [];
                      const checked = selectedValues.includes(optionValue);
                      return (
                        <label
                          key={option.id}
                          className={cn(
                            "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm transition",
                            checked
                              ? "border-zinc-900 bg-zinc-900 text-white"
                              : "border-zinc-200 text-zinc-800 hover:bg-zinc-50",
                          )}
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium">{option.name}</div>
                          </div>
                          <input
                            type={inputType === "multi" ? "checkbox" : "radio"}
                            name={`pref-${group.id}`}
                            checked={checked}
                            onChange={() => togglePreferenceOption(group, option)}
                            className="h-4 w-4 accent-zinc-900"
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}

          <div className="sticky bottom-0 z-[1] flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white/95 p-3 backdrop-blur-sm">
            <div>
              <div className="text-xs text-zinc-500">{t("customizeSheet.total")}</div>
              <div className="text-sm font-semibold text-zinc-900">{runtime?.formatMoney?.(finalPrice)}</div>
            </div>
            <button type="button" onClick={submit} disabled={!selectionValid}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:opacity-95"
            >
              {t("customizeSheet.addToCart")}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

