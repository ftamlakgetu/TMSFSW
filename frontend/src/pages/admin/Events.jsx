import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  MapPin,
  Users,
  CheckCircle2,
  SquarePen,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/events";

const TABS = ["Upcoming Events", "Calendar View", "Ongoing", "Past Events"];

const SEED_EVENTS = [
  {
    _id: "evt-1",
    title: "Gishen Mariam Annual Pilgrimage",
    venue: "Ambasel Woreda",
    woreda: "Ambasel",
    monthLabel: "Oct",
    dayLabel: "01",
    attendees: 120000,
    scheduleStatus: "Upcoming",
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=400&h=400&fit=crop",
  },
  {
    _id: "evt-2",
    title: "Meskel Demera Festival",
    venue: "Dessie Central Square",
    woreda: "Dessie",
    monthLabel: "Sep",
    dayLabel: "27",
    attendees: 45000,
    scheduleStatus: "Upcoming",
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=400&fit=crop",
  },
  {
    _id: "evt-3",
    title: "Wollo Cultural Music & Azmari Night",
    venue: "Ayteyef Hall Dessie",
    woreda: "Dessie",
    monthLabel: "Nov",
    dayLabel: "14",
    attendees: 1800,
    scheduleStatus: "Upcoming",
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=400&fit=crop",
  },
  {
    _id: "evt-4",
    title: "Timket Celebration at Lake Hayq",
    venue: "Tehuledere Woreda",
    woreda: "Tehuledere",
    monthLabel: "Jan",
    dayLabel: "19",
    attendees: 35000,
    scheduleStatus: "Upcoming",
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=400&fit=crop",
  },
  {
    _id: "evt-5",
    title: "South Wollo Artisan & Heritage Expo",
    venue: "Kombolcha Exhibition Ground",
    woreda: "Kombolcha",
    monthLabel: "Nov",
    dayLabel: "08",
    attendees: 6400,
    scheduleStatus: "Ongoing",
    status: "Published",
    imageUrl:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=400&h=400&fit=crop",
  },
  {
    _id: "evt-6",
    title: "Borena Sayint Seasonal Eco-Festival",
    venue: "Borena Woreda",
    woreda: "Borena Sayint",
    monthLabel: "Aug",
    dayLabel: "16",
    attendees: 3200,
    scheduleStatus: "Past",
    status: "Completed",
    imageUrl:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=400&fit=crop",
  },
];

// Highlighted calendar days matching the screenshot grid
const HIGHLIGHTED_DAYS = new Set([2, 3, 7, 8, 14, 21, 22]);

const CALENDAR_EVENT_DAYS = [
  { day: 2, eventIndex: 0 },
  { day: 3, eventIndex: 0 },
  { day: 7, eventIndex: 1 },
  { day: 8, eventIndex: 1 },
  { day: 14, eventIndex: 2 },
  { day: 21, eventIndex: 3 },
  { day: 22, eventIndex: 3 },
];

const CALENDAR_WEEKS = [
  [
    { day: 28, muted: true },
    { day: 29, muted: true },
    { day: 30, muted: true },
    { day: 1, muted: false },
    { day: 2, muted: false },
    { day: 3, muted: false },
    { day: 4, muted: false },
  ],
  [
    { day: 5, muted: false },
    { day: 6, muted: false },
    { day: 7, muted: false },
    { day: 8, muted: false },
    { day: 9, muted: false },
    { day: 10, muted: false },
    { day: 11, muted: false },
  ],
  [
    { day: 12, muted: false },
    { day: 13, muted: false },
    { day: 14, muted: false },
    { day: 15, muted: false },
    { day: 16, muted: false },
    { day: 17, muted: false },
    { day: 18, muted: false },
  ],
  [
    { day: 19, muted: false },
    { day: 20, muted: false },
    { day: 21, muted: false },
    { day: 22, muted: false },
    { day: 23, muted: false },
    { day: 24, muted: false },
    { day: 25, muted: false },
  ],
  [
    { day: 26, muted: false },
    { day: 27, muted: false },
    { day: 28, muted: false },
    { day: 29, muted: false },
    { day: 30, muted: false },
    { day: 31, muted: false },
    { day: 1, muted: true },
  ],
  [
    { day: 2, muted: true },
    { day: 3, muted: true },
    { day: 4, muted: true },
    { day: 5, muted: true },
    { day: 6, muted: true },
    { day: 7, muted: true },
    { day: 8, muted: true },
  ],
];

