"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { menuApi } from "../../../features/menu/menu.api";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../lib/i18n/useI18n";
import MallPlanUsageBanner from "../../../components/mall-dashboard/MallPlanUsageBanner";
import MallPageHeader from "../../../components/mall-dashboard/MallPageHeader";
import MallEmptyState from "../../../components/mall-dashboard/MallEmptyState";
import MallRestaurantStatusBadge from "../../../components/mall-dashboard/MallRestaurantStatusBadge";
import { normalizeMallUsage } from "../../../lib/mall/mallUsage";
import { cn } from "../../../components/ui/cn";

const STATUS_FILTERS = ["all", "active", "pending", "suspended"];

function RestaurantActions({ item, t, onCategories, onSubscription, onStatusChange, onRemove }) {
  const status = item.pivot?.status || "pending";

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onCategories(item)}
        className="rounded-lg border border-black/8 px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand/5"
      >
        {t("mallDash.restaurants.action.categories")}
      </button>
      <button
        type="button"
        onClick={() => onSubscription(item)}
        className="rounded-lg border border-black/8 px-2.5 py-1 text-xs font-semibold text-ink hover:bg-mist"
      >
        {t("mallDash.restaurants.action.subscription")}
      </button>
      {status === "active" ? (
        <button
          type="button"
          onClick={() => onStatusChange(item.id, "suspended")}
          className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
        >
          {t("mallDash.restaurants.action.suspend")}
        </button>
      ) : status === "suspended" ? (
        <button
          type="button"
          onClick={() => onStatusChange(item.id, "active")}
          className="rounded-lg border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          {t("mallDash.restaurants.action.reactivate")}
        </button>
      ) : status === "pending" ? (
        <button
          type="button"
          onClick={() => onStatusChange(item.id, "active")}
          className="rounded-lg border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          {t("mallDash.restaurants.action.activate")}
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => onRemove(item)}
        className="rounded-lg border border-black/8 px-2.5 py-1 text-xs font-semibold text-graphite hover:bg-black/5"
      >
        {t("mallDash.restaurants.action.remove")}
      </button>
    </div>
  );
}

