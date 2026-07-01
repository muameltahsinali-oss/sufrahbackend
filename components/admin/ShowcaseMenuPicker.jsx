"use client";

import { useEffect, useId, useState } from "react";
import { adminApi } from "../../features/admin/admin.api";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";
import { StatusBadge } from "./StatusBadge";
import { cn } from "../ui/cn";

function menuInitials(name) {
  return (
    String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "—"
  );
}

function MenuOptionLogo({ logoUrl, name }) {
  const [failed, setFailed] = useState(false);
  const resolved = logoUrl ? resolveAssetUrl(logoUrl) : "";

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  if (resolved && !failed) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/5 bg-mist/40 p-1">
        <img src={resolved} alt="" onError={() => setFailed(true)} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-xs font-bold text-brand">
      {menuInitials(name)}
    </div>
  );
}

/**
 * @param {object} props
 * @param {(payload: { menu_id: number; label_ar?: string | null; label_en?: string | null }) => Promise<void>} props.onAdd
 * @param {boolean} [props.saving]
 */
export function ShowcaseMenuPicker({ onAdd, saving = false }) {
  const { t } = useI18n();
  const searchId = useId();
  const labelArId = useId();
  const labelEnId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [labelAr, setLabelAr] = useState("");
  const [labelEn, setLabelEn] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      return undefined;
    }

    setSearching(true);
    const timer = window.setTimeout(() => {
      (async () => {
        try {
          const res = await adminApi.searchShowcaseMenuOptions(q, 8);
          setResults(Array.isArray(res?.data) ? res.data : []);
          setSearchError("");
        } catch (e) {
          setResults([]);
          setSearchError(e?.message || "Error");
        } finally {
          setSearching(false);
        }
      })();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setSelected(null);
  }, [query]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selected || selected.already_added || saving) return;
    await onAdd({
      menu_id: selected.menu_id,
      label_ar: labelAr.trim() || null,
      label_en: labelEn.trim() || null,
    });
    setQuery("");
    setSelected(null);
    setLabelAr("");
    setLabelEn("");
    setResults([]);
    setShowAdvanced(false);
  }

  const previewSlug = selected?.slug || "";
  const previewHost = typeof window !== "undefined" ? window.location.host : "tawlah.rest";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FloatingInput
        id={searchId}
        label={t("admin.showcase.searchPlaceholder")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
      />

      {searching ? <p className="text-xs text-ash">{t("admin.showcase.searching")}</p> : null}
      {searchError ? <p className="text-xs text-red-600">{searchError}</p> : null}

      {!searching && query.trim().length >= 2 && results.length === 0 && !searchError ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-mist/20 px-4 py-3 text-sm text-graphite">
          {t("admin.showcase.noResults")}
        </p>
      ) : null}

      {results.length > 0 ? (
        <ul className="space-y-2" role="listbox" aria-label={t("admin.showcase.selectMenu")}>
          {results.map((row) => {
            const isSelected = selected?.menu_id === row.menu_id;
            const disabled = row.already_added;
            return (
              <li key={row.menu_id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={disabled}
                  onClick={() => !disabled && setSelected(row)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition",
                    disabled
                      ? "cursor-not-allowed border-black/5 bg-mist/20 opacity-70"
                      : isSelected
                        ? "border-brand/40 bg-brand/5 ring-1 ring-brand/20"
                        : "border-black/10 bg-white hover:border-brand/25 hover:bg-mist/20",
                  )}
                >
                  <MenuOptionLogo logoUrl={row.logo_url} name={row.name} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-ink">{row.name}</div>
                    <div className="mt-0.5 font-mono text-xs text-ash">/{row.slug}</div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {row.already_added ? (
                      <StatusBadge status="default" label={t("admin.showcase.alreadyAdded")} />
                    ) : row.owner_entitled ? (
                      <StatusBadge status="active" label={t("admin.showcase.entitled")} />
                    ) : (
                      <StatusBadge status="past_due" label={t("admin.showcase.notEntitled")} />
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {selected && !selected.already_added ? (
        <div className="rounded-xl border border-brand/15 bg-brand/5 px-4 py-3 text-sm">
          <p className="text-xs font-medium text-ash">{t("admin.showcase.selectedPreview")}</p>
          <p className="mt-1 font-mono text-ink">
            {previewHost}/{previewSlug}
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        className="text-xs font-semibold text-brand underline decoration-brand/30 underline-offset-2"
      >
        {t("admin.showcase.advancedLabels")}
      </button>

      {showAdvanced ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <FloatingInput id={labelArId} label={t("admin.showcase.labelAr")} value={labelAr} onChange={(e) => setLabelAr(e.target.value)} />
          <FloatingInput id={labelEnId} label={t("admin.showcase.labelEn")} value={labelEn} onChange={(e) => setLabelEn(e.target.value)} />
        </div>
      ) : null}

      <Button type="submit" loading={saving} disabled={!selected || selected.already_added}>
        {t("admin.showcase.addButton")}
      </Button>
    </form>
  );
}