const INITIAL_FORM = {
  title: "",
  venue: "",
  woreda: "Dessie",
  monthLabel: "Oct",
  dayLabel: "01",
  attendees: "1000",
  scheduleStatus: "Upcoming",
  status: "Published",
  imageUrl:
    "https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=400&h=400&fit=crop",
};

const Events = () => {
  const [activeTab, setActiveTab] = useState("Upcoming Events");
  const [events, setEvents] = useState(SEED_EVENTS);
  const [highlights, setHighlights] = useState({
    totalScheduled: 18,
    activeVenuesLabel: "9 Woredas",
    registeredVendors: 124,
  });
  const [calendarYear, setCalendarYear] = useState(2023);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  const fetchEvents = useCallback(async () => {
    try {
      const params = new URLSearchParams({ tab: activeTab });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.events) && data.events.length > 0) {
        setEvents(data.events);
      }
      if (data.highlights) {
        setHighlights(data.highlights);
      }
    } catch {
      // Keep current events if backend is offline
    }
  }, [activeTab]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const openCreateModal = () => {
    setEditingEvent(null);
    setForm(INITIAL_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (evt) => {
    setEditingEvent(evt);
    setForm({
      title: evt.title || "",
      venue: evt.venue || "",
      woreda: evt.woreda || "Dessie",
      monthLabel: evt.monthLabel || "Oct",
      dayLabel: evt.dayLabel || "01",
      attendees: String(evt.attendees ?? 0),
      scheduleStatus: evt.scheduleStatus || "Upcoming",
      status: evt.status || "Published",
      imageUrl: evt.imageUrl || INITIAL_FORM.imageUrl,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      ...form,
      attendees: Number(form.attendees) || 0,
      dayLabel: String(form.dayLabel || "01").padStart(2, "0"),
    };

    try {
      const res = await fetch(
        editingEvent ? `${API_URL}/${editingEvent._id}` : API_URL,
        {
          method: editingEvent ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to save event.");
        return;
      }
      setModalOpen(false);
      fetchEvents();
    } catch {
      setError("Network error while saving event.");
    }
  };

  const displayedEvents = events.filter((evt) => {
    if (activeTab === "Upcoming Events" || activeTab === "Calendar View") {
      return evt.scheduleStatus === "Upcoming" || !evt.scheduleStatus;
    }
    if (activeTab === "Ongoing") return evt.scheduleStatus === "Ongoing";
    if (activeTab === "Past Events") return evt.scheduleStatus === "Past";
    return true;
  });

  const calendarEventsForDay = (day) =>
    CALENDAR_EVENT_DAYS.filter((item) => item.day === day)
      .map((item) => displayedEvents[item.eventIndex])
      .filter(Boolean);

  return (
    <div className="-m-3 sm:-m-4 min-h-[calc(100vh-4rem)] bg-[#F4F6F9] p-3 text-slate-800">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Events</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Schedule cultural festivals, religious pilgrimages, and seasonal tourism events in South Wollo Zone.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs self-start"
        >
          <Plus size={14} />
          <span>Create Event</span>
        </button>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-5 overflow-x-auto text-xs">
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

      {/* Main 2-Column Layout: Left Events List, Right Monthly Calendar + Event Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_278px] gap-5 items-start">
        {/* Left Column (8 cols) */}
        <div className="space-y-4">
          {activeTab === "Calendar View" ? (
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCalendarYear((year) => year - 1)}
                  className="p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Previous year"
                >
                  <ChevronLeft size={15} />
                </button>
                <h2 className="text-sm font-bold text-slate-900">
                  Monthly {calendarYear}
                </h2>
                <button
                  type="button"
                  onClick={() => setCalendarYear((year) => year + 1)}
                  className="p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Next year"
                >
                  <ChevronRight size={15} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[700px]">
                  <div className="grid grid-cols-7 border-l border-t border-slate-200 bg-slate-50 text-center text-[11px] font-semibold text-slate-600">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                      <div key={day} className="border-r border-b border-slate-200 py-2">
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 border-l border-slate-200">
                    {CALENDAR_WEEKS.flat().map((cell, index) => (
                      <div
                        key={`${cell.day}-${index}`}
                        className={`min-h-[76px] border-r border-b border-slate-200 p-1.5 ${
                          cell.muted ? "bg-slate-50 text-slate-400" : "bg-white text-slate-800"
                        }`}
                      >
                        <span className="text-[11px]">{cell.day}</span>
                        {!cell.muted && (
                          <div className="space-y-1">
                            {calendarEventsForDay(cell.day).map((event, eventIndex) => (
                              <button
                                key={`${event._id}-${eventIndex}`}
                                type="button"
                                onClick={() => openEditModal(event)}
                                title={event.title}
                                className="block w-full truncate rounded bg-[#0D9488] px-1 py-0.5 text-left text-[9px] font-semibold text-white hover:bg-teal-700"
                              >
                                {event.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : displayedEvents.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-xs text-slate-500">
              No events in this tab yet. Click <strong>+ Create Event</strong> to schedule one.
            </div>
          ) : (
            displayedEvents.map((evt) => (
              <div
                key={evt._id}
                className="bg-white rounded-lg border border-slate-200/80 p-3 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* Thumbnail */}
                  <img
                    src={evt.imageUrl}
                    alt={evt.title}
                    className="w-24 h-20 rounded-lg object-cover shrink-0 bg-slate-100"
                  />

                  {/* Date Badge (Month + Day) */}
                  <div className="w-11 shrink-0 rounded-md overflow-hidden border border-slate-200 text-center">
                    <div className="bg-[#0D9488] text-white text-[10px] font-semibold py-0.5">
                      {evt.monthLabel}
                    </div>
                    <div className="bg-slate-50 text-slate-900 text-sm font-bold py-1 leading-none">
                      {evt.dayLabel}
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 truncate">
                      {evt.title}
                    </h2>

                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                      <MapPin size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{evt.venue}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <Users size={12} className="text-slate-400" />
                        <span>{Number(evt.attendees).toLocaleString()} attendees</span>
                      </span>

                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded">
                        <CheckCircle2 size={11} />
                        <span>{evt.status}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Edit Button */}
                <button
                  type="button"
                  onClick={() => openEditModal(evt)}
                  className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-md shrink-0"
                >
                  <SquarePen size={13} />
                  <span>Edit</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Right Column (4 cols): Monthly Calendar + Event Highlights */}
        <div className="space-y-3">
          {/* Monthly Calendar Widget */}
          <div className="bg-white rounded-lg border border-slate-200/80 p-3 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setCalendarYear((y) => y - 1)}
                className="p-1 text-slate-400 hover:text-slate-700"
                aria-label="Previous year"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="text-xs font-bold text-slate-800">
                Monthly {calendarYear}
              </span>
              <button
                type="button"
                onClick={() => setCalendarYear((y) => y + 1)}
                className="p-1 text-slate-400 hover:text-slate-700"
                aria-label="Next year"
              >
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-500 mb-1.5">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
              {CALENDAR_WEEKS.flat().map((cell, idx) => {
                const isHighlighted = !cell.muted && HIGHLIGHTED_DAYS.has(cell.day);
                return (
                  <div
                    key={idx}
                    className={`h-7 flex items-center justify-center rounded-md text-[11px] font-medium ${
                      isHighlighted
                        ? "bg-[#0D9488] text-white font-semibold"
                        : cell.muted
                        ? "text-slate-300"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {cell.day}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Event Highlights Card */}
          <div className="bg-white rounded-lg border border-slate-200/80 p-3 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Event Highlights</h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total Scheduled</span>
                <span className="font-bold text-slate-900">{highlights.totalScheduled}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Active Venues</span>
                <span className="font-bold text-slate-900">{highlights.activeVenuesLabel}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Registered Vendors</span>
                <span className="font-bold text-slate-900">{highlights.registeredVendors}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Event Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editingEvent ? "Edit Event" : "Create Event"}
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
                <label className="block font-semibold mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Gishen Mariam Annual Pilgrimage"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Venue / Location *</label>
                  <input
                    type="text"
                    required
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="e.g., Ambasel Woreda"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Attendees</label>
                  <input
                    type="number"
                    min="0"
                    value={form.attendees}
                    onChange={(e) => setForm({ ...form, attendees: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Month</label>
                  <select
                    value={form.monthLabel}
                    onChange={(e) => setForm({ ...form, monthLabel: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                  >
                    {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map(
                      (m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Day</label>
                  <input
                    type="text"
                    maxLength="2"
                    value={form.dayLabel}
                    onChange={(e) => setForm({ ...form, dayLabel: e.target.value })}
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
                  {editingEvent ? "Update Event" : "Save Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;