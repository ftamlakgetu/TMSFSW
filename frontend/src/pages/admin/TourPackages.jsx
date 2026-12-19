import React, { useState, useEffect, useCallback } from "react";
import { MapPin } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/tour-packages`;

const TABS = ["All Packages", "Featured", "Multi-Day", "Day Trips"];

const SEED_PACKAGES = [
  {
    _id: "pkg-1",
    title: "Lake Hayq 2-Day Monastery Retreat",
    routeSummary: "Tehuledere · 2 Days · 1 Night",
    packageType: "Multi-Day",
    featured: true,
    priceEtb: 14500,
    bookingsCount: 312,
    status: "Active",
    artworkType: "lake",
  },
  {
    _id: "pkg-2",
    title: "Borena Sayint Afro-Alpine Trek",
    routeSummary: "Sayint · Legambo · 4 Days · 3 Nights",
    packageType: "Multi-Day",
    featured: true,
    priceEtb: 28000,
    bookingsCount: 184,
    status: "Active",
    artworkType: "mountains",
  },
  {
    _id: "pkg-3",
    title: "Gishen Debre Kerbe Heritage Circuit",
    routeSummary: "Ambasel · 2 Days · 1 Night",
    packageType: "Multi-Day",
    featured: true,
    priceEtb: 16200,
    bookingsCount: 249,
    status: "Active",
    artworkType: "monastery",
  },
  {
    _id: "pkg-4",
    title: "Dessie & Ayteyef Historical Walk",
    routeSummary: "Dessie · 1 Day · 6 Hours",
    packageType: "Day Trips",
    featured: false,
    priceEtb: 4800,
    bookingsCount: 196,
    status: "Active",
    artworkType: "palace",
  },
  {
    _id: "pkg-5",
    title: "Lake Ardibo & Kalu Eco Escape",
    routeSummary: "Tehuledere · Kalu · 1 Day · Full Day",
    packageType: "Day Trips",
    featured: false,
    priceEtb: 6900,
    bookingsCount: 142,
    status: "Active",
    artworkType: "lake",
  },
  {
    _id: "pkg-6",
    title: "Tosa Felana Sunrise & Kutaber Trail",
    routeSummary: "Dessie · Kutaber · 1 Day · 8 Hours",
    packageType: "Day Trips",
    featured: false,
    priceEtb: 5600,
    bookingsCount: 88,
    status: "Paused",
    artworkType: "ridge",
  },
];

const PackageArtwork = ({ type }) => {
  if (type === "lake") {
    return (
      <svg viewBox="0 0 400 180" className="w-full h-full object-cover" preserveAspectRatio="none">
        <rect width="400" height="180" fill="#CFE7EC" />
        <circle cx="315" cy="42" r="14" fill="#FDE68A" />
        <path d="M0 105 Q90 62 195 105 T400 95 L400 120 L0 120 Z" fill="#467A72" />
        <rect y="112" width="400" height="68" fill="#5CA4B5" />
        <ellipse cx="200" cy="136" rx="34" ry="11" fill="#77B893" />
        <rect x="192" y="124" width="16" height="9" rx="1" fill="#8C6239" />
      </svg>
    );
  }

  if (type === "monastery") {
    return (
      <svg viewBox="0 0 400 180" className="w-full h-full object-cover" preserveAspectRatio="none">
        <rect width="400" height="180" fill="#D4E8EE" />
        <circle cx="200" cy="36" r="12" fill="#FEF08A" />
        <polygon points="85,120 200,56 315,120" fill="#6E8E86" />
        <rect x="195" y="46" width="10" height="14" fill="#FFFFFF" />
        <rect y="118" width="400" height="62" fill="#E8E4D8" />
      </svg>
    );
  }

  if (type === "palace") {
    return (
      <svg viewBox="0 0 400 180" className="w-full h-full object-cover" preserveAspectRatio="none">
        <rect width="400" height="180" fill="#D5E4E2" />
        <rect y="138" width="400" height="42" fill="#8E9B90" />
        <rect x="135" y="66" width="130" height="72" fill="#B78C6A" />
        <polygon points="126,68 200,32 274,68" fill="#6E4F3A" />
        <rect x="155" y="84" width="16" height="16" fill="#4B3B2E" />
        <rect x="192" y="84" width="16" height="16" fill="#4B3B2E" />
        <rect x="229" y="84" width="16" height="16" fill="#4B3B2E" />
      </svg>
    );
  }

  if (type === "ridge") {
    return (
      <svg viewBox="0 0 400 180" className="w-full h-full object-cover" preserveAspectRatio="none">
        <rect width="400" height="180" fill="#D2E6EC" />
        <circle cx="310" cy="40" r="13" fill="#FDE68A" />
        <path d="M0 110 Q110 68 230 105 T400 84 L400 180 L0 180 Z" fill="#5D8A76" />
        <path d="M0 135 Q150 96 400 124 L400 180 L0 180 Z" fill="#436E5C" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 180" className="w-full h-full object-cover" preserveAspectRatio="none">
      <rect width="400" height="180" fill="#D5E7EB" />
      <polygon points="10,180 125,62 245,180" fill="#4A7A68" />
      <polygon points="135,180 265,54 395,180" fill="#356152" />
    </svg>
  );
};

const TourPackages = () => {
  const [activeTab, setActiveTab] = useState("All Packages");
  const [packages, setPackages] = useState(SEED_PACKAGES);
  const [usingSeedData, setUsingSeedData] = useState(true);

  const fetchPackages = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.packages;

      if (Array.isArray(list) && list.length > 0) {
        setPackages(list);
        setUsingSeedData(false);
      }
    } catch {
      // Keep SEED_PACKAGES displayed when backend is offline
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handleToggleStatus = async (pkg) => {
    const nextStatus = pkg.status === "Active" ? "Paused" : "Active";

    setPackages((prev) =>
      prev.map((item) =>
        item._id === pkg._id ? { ...item, status: nextStatus } : item
      )
    );

    if (usingSeedData) return;

    try {
      const res = await fetch(`${API_URL}/${pkg._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setPackages((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
      }
    } catch {
      // Keep optimistic toggle on network error
    }
  };

  const visiblePackages = packages.filter((pkg) => {
    if (activeTab === "All Packages") return true;
    if (activeTab === "Featured") return Boolean(pkg.featured);
    return pkg.packageType === activeTab;
  });

  const activeCount = packages.filter((pkg) => pkg.status === "Active").length;

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tour Packages</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Publish curated itineraries, multi-day highland treks, and guided day excursions with transparent ETB pricing.
          </p>
        </div>

        <span className="text-xs text-slate-400 shrink-0">
          {activeCount} of {packages.length} active
        </span>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-6 overflow-x-auto text-xs">
        {TABS.map((tab) => (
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

      {/* 3-Column Tour Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visiblePackages.map((pkg) => (
          <div
            key={pkg._id}
            className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs flex flex-col"
          >
            <div className="h-36 w-full overflow-hidden bg-slate-100">
              <PackageArtwork type={pkg.artworkType} />
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div className="mb-4">
                <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-1">
                  <MapPin size={11} className="text-slate-400 shrink-0" />
                  <span className="truncate">{pkg.routeSummary}</span>
                </div>

                <h2 className="text-sm font-bold text-slate-900 leading-snug">
                  {pkg.title}
                </h2>
              </div>

              <div className="flex items-end justify-between gap-2 pt-1">
                <div>
                  <p className="text-sm font-bold text-slate-900 leading-tight">
                    ETB {Number(pkg.priceEtb).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {Number(pkg.bookingsCount).toLocaleString()} bookings
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(pkg)}
                  className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
                    pkg.status === "Active"
                      ? "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      : "bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200/60"
                  }`}
                >
                  {pkg.status}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TourPackages;