export default function MallRestaurantsPage() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const initialFilter = searchParams?.get("status");
  const [statusFilter, setStatusFilter] = useState(
    STATUS_FILTERS.includes(initialFilter) ? initialFilter : "all",
  );
  const [usage, setUsage] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [subscriptionModalMenuId, setSubscriptionModalMenuId] = useState(null);
  const [subscriptionDate, setSubscriptionDate] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryModalMenuId, setCategoryModalMenuId] = useState(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [categorySaving, setCategorySaving] = useState(false);
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("+964");
  const [menuName, setMenuName] = useState("");
  const [menuSlug, setMenuSlug] = useState("");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const loadRestaurants = useCallback(() => {
    setLoading(true);
    Promise.all([menuApi.getMallRestaurants(), menuApi.getMallUsage().catch(() => null)])
      .then(([res, usageRes]) => {
        setRestaurants(res?.data || []);
        if (usageRes?.data) setUsage(normalizeMallUsage(usageRes.data));
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(t("mallDash.restaurants.loadError"));
        setLoading(false);
      });
  }, [t]);

  const loadCategories = useCallback(() => {
    menuApi
      .getMallCategories()
      .then((res) => setCategories(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    loadRestaurants();
    loadCategories();
  }, [loadRestaurants, loadCategories]);

  useEffect(() => {
    const param = searchParams?.get("status");
    if (STATUS_FILTERS.includes(param)) setStatusFilter(param);
  }, [searchParams]);

  const filteredRestaurants = useMemo(() => {
    if (statusFilter === "all") return restaurants;
    return restaurants.filter((item) => (item.pivot?.status || "pending") === statusFilter);
  }, [restaurants, statusFilter]);

  const handlePhoneChange = (e) => {
    let cleaned = e.target.value.replace(/[^\d+]/g, "");
    if (!cleaned.startsWith("+964")) {
      const digits = cleaned.replace(/\D/g, "");
      if (digits.startsWith("964")) cleaned = `+${digits}`;
      else if (digits.startsWith("0")) cleaned = `+964${digits.slice(1)}`;
      else cleaned = `+964${digits}`;
    }
    const prefix = "+964";
    const restDigits = cleaned.slice(prefix.length).replace(/\D/g, "");
    setOwnerPhone(prefix + restDigits);
  };

  const handleRestaurantNameChange = (e) => {
    const val = e.target.value;
    setMenuName(val);
    const generated = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    setMenuSlug(generated);
  };

  const handleStatusChange = async (menuId, nextStatus, endsAt = null) => {
    try {
      await menuApi.updateMallRestaurantStatus(menuId, { status: nextStatus, subscription_ends_at: endsAt });
      loadRestaurants();
    } catch (err) {
      alert(err.message || t("mallDash.restaurants.statusError"));
    }
  };

  const handleUpdateSubscription = async (e) => {
    e.preventDefault();
    if (!subscriptionModalMenuId) return;
    const menu = restaurants.find((r) => r.id === subscriptionModalMenuId);
    if (!menu) return;
    await handleStatusChange(subscriptionModalMenuId, menu.pivot.status, subscriptionDate || null);
    setSubscriptionModalMenuId(null);
    setSubscriptionDate("");
  };

  const openCategoryModal = (item) => {
    const ids = Array.isArray(item.mall_category_ids)
      ? item.mall_category_ids
      : Array.isArray(item.mall_categories)
        ? item.mall_categories.map((c) => c.id)
        : [];
    setSelectedCategoryIds(ids.map(String));
    setCategoryModalMenuId(item.id);
  };

  const openSubscriptionModal = (item) => {
    setSubscriptionModalMenuId(item.id);
    setSubscriptionDate(item.pivot?.subscription_ends_at ? item.pivot.subscription_ends_at.split("T")[0] : "");
  };

  const handleRemove = (item) => {
    if (window.confirm(t("mallDash.restaurants.confirmRemove").replace("{name}", item.name))) {
      handleStatusChange(item.id, "removed");
    }
  };

  const toggleCategory = (categoryId) => {
    const key = String(categoryId);
    setSelectedCategoryIds((prev) => (prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]));
  };

  const handleSaveCategories = async (e) => {
    e.preventDefault();
    if (!categoryModalMenuId) return;
    setCategorySaving(true);
    try {
      await menuApi.updateMallRestaurantCategories(categoryModalMenuId, {
        category_ids: selectedCategoryIds.map((id) => Number(id)),
      });
      setCategoryModalMenuId(null);
      setSelectedCategoryIds([]);
      loadRestaurants();
    } catch (err) {
      alert(err.message || t("mallDash.restaurants.categoriesError"));
    } finally {
      setCategorySaving(false);
    }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    if (!ownerName.trim() || !menuName.trim() || !menuSlug.trim()) {
      setFormError(t("mallDash.restaurants.form.required"));
      setFormLoading(false);
      return;
    }

    if (ownerPhone.length < 10) {
      setFormError(t("mallDash.restaurants.form.phoneInvalid"));
      setFormLoading(false);
      return;
    }

    try {
      await menuApi.createMallRestaurant({
        owner_name: ownerName.trim(),
        owner_phone: ownerPhone.trim(),
        menu_name: menuName.trim(),
        menu_slug: menuSlug.trim(),
      });
      setIsAddModalOpen(false);
      setOwnerName("");
      setOwnerPhone("+964");
      setMenuName("");
      setMenuSlug("");
      loadRestaurants();
    } catch (err) {
      setFormError(err.message || t("mallDash.restaurants.form.createError"));
    } finally {
      setFormLoading(false);
    }
  };

  const filterLabels = {
    all: t("mallDash.restaurants.filter.all"),
    active: t("mallDash.restaurants.filter.active"),
    pending: t("mallDash.restaurants.filter.pending"),
    suspended: t("mallDash.restaurants.filter.suspended"),
  };

  const inputClass =
    "w-full rounded-xl border border-black/10 px-4 py-2 text-sm text-ink focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/10";

  return (
    <div className="max-w-6xl space-y-6">
      <MallPageHeader
        title={t("mallDash.restaurants.title")}
        subtitle={t("mallDash.restaurants.subtitle")}
        actions={<Button onClick={() => setIsAddModalOpen(true)}>{t("mallDash.restaurants.add")}</Button>}
      />

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      ) : null}

      {usage ? (
        <MallPlanUsageBanner
          metric="restaurants"
          used={usage.usage.restaurants}
          max={usage.limits.maxRestaurants}
          atLimit={usage.restaurantsAtLimit}
          nearLimit={usage.restaurantsNearLimit && !usage.restaurantsAtLimit}
        />
      ) : null}

      {!loading && restaurants.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                statusFilter === key
                  ? "border-brand bg-brand/10 text-brand"
                  : "border-black/8 text-graphite hover:bg-black/5",
              )}
            >
              {filterLabels[key]}
            </button>
          ))}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-black/8 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-graphite">{t("mallDash.restaurants.loading")}</div>
        ) : restaurants.length === 0 ? (
          <MallEmptyState
            title={t("mallDash.restaurants.empty")}
            actionLabel={t("mallDash.restaurants.emptyCta")}
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : filteredRestaurants.length === 0 ? (
          <MallEmptyState title={t("mallDash.restaurants.empty")} />
        ) : (
          <>
            <div className="space-y-3 p-4 md:hidden">
              {filteredRestaurants.map((item) => {
                const status = item.pivot?.status || "pending";
                const subEnds = item.pivot?.subscription_ends_at;
                const subExpired = subEnds && new Date(subEnds) < new Date();

                return (
                  <article key={item.id} className="rounded-xl border border-black/8 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-ink">{item.name}</h3>
                        <p className="mt-0.5 font-mono text-xs text-graphite">{item.slug}</p>
                      </div>
                      <MallRestaurantStatusBadge status={status} />
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-graphite">
                      <p>
                        {item.user?.name || "—"} · {item.user?.phone || "—"}
                      </p>
                      <p>
                        {t("mallDash.restaurants.col.joined")}:{" "}
                        {item.pivot?.joined_at ? new Date(item.pivot.joined_at).toLocaleDateString() : "—"}
                      </p>
                      <p>
                        {t("mallDash.restaurants.col.subscription")}:{" "}
                        {subEnds ? (
                          <span className={subExpired ? "font-semibold text-rose-600" : "font-semibold text-emerald-700"}>
                            {subExpired ? t("mallDash.restaurants.expired") : new Date(subEnds).toLocaleDateString()}
                          </span>
                        ) : (
                          t("mallDash.restaurants.noExpiry")
                        )}
                      </p>
                    </div>

                    {(item.mall_categories || []).length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {item.mall_categories.map((cat) => (
                          <span
                            key={cat.id}
                            className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand"
                          >
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-4">
                      <RestaurantActions
                        item={item}
                        t={t}
                        onCategories={openCategoryModal}
                        onSubscription={openSubscriptionModal}
                        onStatusChange={handleStatusChange}
                        onRemove={handleRemove}
                      />
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-black/8 bg-mist/50 text-xs font-semibold uppercase tracking-wider text-graphite">
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.name")}</th>
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.slug")}</th>
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.owner")}</th>
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.categories")}</th>
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.status")}</th>
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.joined")}</th>
                    <th className="p-4 text-start">{t("mallDash.restaurants.col.subscription")}</th>
                    <th className="p-4 text-end">{t("mallDash.restaurants.col.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 text-ink">
                  {filteredRestaurants.map((item) => {
                    const status = item.pivot?.status || "pending";
                    const subEnds = item.pivot?.subscription_ends_at;
                    const subExpired = subEnds && new Date(subEnds) < new Date();

                    return (
                      <tr key={item.id} className="hover:bg-mist/30">
                        <td className="p-4 font-semibold">{item.name}</td>
                        <td className="p-4 font-mono text-xs text-graphite">{item.slug}</td>
                        <td className="p-4">
                          <div>{item.user?.name || "—"}</div>
                          <div className="mt-0.5 font-mono text-xs text-graphite">{item.user?.phone || "—"}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex max-w-[180px] flex-wrap gap-1">
                            {(item.mall_categories || []).length > 0 ? (
                              item.mall_categories.map((cat) => (
                                <span
                                  key={cat.id}
                                  className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand"
                                >
                                  {cat.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-graphite">—</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <MallRestaurantStatusBadge status={status} />
                        </td>
                        <td className="p-4 text-xs text-graphite">
                          {item.pivot?.joined_at ? new Date(item.pivot.joined_at).toLocaleDateString() : "—"}
                        </td>
                        <td className="p-4 text-xs">
                          {subEnds ? (
                            <span className={subExpired ? "font-bold text-rose-600" : "font-semibold text-emerald-700"}>
                              {subExpired ? t("mallDash.restaurants.expired") : new Date(subEnds).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-graphite">{t("mallDash.restaurants.noExpiry")}</span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex justify-end">
                            <RestaurantActions
                              item={item}
                              t={t}
                              onCategories={openCategoryModal}
                              onSubscription={openSubscriptionModal}
                              onStatusChange={handleStatusChange}
                              onRemove={handleRemove}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <Modal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title={t("mallDash.restaurants.addTitle")}>
        <form onSubmit={handleCreateRestaurant} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{formError}</div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-graphite">{t("mallDash.restaurants.form.name")}</label>
            <input
              type="text"
              required
              value={menuName}
              onChange={handleRestaurantNameChange}
              placeholder={t("mallDash.restaurants.form.namePlaceholder")}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-graphite">{t("mallDash.restaurants.form.slug")}</label>
            <input
              type="text"
              required
              value={menuSlug}
              onChange={(e) => setMenuSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))}
              placeholder={t("mallDash.restaurants.form.slugPlaceholder")}
              className={cn(inputClass, "font-mono")}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-graphite">{t("mallDash.restaurants.form.ownerName")}</label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder={t("mallDash.restaurants.form.ownerNamePlaceholder")}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-graphite">{t("mallDash.restaurants.form.ownerPhone")}</label>
            <input
              type="tel"
              required
              value={ownerPhone}
              onChange={handlePhoneChange}
              placeholder={t("mallDash.restaurants.form.ownerPhonePlaceholder")}
              className={cn(inputClass, "font-mono")}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)} disabled={formLoading}>
              {t("mallDash.restaurants.form.cancel")}
            </Button>
            <Button type="submit" disabled={formLoading}>
              {formLoading ? t("mallDash.restaurants.form.creating") : t("mallDash.restaurants.form.create")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!categoryModalMenuId}
        onClose={() => setCategoryModalMenuId(null)}
        title={t("mallDash.restaurants.categoriesTitle")}
      >
        <form onSubmit={handleSaveCategories} className="space-y-4">
          {categories.length === 0 ? (
            <p className="text-sm text-graphite">{t("mallDash.restaurants.categoriesEmpty")}</p>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {categories.map((cat) => (
                <label
                  key={cat.id}
                  className="flex items-center gap-2 rounded-lg border border-black/8 px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(String(cat.id))}
                    onChange={() => toggleCategory(cat.id)}
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCategoryModalMenuId(null)}>
              {t("mallDash.restaurants.form.cancel")}
            </Button>
            <Button type="submit" disabled={categorySaving || categories.length === 0}>
              {categorySaving ? t("mallDash.restaurants.categoriesSaving") : t("mallDash.restaurants.categoriesSave")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!subscriptionModalMenuId}
        onClose={() => setSubscriptionModalMenuId(null)}
        title={t("mallDash.restaurants.subscriptionTitle")}
      >
        <form onSubmit={handleUpdateSubscription} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-graphite">
              {t("mallDash.restaurants.subscriptionDate")}
            </label>
            <input
              type="date"
              value={subscriptionDate}
              onChange={(e) => setSubscriptionDate(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-graphite">{t("mallDash.restaurants.subscriptionHint")}</p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setSubscriptionModalMenuId(null)}>
              {t("mallDash.restaurants.form.cancel")}
            </Button>
            <Button type="submit">{t("mallDash.restaurants.subscriptionSave")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
