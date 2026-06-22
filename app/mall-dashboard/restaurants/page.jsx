"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../lib/i18n/useI18n";
import MallPlanUsageBanner from "../../../components/mall-dashboard/MallPlanUsageBanner";
import { normalizeMallUsage } from "../../../lib/mall/mallUsage";

export default function MallRestaurantsPage() {
  const { t } = useI18n();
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

  // Form states
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("+964");
  const [menuName, setMenuName] = useState("");
  const [menuSlug, setMenuSlug] = useState("");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const loadRestaurants = () => {
    setLoading(true);
    Promise.all([menuApi.getMallRestaurants(), menuApi.getMallUsage().catch(() => null)])
      .then(([res, usageRes]) => {
        setRestaurants(res?.data || []);
        if (usageRes?.data) setUsage(normalizeMallUsage(usageRes.data));
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(t("mallDash.restaurants.loadError"));
        setLoading(false);
      });
  };

  const loadCategories = () => {
    menuApi.getMallCategories()
      .then((res) => setCategories(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setCategories([]));
  };

  useEffect(() => {
    loadRestaurants();
    loadCategories();
  }, []);

  const handlePhoneChange = (e) => {
    let val = e.target.value;
    // Strip non-digits except +
    let cleaned = val.replace(/[^\d+]/g, "");

    if (!cleaned.startsWith("+964")) {
      const digits = cleaned.replace(/\D/g, "");
      if (digits.startsWith("964")) {
        cleaned = "+" + digits;
      } else if (digits.startsWith("0")) {
        cleaned = "+964" + digits.slice(1);
      } else {
        cleaned = "+964" + digits;
      }
    }

    const prefix = "+964";
    const restDigits = cleaned.slice(prefix.length).replace(/\D/g, "");
    setOwnerPhone(prefix + restDigits);
  };

  const handleRestaurantNameChange = (e) => {
    const val = e.target.value;
    setMenuName(val);
    // Auto-generate slug
    const generated = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "") // remove non-alphanumeric except spaces and hyphens
      .trim()
      .replace(/\s+/g, "-") // replace spaces with hyphens
      .replace(/-+/g, "-"); // prevent multiple hyphens
    setMenuSlug(generated);
  };

  const handleStatusChange = async (menuId, nextStatus, endsAt = null) => {
    try {
      await menuApi.updateMallRestaurantStatus(menuId, { status: nextStatus, subscription_ends_at: endsAt });
      loadRestaurants();
    } catch (err) {
      alert(err.message || "Failed to update restaurant status");
    }
  };

  const handleUpdateSubscription = async (e) => {
    e.preventDefault();
    if (!subscriptionModalMenuId) return;
    const menu = restaurants.find(r => r.id === subscriptionModalMenuId);
    if (!menu) return;
    
    await handleStatusChange(subscriptionModalMenuId, menu.pivot.status, subscriptionDate || null);
    setSubscriptionModalMenuId(null);
    setSubscriptionDate("");
  };

  const openCategoryModal = (item) => {
    const ids = Array.isArray(item.mall_category_ids)
      ? item.mall_category_ids
      : (Array.isArray(item.mall_categories) ? item.mall_categories.map((c) => c.id) : []);
    setSelectedCategoryIds(ids.map(String));
    setCategoryModalMenuId(item.id);
  };

  const toggleCategory = (categoryId) => {
    const key = String(categoryId);
    setSelectedCategoryIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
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
      alert(err.message || "Failed to update categories");
    } finally {
      setCategorySaving(false);
    }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    if (!ownerName.trim() || !menuName.trim() || !menuSlug.trim()) {
      setFormError("All fields are required.");
      setFormLoading(false);
      return;
    }

    if (ownerPhone.length < 10) {
      setFormError("Please enter a valid phone number.");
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
      // Reset form
      setOwnerName("");
      setOwnerPhone("+964");
      setMenuName("");
      setMenuSlug("");
      loadRestaurants();
    } catch (err) {
      setFormError(err.message || "Failed to create restaurant. Phone number or URL slug might be already in use.");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6" dir="ltr">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mall Restaurants</h1>
          <p className="text-sm text-gray-500 mt-1">Manage restaurant brands operating inside your mall.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>Add Restaurant</Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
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

      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading restaurants...</div>
        ) : restaurants.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No restaurants joined your mall yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Brand / Restaurant Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Owner Contact</th>
                  <th className="p-4">Categories</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined At</th>
                  <th className="p-4">Subscription</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                {restaurants.map((item) => {
                  const status = item.pivot?.status || "pending";
                  const statusColors = {
                    active: "bg-green-50 text-green-700 border-green-200",
                    suspended: "bg-red-50 text-red-700 border-red-200",
                    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
                  };

                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="p-4 font-semibold text-gray-900">{item.name}</td>
                      <td className="p-4 font-mono text-xs">{item.slug}</td>
                      <td className="p-4">
                        <div>{item.user?.name || "—"}</div>
                        <div className="text-xs text-gray-500 font-mono mt-0.5">{item.user?.phone || "—"}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {(item.mall_categories || []).length > 0 ? (
                            item.mall_categories.map((cat) => (
                              <span key={cat.id} className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                                {cat.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColors[status] || 'bg-gray-50'}`}>
                          {status}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-500">
                        {item.pivot?.joined_at ? new Date(item.pivot.joined_at).toLocaleDateString() : "—"}
                      </td>
                      <td className="p-4 text-xs">
                        {item.pivot?.subscription_ends_at ? (
                          <span className={new Date(item.pivot.subscription_ends_at) < new Date() ? "text-red-600 font-bold" : "text-green-600 font-semibold"}>
                            {new Date(item.pivot.subscription_ends_at).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-gray-500">{t("mallDash.restaurants.noExpiry")}</span>
                        )}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => openCategoryModal(item)}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                        >
                          Categories
                        </button>
                        <button
                          onClick={() => {
                            setSubscriptionModalMenuId(item.id);
                            setSubscriptionDate(item.pivot?.subscription_ends_at ? item.pivot.subscription_ends_at.split('T')[0] : "");
                          }}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                        >
                          Set Sub.
                        </button>
                        {status === "active" ? (
                          <button
                            onClick={() => handleStatusChange(item.id, "suspended")}
                            className="text-xs font-semibold text-red-600 hover:text-red-800 transition"
                          >
                            Suspend
                          </button>
                        ) : status === "suspended" ? (
                          <button
                            onClick={() => handleStatusChange(item.id, "active")}
                            className="text-xs font-semibold text-green-600 hover:text-green-800 transition"
                          >
                            Reactivate
                          </button>
                        ) : status === "pending" ? (
                          <button
                            onClick={() => handleStatusChange(item.id, "active")}
                            className="text-xs font-semibold text-green-600 hover:text-green-800 transition"
                          >
                            Activate
                          </button>
                        ) : null}
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to remove "${item.name}" from your mall?`)) {
                              handleStatusChange(item.id, "removed");
                            }
                          }}
                          className="text-xs font-semibold text-gray-500 hover:text-gray-700 transition"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Restaurant Modal */}
      <Modal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Mall Restaurant"
      >
        <form onSubmit={handleCreateRestaurant} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {formError}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Restaurant/Brand Name</label>
            <input
              type="text"
              required
              value={menuName}
              onChange={handleRestaurantNameChange}
              placeholder="e.g. Burger Palace"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">URL Slug</label>
            <input
              type="text"
              required
              value={menuSlug}
              onChange={(e) => setMenuSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))}
              placeholder="e.g. burger-palace"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm font-mono focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Owner Full Name</label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="e.g. Ali Ahmed"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Owner Phone Number</label>
            <input
              type="tel"
              required
              value={ownerPhone}
              onChange={handlePhoneChange}
              placeholder="e.g. +9647700000000"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm font-mono focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsAddModalOpen(false)}
              disabled={formLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={formLoading}>
              {formLoading ? "Creating..." : "Create Restaurant"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!categoryModalMenuId}
        onClose={() => setCategoryModalMenuId(null)}
        title="Assign Mall Categories"
      >
        <form onSubmit={handleSaveCategories} className="space-y-4">
          {categories.length === 0 ? (
            <p className="text-sm text-gray-500">Create mall categories first from the Categories page.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {categories.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm">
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
              Cancel
            </Button>
            <Button type="submit" disabled={categorySaving || categories.length === 0}>
              {categorySaving ? "Saving..." : "Save Categories"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Subscription Modal */}
      <Modal
        open={!!subscriptionModalMenuId}
        onClose={() => setSubscriptionModalMenuId(null)}
        title="Set Subscription Expiry"
      >
        <form onSubmit={handleUpdateSubscription} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Expiry Date</label>
            <input
              type="date"
              value={subscriptionDate}
              onChange={(e) => setSubscriptionDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">Leave blank to have no expiry date.</p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSubscriptionModalMenuId(null)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Save Expiry Date
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
