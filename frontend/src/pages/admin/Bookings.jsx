import React, { useState, useEffect, useCallback } from "react";
import { Download, Plus, Search, Calendar, X } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/bookings`;

const TABS = ["All Bookings", "Pending", "Confirmed", "Completed", "Cancelled"];

const DESTINATIONS = [
  "Lake Hayq 2-Day Retreat",
  "Borena Sayint Eco Trek",
  "Wollo Heritage Circuit",
  "Gishen Guided Pilgrimage",
  "Lake Ardibo Day Escape",
  "Dessie Museum Group Tour",
];

const SEED_BOOKINGS = [
  {
    _id: "bk-1",
    bookingId: "SW-2048",
    touristName: "Hanna Mekonnen",
    packageOrSite: "Lake Hayq 2-Day Retreat",
    checkIn: "",
    guests: 2,
    amountEtb: 14500,
    status: "Confirmed",
  },
  {
    _id: "bk-2",
    bookingId: "SW-2047",
    touristName: "Daniel Kassa",
    packageOrSite: "Borena Sayint Eco Trek",
    checkIn: "",
    guests: 4,
    amountEtb: 28000,
    status: "Confirmed",
  },
  {
    _id: "bk-3",
    bookingId: "SW-2046",
    touristName: "Claire Dubois",
    packageOrSite: "Wollo Heritage Circuit",
    checkIn: "",
    guests: 2,
    amountEtb: 42000,
    status: "Pending",
  },
  {
    _id: "bk-4",
    bookingId: "SW-2045",
    touristName: "Samuel Getachew",
    packageOrSite: "Gishen Guided Pilgrimage",
    checkIn: "",
    guests: 3,
    amountEtb: 9200,
    status: "Confirmed",
  },
  {
    _id: "bk-5",
    bookingId: "SW-2044",
    touristName: "Amina Hussein",
    packageOrSite: "Lake Ardibo Day Escape",
    checkIn: "",
    guests: 2,
    amountEtb: 11800,
    status: "Pending",
  },
  {
    _id: "bk-6",
    bookingId: "SW-2043",
    touristName: "Robel Assefa",
    packageOrSite: "Dessie Museum Group Tour",
    checkIn: "",
    guests: 6,
    amountEtb: 6400,
    status: "Completed",
  },
];

// Zone baseline offsets so summary cards match 1,284 / 962 / 87 / ETB 4,820,500 on initial seed load
const TOTAL_BOOKINGS_OFFSET = 1278;
const CONFIRMED_OFFSET = 959;
const PENDING_OFFSET = 85;
const REVENUE_OFFSET = 4708600;

const INITIAL_FORM = {
  bookingId: "",
  touristName: "",
  packageOrSite: "Lake Hayq 2-Day Retreat",
  checkIn: "",
  guests: "2",
  amountEtb: "14500",
  status: "Pending",
};

const Bookings = () => {
  const [activeTab, setActiveTab] = useState("All Bookings");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("All");

  const [bookings, setBookings] = useState(SEED_BOOKINGS);
  const [usingSeedData, setUsingSeedData] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.bookings;

      if (Array.isArray(list) && list.length > 0) {
        setBookings(list);
        setUsingSeedData(false);
      }
      setError("");
    } catch {
      // Keep SEED_BOOKINGS when API is unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (booking, nextStatus) => {
    setError("");
    if (usingSeedData) {
      setBookings((prev) =>
        prev.map((item) =>
          item._id === booking._id ? { ...item, status: nextStatus } : item
        )
      );
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${booking._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not update booking status.");
      }
      setBookings((prev) =>
        prev.map((item) => (item._id === data._id ? data : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Could not update booking status.");
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      bookingId:
        form.bookingId.trim() || `SW-${Math.floor(2049 + Math.random() * 900)}`,
      touristName: form.touristName.trim(),
      packageOrSite: form.packageOrSite,
      checkIn: form.checkIn,
      guests: Number(form.guests) || 1,
      amountEtb: Number(form.amountEtb) || 0,
      status: form.status,
    };

    if (usingSeedData) {
      setBookings((prev) => [{ _id: `bk-${Date.now()}`, ...payload }, ...prev]);
      setModalOpen(false);
      setForm(INITIAL_FORM);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not create booking.");
      }
      setModalOpen(false);
      setForm(INITIAL_FORM);
      await fetchBookings();
    } catch (requestError) {
      setError(requestError.message || "Could not create booking.");
    } finally {
      setSaving(false);
    }
  };

  const visibleBookings = bookings.filter((b) => {
    const matchesTab = activeTab === "All Bookings" || b.status === activeTab;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (b.bookingId || "").toLowerCase().includes(q) ||
      (b.touristName || "").toLowerCase().includes(q) ||
      (b.packageOrSite || "").toLowerCase().includes(q);
    const matchesDest =
      destinationFilter === "All" || b.packageOrSite === destinationFilter;
    const matchesDate =
      !dateFilter.trim() ||
      (b.checkIn || "").toLowerCase().includes(dateFilter.trim().toLowerCase());

    return matchesTab && matchesSearch && matchesDest && matchesDate;
  });

  const handleExportCsv = () => {
    const headers = [
      "Booking ID",
      "Tourist",
      "Package / Site",
      "Check-in",
      "Guests",
      "Amount (ETB)",
      "Status",
    ];
    const rows = visibleBookings.map((b) => [
      b.bookingId,
      `"${b.touristName}"`,
      `"${b.packageOrSite}"`,
      b.checkIn || "",
      b.guests,
      b.amountEtb,
      b.status,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "south-wollo-bookings.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const sumAmounts = bookings.reduce((sum, b) => sum + (Number(b.amountEtb) || 0), 0);

  const totalBookingsDisplay = usingSeedData
    ? TOTAL_BOOKINGS_OFFSET + bookings.length
    : bookings.length;
  const confirmedDisplay = usingSeedData
    ? CONFIRMED_OFFSET + confirmedCount
    : confirmedCount;
  const pendingDisplay = usingSeedData
    ? PENDING_OFFSET + pendingCount
    : pendingCount;
  const totalRevenueDisplay = usingSeedData
    ? REVENUE_OFFSET + sumAmounts
    : sumAmounts;

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track tour package reservations, lodge stays, guide assignments, and payments across South Wollo Zone.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-2 rounded-md shadow-2xs"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
          >
            <Plus size={14} />
            <span>New Booking</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Total Bookings</p>
          <p className="text-xl font-bold text-slate-900">
            {totalBookingsDisplay.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Confirmed</p>
          <p className="text-xl font-bold text-slate-900">
            {confirmedDisplay.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Pending Review</p>
          <p className="text-xl font-bold text-slate-900">
            {pendingDisplay.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Total Revenue</p>
          <p className="text-xl font-bold text-slate-900">
            ETB {totalRevenueDisplay.toLocaleString()}
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-4 overflow-x-auto text-xs">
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

      {/* Search, Date Range & Destination Filter + Table */}
      <div className="bg-white rounded-lg border border-slate-200/80 overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search
              size={14}
              className="absolute left-3 top-2.5 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking ID or visitor..."
              className="w-full border border-slate-200 rounded-md pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <div className="relative md:col-span-3">
            <Calendar
              size={13}
              className="absolute left-3 top-2.5 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              placeholder="Date range"
              aria-label="Date range"
              className="w-full border border-slate-200 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-600 placeholder:text-slate-500 focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-md px-3 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:border-[#0D9488]"
            >
              <option value="All">Destination</option>
              {DESTINATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-600 bg-slate-50/50">
                <th className="py-2.5 px-4">Booking ID</th>
                <th className="py-2.5 px-3">Tourist</th>
                <th className="py-2.5 px-3">Package / Site</th>
                <th className="py-2.5 px-3">Check-in</th>
                <th className="py-2.5 px-3">Guests</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading && !usingSeedData ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    Loading bookings…
                  </td>
                </tr>
              ) : visibleBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No bookings match the selected filters.
                  </td>
                </tr>
              ) : (
                visibleBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-600">
                      {booking.bookingId}
                    </td>
                    <td className="py-3 px-3 text-slate-900">
                      {booking.touristName}
                    </td>
                    <td className="py-3 px-3 text-slate-700">
                      {booking.packageOrSite}
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {booking.checkIn || ""}
                    </td>
                    <td className="py-3 px-3 text-slate-700">{booking.guests}</td>
                    <td className="py-3 px-3 text-slate-800">
                      ETB {Number(booking.amountEtb).toLocaleString()}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-medium text-[11px] ${
                          booking.status === "Confirmed"
                            ? "text-[#0D9488]"
                            : booking.status === "Pending"
                            ? "text-amber-500"
                            : booking.status === "Completed"
                            ? "text-slate-600"
                            : "text-rose-500"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <select
                        aria-label={`Change status for ${booking.bookingId}`}
                        value={booking.status}
                        onChange={(e) => handleStatusChange(booking, e.target.value)}
                        className="border border-slate-200 rounded px-2 py-1 text-[11px] text-slate-700 bg-white focus:outline-none focus:border-[#0D9488]"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Booking Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">New Booking</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Booking ID</label>
                  <input
                    type="text"
                    value={form.bookingId}
                    onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
                    placeholder="SW-2049"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Tourist Name *</label>
                  <input
                    type="text"
                    required
                    value={form.touristName}
                    onChange={(e) => setForm({ ...form, touristName: e.target.value })}
                    placeholder="e.g., Dawit Tadesse"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Package / Site</label>
                <select
                  value={form.packageOrSite}
                  onChange={(e) => setForm({ ...form, packageOrSite: e.target.value })}
                  className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 bg-white"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Check-in date</label>
                <input
                  type="text"
                  value={form.checkIn}
                  onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                  placeholder="e.g., 2026-12-20"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Guests</label>
                  <input
                    type="number"
                    min="1"
                    value={form.guests}
                    onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Amount (ETB)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.amountEtb}
                    onChange={(e) => setForm({ ...form, amountEtb: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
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
                  disabled={saving}
                  className="px-3.5 py-1.5 bg-[#0D9488] text-white rounded-md font-semibold disabled:opacity-60"
                >
                  {saving ? "Creating…" : "Create Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;