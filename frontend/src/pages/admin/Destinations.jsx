import React, { useState, useEffect, useCallback } from "react";
import { Plus, X } from "lucide-react";

const API_URL = "http://localhost:5000/api/tours";

const CATEGORY_TABS = [
  "All Destinations",
  "Lakes & Nature",
  "Religious Heritage",
  "Historical Sites",
  "Viewpoints",
];

const CATEGORIES = [
  "Lakes & Nature",
  "Religious Heritage",
  "Historical Sites",
  "Viewpoints",
];

const SEED_DESTINATIONS = [
  {
    _id: "dest-1",
    name: "Lake Hayq Monastery",
    woreda: "Tehuledere Woreda",
    category: "Religious Heritage",
    rating: 4.9,
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&h=450&fit=crop",
  },
  {
    _id: "dest-2",
    name: "Borena Sayint National Park",
    woreda: "Sayint Woreda",
    category: "Lakes & Nature",
    rating: 4.8,
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&h=450&fit=crop",
  },
  {
    _id: "dest-3",
    name: "Gishen Debre Kerbe",
    woreda: "Ambasel Woreda",
    category: "Religious Heritage",
    rating: 4.9,
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&h=450&fit=crop",
  },
  {
    _id: "dest-4",
    name: "Ayteyef Hall",
    woreda: "Dessie City",
    category: "Historical Sites",
    rating: 4.6,
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&h=450&fit=crop",
  },
  {
    _id: "dest-5",
    name: "Tosa Felana Viewpoint",
    woreda: "Dessie City",
    category: "Viewpoints",
    rating: 4.7,
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&h=450&fit=crop",
  },
  {
    _id: "dest-6",
    name: "Lake Ardibo",
    woreda: "Tehuledere Woreda",
    category: "Lakes & Nature",
    rating: 4.7,
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&h=450&fit=crop",
  },
];

const INITIAL_FORM = {
  name: "",
  woreda: "Dessie City",
  category: "Lakes & Nature",
  rating: "4.7",
  status: "Published",
  imageUrl: "",
  description: "",
};

const Destinations = () => {
  const [activeTab, setActiveTab] = useState("All Destinations");
  const [destinations, setDestinations] = useState(SEED_DESTINATIONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  const fetchDestinations = useCallback(async () => {
    try {
      const params = new URLSearchParams({ category: activeTab });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      const list = data.destinations || data.tours;
      if (Array.isArray(list) && list.length > 0) {
        setDestinations(list);
      }
    } catch {
      // Keep current list if backend is offline
    }
  }, [activeTab]);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || "",
      woreda: item.woreda || "",
      category: item.category || "Lakes & Nature",
      rating: String(item.rating ?? "4.5"),
      status: item.status || "Published",
      imageUrl: item.imageUrl || "",
      description: item.description || "",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      ...form,
      rating: Number(form.rating) || 4.5,
    };

    try {
      const res = await fetch(
        editingItem ? `${API_URL}/${editingItem._id}` : API_URL,
        {
          method: editingItem ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not save destination.");
        return;
      }
      setModalOpen(false);
      fetchDestinations();
    } catch {
      setError("Network error while saving destination.");
    }
  };

  const displayedItems =
    activeTab === "All Destinations"
      ? destinations
      : destinations.filter((d) => d.category === activeTab);

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Destinations</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage natural landmarks, religious heritage sites, and cultural attractions across South Wollo Zone.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs self-start"
        >
          <Plus size={14} />
          <span>Add Destination</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-6 overflow-x-auto text-xs">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab
                ? "border-[#0D9488] text-[#0D9488]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 3-Column Destination Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedItems.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs flex flex-col"
          >
            <div className="h-44 w-full overflow-hidden bg-slate-100">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-snug">
                    {item.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{item.woreda}</p>
                </div>
                <span className="text-xs font-semibold text-amber-500 shrink-0">
                  ★ {Number(item.rating).toFixed(1)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                    item.status === "Published"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {item.status}
                </span>

                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1 rounded-md"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Destination Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editingItem ? "Edit Destination" : "Add Destination"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <p className="mb-3 text-xs text-rose-600 bg-rose-50 p-2 rounded">{error}</p>
            )}

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Destination Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Lake Hayq Monastery"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Woreda / Location *</label>
                  <input
                    type="text"
                    required
                    value={form.woreda}
                    onChange={(e) => setForm({ ...form, woreda: e.target.value })}
                    placeholder="e.g., Tehuledere Woreda"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Rating (0 - 5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 bg-white"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Image URL *</label>
                <input
                  type="url"
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 border border-slate-300 rounded-md font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-[#0D9488] text-white rounded-md font-semibold"
                >
                  {editingItem ? "Update" : "Save Destination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Destinations;