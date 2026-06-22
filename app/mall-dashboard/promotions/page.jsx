"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import MallPlanUsageBanner from "../../../components/mall-dashboard/MallPlanUsageBanner";
import { normalizeMallUsage } from "../../../lib/mall/mallUsage";

export default function MallPromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [usage, setUsage] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);

  // Form states
  const [menuId, setMenuId] = useState("");
  const [type, setType] = useState("featured");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [positionWeight, setPositionWeight] = useState(0);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [status, setStatus] = useState("active");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [promoRes, restRes, usageRes] = await Promise.all([
        menuApi.getMallPromotions(),
        menuApi.getMallRestaurants(),
        menuApi.getMallUsage().catch(() => null),
      ]);
      setPromotions(promoRes?.data || []);
      if (usageRes?.data) setUsage(normalizeMallUsage(usageRes.data));
      // Filter only active menus inside the mall
      const activeRests = (restRes?.data || []).filter(r => r.pivot?.status === "active");
      setRestaurants(activeRests);
    } catch (err) {
      console.error(err);
      setError("Failed to load promotion data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingPromotion(null);
    setMenuId(restaurants[0]?.id || "");
    setType("featured");
    setTitle("");
    setDescription("");
    setPositionWeight(0);
    setStartsAt("");
    setEndsAt("");
    setStatus("active");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (promo) => {
    setEditingPromotion(promo);
    setMenuId(promo.menu_id || "");
    setType(promo.type || "featured");
    setTitle(promo.title || "");
    setDescription(promo.description || "");
    setPositionWeight(promo.position_weight || 0);
    setStartsAt(promo.starts_at ? promo.starts_at.slice(0, 10) : "");
    setEndsAt(promo.ends_at ? promo.ends_at.slice(0, 10) : "");
    setStatus(promo.status || "active");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSavePromotion = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    if (!menuId) {
      setFormError("Please select a restaurant.");
      setFormLoading(false);
      return;
    }

    if (!title.trim()) {
      setFormError("Title is required.");
      setFormLoading(false);
      return;
    }

    const payload = {
      menu_id: Number(menuId),
      type,
      title: title.trim(),
      description: description.trim() || null,
      position_weight: type === "sponsored" ? Number(positionWeight) : 0,
      starts_at: startsAt || null,
      ends_at: endsAt || null,
      status,
    };

    try {
      if (editingPromotion) {
        await menuApi.updateMallPromotion(editingPromotion.id, payload);
      } else {
        await menuApi.createMallPromotion(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to save promotion.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeletePromotion = async (id) => {
    if (!confirm("Are you sure you want to delete this promotion?")) return;

    try {
      await menuApi.deleteMallPromotion(id);
      loadData();
    } catch (err) {
      alert(err.message || "Failed to delete promotion.");
    }
  };

  return (
    <div className="max-w-6xl space-y-6" dir="ltr">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promotions & Boosts</h1>
          <p className="text-sm text-gray-500 mt-1">Feature, schedule, and boost restaurants inside your mall discovery experience.</p>
        </div>
        <Button onClick={handleOpenAddModal} disabled={restaurants.length === 0}>
          Add Promotion
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {usage ? (
        <MallPlanUsageBanner
          metric="promotions"
          used={usage.usage.promotions}
          max={usage.limits.maxPromotions}
          atLimit={usage.promotionsAtLimit}
          nearLimit={usage.promotionsNearLimit && !usage.promotionsAtLimit}
        />
      ) : null}

      {restaurants.length === 0 && !loading ? (
        <div className="rounded-xl border border-yellow-250 bg-yellow-50 p-4 text-sm text-yellow-800">
          You must have active restaurants in your mall to create promotions. Go to <strong>Restaurants</strong> page to add them.
        </div>
      ) : null}

      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading promotions...</div>
        ) : promotions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No promotions scheduled yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Restaurant</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Promotion Details</th>
                  <th className="p-4">Weight / Boost</th>
                  <th className="p-4">Schedule (Starts → Ends)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                {promotions.map((promo) => {
                  const typeColors = {
                    featured: "bg-indigo-50 text-indigo-700 border-indigo-200",
                    week: "bg-purple-50 text-purple-700 border-purple-200",
                    sponsored: "bg-amber-50 text-amber-700 border-amber-200",
                  };

                  const typeLabels = {
                    featured: "Featured",
                    week: "Restaurant of the Week",
                    sponsored: "Sponsored Boost",
                  };

                  return (
                    <tr key={promo.id} className="hover:bg-gray-50">
                      <td className="p-4 font-semibold text-gray-900">{promo.menu?.name || `Restaurant #${promo.menu_id}`}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${typeColors[promo.type] || 'bg-gray-50'}`}>
                          {typeLabels[promo.type] || promo.type}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="font-medium">{promo.title}</div>
                        {promo.description && <div className="text-xs text-gray-500 mt-0.5">{promo.description}</div>}
                      </td>
                      <td className="p-4 font-mono text-xs">
                        {promo.type === "sponsored" ? `Weight: ${promo.position_weight}` : "—"}
                      </td>
                      <td className="p-4 text-xs text-gray-500">
                        {promo.starts_at ? new Date(promo.starts_at).toLocaleDateString() : "Immediate"} 
                        {" → "} 
                        {promo.ends_at ? new Date(promo.ends_at).toLocaleDateString() : "Indefinite"}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${promo.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                          {promo.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(promo)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeletePromotion(promo.id)}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 transition"
                        >
                          Delete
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

      {/* Add/Edit Modal */}
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPromotion ? "Edit Promotion" : "Create New Promotion"}
      >
        <form onSubmit={handleSavePromotion} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {formError}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Select Restaurant</label>
            <select
              value={menuId}
              onChange={(e) => setMenuId(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
              required
            >
              {restaurants.map(rest => (
                <option key={rest.id} value={rest.id}>{rest.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Promotion Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
            >
              <option value="featured">Featured Restaurant</option>
              <option value="week">Restaurant of the Week</option>
              <option value="sponsored">Sponsored Boost</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Promotion Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Featured by Mall"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Optional Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Try our special burger meal this weekend!"
              rows={3}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          {type === "sponsored" && (
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Position Weight (Sponsored Priority Boost)</label>
              <input
                type="number"
                value={positionWeight}
                onChange={(e) => setPositionWeight(Number(e.target.value))}
                placeholder="e.g. 10 (higher weights rank higher)"
                className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-gray-500">
                وزن أعلى = ظهور أقوى في المول (مزاد بسيط: زِد الوزن لترتيب أفضل بين العروض الممولة).
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Starts At (Optional)</label>
              <input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Ends At (Optional)</label>
              <input
                type="date"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
            >
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={formLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={formLoading}>
              {formLoading ? "Saving..." : "Save Promotion"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
