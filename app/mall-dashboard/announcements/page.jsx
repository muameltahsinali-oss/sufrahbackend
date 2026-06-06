"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";

export default function MallAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("active");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const loadAnnouncements = () => {
    setLoading(true);
    menuApi.getMallAnnouncements()
      .then(res => {
        setAnnouncements(res?.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("Failed to load announcements.");
        setLoading(false);
      });
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleOpenAddModal = () => {
    setEditingAnnouncement(null);
    setTitle("");
    setContent("");
    setStatus("active");
    setStartsAt("");
    setEndsAt("");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ann) => {
    setEditingAnnouncement(ann);
    setTitle(ann.title || "");
    setContent(ann.content || "");
    setStatus(ann.status || "active");
    setStartsAt(ann.starts_at ? ann.starts_at.slice(0, 10) : "");
    setEndsAt(ann.ends_at ? ann.ends_at.slice(0, 10) : "");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    if (!title.trim()) {
      setFormError("Title is required.");
      setFormLoading(false);
      return;
    }

    const payload = {
      title: title.trim(),
      content: content.trim() || null,
      status: status,
      starts_at: startsAt || null,
      ends_at: endsAt || null,
    };

    try {
      if (editingAnnouncement) {
        await menuApi.updateMallAnnouncement(editingAnnouncement.id, payload);
      } else {
        await menuApi.createMallAnnouncement(payload);
      }
      setIsModalOpen(false);
      loadAnnouncements();
    } catch (err) {
      setFormError(err.message || "Failed to save announcement.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;

    try {
      await menuApi.deleteMallAnnouncement(id);
      loadAnnouncements();
    } catch (err) {
      alert(err.message || "Failed to delete announcement.");
    }
  };

  return (
    <div className="max-w-6xl space-y-6" dir="ltr">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mall Announcements</h1>
          <p className="text-sm text-gray-500 mt-1">Publish promotions, offers, or news to customers viewing your mall.</p>
        </div>
        <Button onClick={handleOpenAddModal}>Add Announcement</Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading announcements...</div>
        ) : announcements.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No announcements created yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Title</th>
                  <th className="p-4">Content Preview</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Starts At</th>
                  <th className="p-4">Ends At</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                {announcements.map((ann) => {
                  const statusColors = {
                    active: "bg-green-50 text-green-700 border-green-200",
                    disabled: "bg-gray-50 text-gray-500 border-gray-200",
                  };

                  return (
                    <tr key={ann.id} className="hover:bg-gray-50">
                      <td className="p-4 font-semibold text-gray-900">{ann.title}</td>
                      <td className="p-4 text-gray-500 max-w-xs truncate">{ann.content || "—"}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColors[ann.status] || 'bg-gray-50'}`}>
                          {ann.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-500">{ann.starts_at ? new Date(ann.starts_at).toLocaleDateString() : "—"}</td>
                      <td className="p-4 text-xs text-gray-500">{ann.ends_at ? new Date(ann.ends_at).toLocaleDateString() : "—"}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(ann)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAnnouncement(ann.id)}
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
        title={editingAnnouncement ? "Edit Announcement" : "Add Announcement"}
      >
        <form onSubmit={handleSaveAnnouncement} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {formError}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Eid Mubarak Offers!"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Content Details</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describe details of the announcement/offer here..."
              rows={4}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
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
              {formLoading ? "Saving..." : "Save Announcement"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
