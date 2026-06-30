"use client";

import { useMemo, useState } from "react";
import { Switch } from "../ui/Switch";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  getGovernorates,
  getNeighborhoods,
  governorateLabel,
  neighborhoodLabel,
  searchNeighborhoods,
} from "../../lib/geo/iraqLocations";
import {
  createDeliveryZone,
  getDeliverySummary,
  normalizeDeliverySettings,
} from "../../lib/menu/deliveryZones";

function PricingFields({ pricing, onChange, compact = false }) {
  const { t } = useI18n();
  const p = pricing ?? {};
  return (
    <div className={cn("grid gap-2", compact ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-4")}>
      <label className="space-y-1">
        <span className="text-[10px] font-semibold text-zinc-500">{t("delivery.settings.baseFee")}</span>
        <input
          type="number"
          min={0}
          step={250}
          value={p.baseFee ?? 0}
          onChange={(e) => onChange({ ...p, baseFee: Number(e.target.value) || 0 })}
          className="h-9 w-full rounded-lg border border-zinc-200 px-2 text-sm outline-none focus:border-zinc-400"
        />
      </label>
      <label className="space-y-1">
        <span className="text-[10px] font-semibold text-zinc-500">{t("delivery.settings.minOrder")}</span>
        <input
          type="number"
          min={0}
          step={250}
          value={p.minOrder ?? ""}
          onChange={(e) => onChange({ ...p, minOrder: e.target.value === "" ? null : Number(e.target.value) })}
          placeholder="—"
          className="h-9 w-full rounded-lg border border-zinc-200 px-2 text-sm outline-none focus:border-zinc-400"
        />
      </label>
      <label className="space-y-1">
        <span className="text-[10px] font-semibold text-zinc-500">{t("delivery.settings.freeThreshold")}</span>
        <input
          type="number"
          min={0}
          step={250}
          value={p.freeDeliveryThreshold ?? ""}
          onChange={(e) =>
            onChange({ ...p, freeDeliveryThreshold: e.target.value === "" ? null : Number(e.target.value) })
          }
          placeholder="—"
          className="h-9 w-full rounded-lg border border-zinc-200 px-2 text-sm outline-none focus:border-zinc-400"
        />
      </label>
      <label className="space-y-1">
        <span className="text-[10px] font-semibold text-zinc-500">{t("delivery.settings.eta")}</span>
        <input
          type="number"
          min={0}
          value={p.estimatedMinutes ?? ""}
          onChange={(e) =>
            onChange({ ...p, estimatedMinutes: e.target.value === "" ? null : Number(e.target.value) })
          }
          placeholder="—"
          className="h-9 w-full rounded-lg border border-zinc-200 px-2 text-sm outline-none focus:border-zinc-400"
        />
      </label>
    </div>
  );
}

export default function DeliveryZonesPanel({ value, onChange, embedded = false }) {
  const { t, locale } = useI18n();
  const delivery = useMemo(() => normalizeDeliverySettings(value), [value]);
  const [govSearch, setGovSearch] = useState("");
  const [nbSearch, setNbSearch] = useState("");
  const [activeGovTab, setActiveGovTab] = useState(delivery.governorateIds[0] ?? "");
  const [bulkFee, setBulkFee] = useState("3000");

  const summary = useMemo(() => getDeliverySummary({ delivery }), [delivery]);

  const allGovernorates = getGovernorates();
  const filteredGovernorates = allGovernorates.filter((g) => {
    const q = govSearch.trim().toLowerCase();
    if (!q) return true;
    return g.nameAr.toLowerCase().includes(q) || g.nameEn.toLowerCase().includes(q);
  });

  const zoneKey = (govId, nbId) => `${govId}:${nbId}`;
  const zoneMap = useMemo(() => {
    const map = new Map();
    for (const z of delivery.zones) map.set(zoneKey(z.governorateId, z.neighborhoodId), z);
    return map;
  }, [delivery.zones]);

  function patch(nextPartial) {
    onChange(normalizeDeliverySettings({ ...delivery, ...nextPartial }));
  }

  function toggleGovernorate(govId) {
    const set = new Set(delivery.governorateIds);
    if (set.has(govId)) {
      set.delete(govId);
      patch({
        governorateIds: [...set],
        zones: delivery.zones.filter((z) => z.governorateId !== govId),
      });
      if (activeGovTab === govId) setActiveGovTab([...set][0] ?? "");
    } else {
      set.add(govId);
      patch({ governorateIds: [...set] });
      if (!activeGovTab) setActiveGovTab(govId);
    }
  }

  function toggleNeighborhood(govId, nbId) {
    const key = zoneKey(govId, nbId);
    if (zoneMap.has(key)) {
      patch({ zones: delivery.zones.filter((z) => zoneKey(z.governorateId, z.neighborhoodId) !== key) });
    } else {
      patch({
        zones: [
          ...delivery.zones,
          createDeliveryZone({
            governorateId: govId,
            neighborhoodId: nbId,
            pricing: { baseFee: Number(bulkFee) || 3000 },
          }),
        ],
      });
    }
  }

  function updateZonePricing(govId, nbId, pricing) {
    patch({
      zones: delivery.zones.map((z) =>
        z.governorateId === govId && z.neighborhoodId === nbId ? { ...z, pricing } : z,
      ),
    });
  }

  function selectAllInGovernorate(govId) {
    const neighborhoods = getNeighborhoods({ governorateId: govId });
    const existing = new Set(delivery.zones.map((z) => zoneKey(z.governorateId, z.neighborhoodId)));
    const toAdd = neighborhoods
      .filter((n) => !existing.has(zoneKey(govId, n.id)))
      .map((n) =>
        createDeliveryZone({
          governorateId: govId,
          neighborhoodId: n.id,
          pricing: { baseFee: Number(bulkFee) || 3000 },
        }),
      );
    patch({ zones: [...delivery.zones, ...toAdd] });
  }

  function applyBulkFeeToSelected() {
    const fee = Number(bulkFee) || 0;
    patch({
      zones: delivery.zones.map((z) => ({
        ...z,
        pricing: { ...z.pricing, baseFee: fee },
      })),
    });
  }

  const tabGov = activeGovTab || delivery.governorateIds[0] || "";
  const tabNeighborhoods = searchNeighborhoods(nbSearch, {
    governorateIds: tabGov ? [tabGov] : delivery.governorateIds,
  });

  return (
    <div id="delivery" className="space-y-5 rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm">
      {!embedded ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("delivery.settings.title")}</h2>
            <p className="mt-1 text-sm text-zinc-600">{t("delivery.settings.subtitle")}</p>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-zinc-800">
            <Switch
              checked={delivery.enabled}
              onChange={(checked) => patch({ enabled: checked })}
              label={t("delivery.settings.enable")}
            />
            {t("delivery.settings.enable")}
          </label>
        </div>
      ) : (
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">{t("delivery.settings.title")}</h3>
          <p className="mt-1 text-xs text-zinc-600">{t("delivery.settings.subtitle")}</p>
        </div>
      )}

      {!delivery.enabled ? (
        <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
          {t("delivery.settings.disabledHint")}
        </p>
      ) : summary ? (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-900">
          {summary.deliverAll
            ? t("delivery.settings.summaryAll", { govCount: summary.govCount, nbCount: summary.neighborhoodCount })
            : t("delivery.settings.summaryZones", {
                govCount: summary.govCount,
                nbCount: summary.neighborhoodCount,
                minFee: summary.minFee,
                maxFee: summary.maxFee,
              })}
        </div>
      ) : null}

      {delivery.enabled ? (
        <>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-600">{t("delivery.settings.governorates")}</label>
            <input
              type="search"
              value={govSearch}
              onChange={(e) => setGovSearch(e.target.value)}
              placeholder={t("delivery.settings.searchGov")}
              className="h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
            />
            <div className="flex flex-wrap gap-2">
              {filteredGovernorates.map((g) => {
                const selected = delivery.governorateIds.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGovernorate(g.id)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      selected
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300",
                    )}
                  >
                    {governorateLabel(g, locale)}
                    {selected ? " ×" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {delivery.governorateIds.length > 0 ? (
            <>
              <div className="space-y-2 rounded-xl border border-zinc-100 bg-zinc-50/80 p-4">
                <p className="text-xs font-semibold text-zinc-600">{t("delivery.settings.defaultPricing")}</p>
                <p className="text-[11px] text-zinc-500">{t("delivery.settings.defaultPricingHint")}</p>
                <PricingFields
                  pricing={delivery.defaultPricing}
                  onChange={(p) => patch({ defaultPricing: p })}
                />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-zinc-600">{t("delivery.settings.neighborhoods")}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={250}
                      value={bulkFee}
                      onChange={(e) => setBulkFee(e.target.value)}
                      className="h-8 w-24 rounded-lg border border-zinc-200 px-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={applyBulkFeeToSelected}
                      disabled={!delivery.zones.length}
                      className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-semibold text-zinc-700 disabled:opacity-40"
                    >
                      {t("delivery.settings.bulkFee")}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 border-b border-zinc-100 pb-2">
                  {delivery.governorateIds.map((govId) => {
                    const g = allGovernorates.find((x) => x.id === govId);
                    if (!g) return null;
                    return (
                      <button
                        key={govId}
                        type="button"
                        onClick={() => setActiveGovTab(govId)}
                        className={cn(
                          "rounded-lg px-3 py-1.5 text-xs font-semibold",
                          tabGov === govId ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600",
                        )}
                      >
                        {governorateLabel(g, locale)}
                      </button>
                    );
                  })}
                </div>

                {tabGov ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="search"
                        value={nbSearch}
                        onChange={(e) => setNbSearch(e.target.value)}
                        placeholder={t("delivery.settings.searchNb")}
                        className="h-9 min-w-[180px] flex-1 rounded-lg border border-zinc-200 px-3 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => selectAllInGovernorate(tabGov)}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700"
                      >
                        {t("delivery.settings.selectAllGov")}
                      </button>
                    </div>

                    <p className="text-[11px] text-zinc-500">{t("delivery.settings.zonesHint")}</p>

                    <div className="max-h-80 space-y-2 overflow-y-auto">
                      {tabNeighborhoods.map((n) => {
                        const selected = zoneMap.has(zoneKey(tabGov, n.id));
                        const zone = zoneMap.get(zoneKey(tabGov, n.id));
                        return (
                          <div
                            key={n.id}
                            className={cn(
                              "rounded-xl border p-3",
                              selected ? "border-zinc-300 bg-white" : "border-zinc-100 bg-zinc-50/50",
                            )}
                          >
                            <label className="flex cursor-pointer items-center gap-2">
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => toggleNeighborhood(tabGov, n.id)}
                                className="rounded border-zinc-300"
                              />
                              <span className="text-sm font-medium text-zinc-900">{neighborhoodLabel(n, locale)}</span>
                            </label>
                            {selected && zone ? (
                              <div className="mt-3 border-t border-zinc-100 pt-3">
                                <PricingFields
                                  compact
                                  pricing={zone.pricing}
                                  onChange={(p) => updateZonePricing(tabGov, n.id, p)}
                                />
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : null}
              </div>
            </>
          ) : (
            <p className="text-sm text-amber-700">{t("delivery.settings.pickGovernorates")}</p>
          )}
        </>
      ) : null}
    </div>
  );
}
