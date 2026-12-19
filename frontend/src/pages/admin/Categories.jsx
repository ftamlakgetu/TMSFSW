import React, { useState, useEffect, useCallback } from "react";
import { Plus, X } from "lucide-react";

const API_URL = "http://localhost:5000/api/categories";

const SEED_CATEGORIES = [
  {
    _id: "cat-1",
    name: "Lakes & Wetlands",
    description:
      "Highland freshwater crater lakes, birdlife habitats, and boat landing routes.",
    sitesCount: 6,
    woredasCount: 3,
    highlightsText: "Lake Hayq, Lake Ardibo",
    status: "Active",
  },
  {
    _id: "cat-2",
    name: "National Parks & Wildlife",
    description:
      "Protected Afro-alpine reserves home to Ethiopian wolves and gelada herds.",
    sitesCount: 4,
    woredasCount: 3,
    highlightsText: "Borena Sayint Wrk-Amba",
    status: "Active",
  },
  {
    _id: "cat-3",
    name: "Religious & Monastic Sites",
    description:
      "Historic Orthodox monasteries, mosques, manuscripts, and pilgrimage peaks.",
    sitesCount: 11,
    woredasCount: 7,
    highlightsText: "Gishen Debre Kerbe, Hayq Istifanos",
    status: "Active",
  },
  {
    _id: "cat-4",
    name: "Historical Palaces & Museums",
    description:
      "Architectural monuments, royal residences, and curated regional archives.",
    sitesCount: 5,
    woredasCount: 2,
    highlightsText: "Ayteyef Hall, Dessie Museum",
    status: "Active",
  },
  {
    _id: "cat-5",
    name: "Viewpoints & Escarpments",
    description:
      "Panoramic hiking overlooks, sunset ridges, and terraced valley passes.",
    sitesCount: 5,
    woredasCount: 4,
    highlightsText: "Tosa Felana, Ambasel Ridge",
    status: "Active",
  },
  {
    _id: "cat-6",
    name: "Community Ecotourism",
    description:
      "Locally operated coffee ceremonies, handicraft cooperatives, and village stays.",
    sitesCount: 3,
    woredasCount: 2,
    highlightsText: "Kutaber Highland Homestays",
    status: "Draft",
  },
];

const INITIAL_FORM = {
  name: "",
  description: "",
  sitesCount: "1",
  woredasCount: "1",
  highlightsText: "",
  status: "Active",
};

const Categories = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [categories, setCategories] = useState(SEED_CATEGORIES);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      const params = new URLSearchParams({ status: activeFilter });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
    } catch {
      // Keep current list if backend is offline
    }
  }, [activeFilter]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const allCount = categories.length;
  const activeCount = categories.filter((c) => c.status === "Active").length;
  const draftCount = categories.filter((c) => c.status === "Draft").length;

  // Use seed baseline counts if still on initial 6 items and backend hasn't overridden
  const totalCategories = allCount;
  const publishedGroups = activeCount;
  const classifiedSites = categories.reduce((sum, c) => sum + (Number(c.sitesCount) || 0), 0);
  const largestGroup =
    categories.length > 0
      ? [...categories].sort((a, b) => (b.sitesCount || 0) - (a.sitesCount || 0))[0]?.name
      : "N/A";

  const visibleCategories =
    activeFilter === "All"
      ? categories
      : categories.filter((c) => c.status === activeFilter);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      ...form,
      sitesCount: Number(form.sitesCount) || 0,
      woredasCount: Number(form.woredasCount) || 1,
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Unable to add category.");
        return;
      }
      setModalOpen(false);
      setForm(INITIAL_FORM);
      fetchCategories();
    } catch {
      setError("Network error while saving category.");
    }
  };

  const tabs = [
    { key: "All", label: `All Categories (${allCount})` },
    { key: "Active", label: `Active (${activeCount})` },
    { key: "Draft", label: `Draft (${draftCount})` },
  ];

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Categories</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize natural landmarks, heritage sites, wildlife reserves, and community tourism routes in South Wollo Zone.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setForm(INITIAL_FORM);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs self-start"
        >
          <Plus size={14} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-5 text-xs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveFilter(tab.key)}
            className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeFilter === tab.key
                ? "border-[#0D9488] text-[#0D9488]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Total Categories</p>
          <p className="text-xl font-bold text-slate-900">{totalCategories}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Published Groups</p>
          <p className="text-xl font-bold text-slate-900">{publishedGroups}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Classified Sites</p>
          <p className="text-xl font-bold text-slate-900">{classifiedSites}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Largest Group</p>
          <p className="text-base font-bold text-slate-900 truncate">{largestGroup}</p>
        </div>
      </div>

      {/* 3-Column Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleCategories.map((cat) => (
          <div
            key={cat._id}
            className="bg-white rounded-lg border border-slate-200/80 p-4 flex flex-col justify-between shadow-2xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <h2 className="text-sm font-bold text-slate-900 leading-snug">
                  {cat.name}
                </h2>
                <span className="text-xs font-semibold text-[#0D9488] shrink-0">
                  {cat.sitesCount} sites
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed mb-4">
                {cat.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
              <span className="text-slate-400 truncate">
                {cat.woredasCount} woredas
                {cat.highlightsText ? ` · ${cat.highlightsText}` : ""}
              </span>
              <span
                className={`font-semibold shrink-0 ${
                  cat.status === "Active" ? "text-[#0D9488]" : "text-amber-600"
                }`}
              >
                {cat.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">Add Category</h2>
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

            <form onSubmit={handleCreateCategory} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Lakes & Wetlands"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description *</label>
                <textarea
                  rows="3"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the landmarks or attractions in this category..."
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Sites Count</label>
                  <input
                    type="number"
                    min="0"
                    value={form.sitesCount}
                    onChange={(e) => setForm({ ...form, sitesCount: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Woredas Count</label>
                  <input
                    type="number"
                    min="0"
                    value={form.woredasCount}
                    onChange={(e) => setForm({ ...form, woredasCount: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Featured Sites / Woredas</label>
                  <input
                    type="text"
                    value={form.highlightsText}
                    onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                    placeholder="e.g., Lake Hayq, Lake Ardibo"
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
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;