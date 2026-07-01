"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { useI18n } from "../../lib/i18n/useI18n";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";
import { cn } from "../ui/cn";

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {string|number} props.menuId
 * @param {"item"|"category"} props.targetKind
 * @param {(storedRef: string) => void | Promise<void>} props.onSelect
 */
export function MenuImageLibraryModal({ open, onClose, menuId, targetKind, onSelect }) {
  const { t, isAr } = useI18n();
  const [tab, setTab] = useState("photos");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pickingId, setPickingId] = useState(null);
  const [error, setError] = useState("");

  const photoTypes = useMemo(() => {
    if (targetKind === "category") return ["category"];
    return ["item"];
  }, [targetKind]);

  const load = useCallback(async () => {
    if (!open || !menuId) return;
    setLoading(true);
    setError("");
    try {
      const types = tab === "icons" ? ["icon"] : photoTypes;
      const res = await menuApi.listMediaLibrary({
        types,
        q: search.trim() || undefined,
      });
      setItems(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("admin.api.missing"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [open, menuId, tab, photoTypes, search, t]);

  useEffect(() => {
    if (!open) return;
    setTab("photos");
    setSearch("");
    setError("");
  }, [open, targetKind]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  async function handlePick(entry) {
    if (!menuId || pickingId) return;
    setPickingId(entry.id);
    setError("");
    try {
      const kind = targetKind === "category" ? "category" : "item";
      const res = await menuApi.pickLibraryImage(menuId, { library_id: entry.id, kind });
      const storedRef = res?.data?.path || res?.data?.key || res?.data?.url || "";
      if (!storedRef) throw new Error("Missing image path");
      await onSelect(storedRef);
      onClose();
    } catch (e) {
      setError(e?.message || t("admin.api.missing"));
    } finally {
      setPickingId(null);
    }
  }

  const title = t("mediaLibrary.choose");
  const description =
    targetKind === "category"
      ? isAr
        ? "اختر صورة غلاف للقسم"
        : "Pick a cover image for this category"
      : isAr
        ? "اختر صورة للصنف"
        : "Pick an image for this dish";

  return (
    <Modal open={open} title={title} description={description} onClose={onClose} className="max-w-3xl">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("photos")}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium",
              tab === "photos" ? "border-brand/30 bg-brand/10 text-brand" : "border-zinc-200 text-zinc-600",
            )}
          >
            {t("mediaLibrary.tabPhotos")}
          </button>
          {targetKind !== "category" ? (
            <button
              type="button"
              onClick={() => setTab("icons")}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium",
                tab === "icons" ? "border-brand/30 bg-brand/10 text-brand" : "border-zinc-200 text-zinc-600",
              )}
            >
              {t("mediaLibrary.tabIcons")}
            </button>
          ) : null}
        </div>

        <FloatingInput label={t("mediaLibrary.search")} value={search} onChange={(e) => setSearch(e.target.value)} />

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        {loading ? (
          <p className="text-sm text-zinc-500">{t("mediaLibrary.loading")}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-zinc-500">{t("mediaLibrary.empty")}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {items.map((entry) => {
              const label = (isAr ? entry.label_ar : entry.label_en) || entry.label_en || entry.label_ar || "";
              const src = resolveAssetUrl(entry.image_path || entry.image_url);
              const busy = pickingId === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  disabled={Boolean(pickingId)}
                  onClick={() => handlePick(entry)}
                  className={cn(
                    "group overflow-hidden rounded-xl border border-zinc-200 bg-white text-start transition hover:border-brand/40 hover:shadow-sm",
                    busy && "opacity-60",
                  )}
                >
                  <div className={cn("bg-mist/30", tab === "icons" ? "aspect-square p-3" : "aspect-square")}>
                    {src ? (
                      <img
                        src={src}
                        alt=""
                        className={cn(
                          "h-full w-full",
                          tab === "icons" ? "object-contain" : "object-cover",
                        )}
                      />
                    ) : null}
                  </div>
                  {label ? (
                    <p className="truncate px-2 py-1.5 text-xs text-zinc-700 group-hover:text-brand">{label}</p>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
