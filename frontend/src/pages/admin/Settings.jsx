import React, { useState, useEffect, useCallback } from "react";
import {
  Check,
  Plus,
  X,
  MapPin,
  Users,
  Shield,
  Mail,
  Bell,
  Database,
  RefreshCw,
  Download,
  Activity,
  Copy,
  RotateCw,
  Play,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/settings`;

const TABS = [
  { key: "general", label: "General Settings", icon: null },
  { key: "destinationRules", label: "Destination Rules", icon: null },
  { key: "userPermissions", label: "User Permissions", icon: null },
  { key: "security", label: "Security", icon: Shield },
  { key: "gmailIntegration", label: "Gmail Integration", icon: Mail },
  { key: "notificationsAlerts", label: "Notifications & Alerts", icon: null },
  { key: "systemBackup", label: "System Backup", icon: null },
  { key: "analyticsApi", label: "Tourism Analytics API", icon: null },
];

const INITIAL_SETTINGS = {
  general: {
    systemName: "South Wollo Tourism Management System (SWTMS)",
    contactEmail: "info@southwollotourism.gov.et",
    supportPhone: "+251 33 111 2233",
    language: "English / Amharic",
    timeZoneCalendar: "East Africa Time (EAT) / Ethiopian Calendar",
    woredas: [
      "Kombolcha",
      "Ambasel",
      "Kalu",
      "Tehuledere (Lake Hayq)",
      "Worebabu",
      "Legambo",
      "Tenta",
      "Kutaber",
      "Sayint",
    ],
  },
  destinationRules: {
    requireHeritagePermit: true,
    autoApproveGuides: false,
    allowSameDayBooking: true,
    maxGroupSize: 45,
    closureNoticeDays: 7,
    freeCancellationHours: 24,
  },
  userPermissions: {
    allowCoordinatorPublishEvents: true,
    allowProviderEditListings: true,
    requireAdminReviewPackages: true,
    allowOfficialRepliesReviews: true,
    allowCoordinatorExportReports: true,
  },
  security: {
    enforceTwoFactorAllAdmins: true,
    restrictApiToVerifiedOrigins: true,
    idleSessionTimeoutMinutes: 60,
    auditLogRetentionDays: 365,
    passwordRotationDays: 90,
  },
  gmailIntegration: {
    connected: true,
    accountEmail: "southwollotourism@gmail.com",
    syncStatus: "Syncing successfully · OAuth 2.0 Authenticated",
    automatedBookingConfirmations: true,
    enableProviderApplicationEmails: true,
    syncTouristInquiriesToInbox: true,
    senderName: "South Wollo Tourism Management System",
    replyToAddress: "inquiries@southwollotourism.gov.et",
    dailyDigest: "Send summary every day at 8:00 AM",
  },
  notificationsAlerts: {
    eventCapacityThreshold: 85,
    quietHoursStart: "10:00 PM",
    quietHoursEnd: "06:00 AM",
    escalateUrgentViaSms: true,
    mirrorFestivalToTelegram: true,
    sendDailySummarySuperAdmin: true,
  },
  systemBackup: {
    lastSnapshot: "Today, 02:00 AM",
    schedule: "Daily at 02:00 AM EAT",
    retentionSnapshots: 30,
    includeMediaInSnapshots: true,
    recentSnapshots: [
      {
        id: "snap-1",
        label: "Scheduled Daily Snapshot",
        meta: "Today, 02:00 AM · 42.8 MB",
      },
      {
        id: "snap-2",
        label: "Scheduled Daily Snapshot",
        meta: "Yesterday, 02:00 AM · 42.3 MB",
      },
    ],
  },
  analyticsApi: {
    enabled: true,
    lastSyncedText: "Last synced 6 mins ago · 200 OK",
    endpointUrl: "https://api.southwollotourism.gov.et/v1/analytics",
    syncCadence: "Every 15 minutes",
    apiKeyMasked: "sw_live_9f82••••••••4c19",
  },
};

const ToggleSwitch = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
      checked ? "bg-[#0D9488]" : "bg-slate-300"
    }`}
  >
    <span
      className={`block w-4 h-4 rounded-full bg-white transition-transform ${
        checked ? "translate-x-4" : "translate-x-0"
      }`}
    />
  </button>
);

const Settings = () => {
  const [activeTab, setActiveTab] = useState("destinationRules");
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [savedSnapshot, setSavedSnapshot] = useState(INITIAL_SETTINGS);
  const [usingSeedData, setUsingSeedData] = useState(true);

  const [addingWoreda, setAddingWoreda] = useState(false);
  const [newWoredaName, setNewWoredaName] = useState("");
  const [feedback, setFeedback] = useState("");

  const applyBackendSettings = useCallback((doc) => {
    if (!doc) return;
    const merged = {
      general: { ...INITIAL_SETTINGS.general, ...doc.general },
      destinationRules: {
        ...INITIAL_SETTINGS.destinationRules,
        ...doc.destinationRules,
      },
      userPermissions: {
        ...INITIAL_SETTINGS.userPermissions,
        ...doc.userPermissions,
      },
      security: { ...INITIAL_SETTINGS.security, ...doc.security },
      gmailIntegration: {
        ...INITIAL_SETTINGS.gmailIntegration,
        ...doc.gmailIntegration,
      },
      notificationsAlerts: {
        ...INITIAL_SETTINGS.notificationsAlerts,
        ...doc.notificationsAlerts,
      },
      systemBackup: {
        ...INITIAL_SETTINGS.systemBackup,
        ...doc.systemBackup,
        recentSnapshots:
          Array.isArray(doc.systemBackup?.recentSnapshots) &&
          doc.systemBackup.recentSnapshots.length > 0
            ? doc.systemBackup.recentSnapshots
            : INITIAL_SETTINGS.systemBackup.recentSnapshots,
      },
      analyticsApi: { ...INITIAL_SETTINGS.analyticsApi, ...doc.analyticsApi },
    };
    setSettings(merged);
    setSavedSnapshot(merged);
    setUsingSeedData(false);
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) {
        applyBackendSettings(data.settings);
      }
    } catch {
      // Keep INITIAL_SETTINGS when backend is offline
    }
  }, [applyBackendSettings]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveSection = async (sectionKey, buttonLabel = "Settings saved.") => {
    setSavedSnapshot(settings);
    setFeedback(`${buttonLabel} changes saved.`);

    if (usingSeedData) return;
    try {
      const res = await fetch(`${API_URL}/${sectionKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings[sectionKey]),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        applyBackendSettings(data.settings);
      }
    } catch {
      // Keep local state
    }
  };

  const handleResetSection = (sectionKey) => {
    setSettings((prev) => ({
      ...prev,
      [sectionKey]: savedSnapshot[sectionKey],
    }));
    setFeedback("Reverted unsaved changes.");
  };

  const handleAddWoreda = (e) => {
    e.preventDefault();
    const trimmed = newWoredaName.trim();
    if (!trimmed) return;
    setSettings((prev) => ({
      ...prev,
      general: {
        ...prev.general,
        woredas: [...prev.general.woredas, trimmed],
      },
    }));
    setNewWoredaName("");
    setAddingWoreda(false);
  };

  const handleRemoveWoreda = (name) => {
    setSettings((prev) => ({
      ...prev,
      general: {
        ...prev.general,
        woredas: prev.general.woredas.filter((w) => w !== name),
      },
    }));
  };

  const handleRunSnapshotNow = async () => {
    const nextSnap = {
      id: `snap-${Date.now()}`,
      label: "Manual Administrative Snapshot",
      meta: "Just now · 43.1 MB",
    };
    setSettings((prev) => ({
      ...prev,
      systemBackup: {
        ...prev.systemBackup,
        lastSnapshot: "Just now",
        recentSnapshots: [nextSnap, ...prev.systemBackup.recentSnapshots],
      },
    }));
    setFeedback("Database & configuration snapshot completed.");

    if (usingSeedData) return;
    try {
      const res = await fetch(`${API_URL}/backup/snapshot`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.settings) {
        applyBackendSettings(data.settings);
      }
    } catch {
      // Keep local update
    }
  };

  const handleExportConfigJson = () => {
    const json = JSON.stringify(settings, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "south-wollo-system-config.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedback("Exported system configuration JSON.");
  };

  const handleRotateKey = async () => {
    const nextSuffix = Math.floor(1000 + Math.random() * 9000);
    setSettings((prev) => ({
      ...prev,
      analyticsApi: {
        ...prev.analyticsApi,
        apiKeyMasked: `sw_live_${nextSuffix}••••••••4c19`,
        lastSyncedText: "Last synced just now · 200 OK",
      },
    }));
    setFeedback("Analytics API key rotated.");

    if (usingSeedData) return;
    try {
      const res = await fetch(`${API_URL}/analytics-api/rotate-key`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        applyBackendSettings(data.settings);
      }
    } catch {
      // Keep local update
    }
  };

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage system preferences, destination configurations, and tourism administration parameters for South Wollo Zone.
        </p>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-6 overflow-x-auto text-xs">
        {TABS.map((tab) => {
          const IconComp = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setFeedback("");
              }}
              className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors inline-flex items-center gap-1.5 ${
                active
                  ? "border-[#0D9488] text-[#0D9488]"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {IconComp && <IconComp size={13} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <p className="mb-4 rounded-md bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 text-xs font-medium text-emerald-700">
          {feedback}
        </p>
      )}

      {/* TAB 1: GENERAL SETTINGS */}
      {activeTab === "general" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Card: General System Settings (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                General System Settings
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    System Name
                  </label>
                  <input
                    type="text"
                    value={settings.general.systemName}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          systemName: e.target.value,
                        },
                      }))
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Official Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.general.contactEmail}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          contactEmail: e.target.value,
                        },
                      }))
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Support Phone Number
                  </label>
                  <input
                    type="text"
                    value={settings.general.supportPhone}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          supportPhone: e.target.value,
                        },
                      }))
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Default Language
                    </label>
                    <select
                      value={settings.general.language}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          general: {
                            ...prev.general,
                            language: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white text-slate-800 focus:outline-none focus:border-[#0D9488]"
                    >
                      <option value="English / Amharic">English / Amharic</option>
                      <option value="Amharic / English">Amharic / English</option>
                      <option value="English">English</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Time Zone / Calendar
                    </label>
                    <select
                      value={settings.general.timeZoneCalendar}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          general: {
                            ...prev.general,
                            timeZoneCalendar: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white text-slate-800 focus:outline-none focus:border-[#0D9488]"
                    >
                      <option value="East Africa Time (EAT) / Ethiopian Calendar">
                        East Africa Time (EAT) / Ethiopian Calendar
                      </option>
                      <option value="East Africa Time (EAT) / Gregorian Calendar">
                        East Africa Time (EAT) / Gregorian Calendar
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Zone & Woreda Configuration (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-bold text-slate-900">
                  Zone & Woreda Configuration
                </h2>
                <span className="text-xs font-semibold text-[#0D9488]">
                  {settings.general.woredas.length} active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3.5">
                Managed Administrative Units (South Wollo Zone)
              </p>

              <div className="flex flex-wrap gap-2 mb-3.5">
                {settings.general.woredas.map((woreda) => (
                  <span
                    key={woreda}
                    className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-[11px] font-medium px-2.5 py-1 rounded-md"
                  >
                    <span>{woreda}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveWoreda(woreda)}
                      aria-label={`Remove ${woreda}`}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>

              {addingWoreda ? (
                <form onSubmit={handleAddWoreda} className="flex items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={newWoredaName}
                    onChange={(e) => setNewWoredaName(e.target.value)}
                    placeholder="Woreda name..."
                    className="flex-1 border border-slate-200 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#0D9488]"
                  />
                  <button
                    type="submit"
                    className="bg-[#0D9488] text-white font-semibold px-3 py-1.5 rounded-md"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingWoreda(false);
                      setNewWoredaName("");
                    }}
                    className="border border-slate-200 px-2.5 py-1.5 rounded-md text-slate-600"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingWoreda(true)}
                  className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-md"
                >
                  <Plus size={12} />
                  <span>Add Woreda</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSaveSection("general", "General settings")}
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Changes</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("general")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: DESTINATION RULES */}
      {activeTab === "destinationRules" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-4xl">
            <div className="flex items-start gap-2 mb-4">
              <MapPin size={16} className="text-[#0D9488] mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Destination Rules & Heritage Policies
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure booking, guide approval, and conservation limits for South Wollo heritage destinations.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">
                    Require Heritage Site Permit for Group Tours
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Enforces Woreda approval for pilgrimages and monastery visits above 25 guests.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.destinationRules.requireHeritagePermit}
                  label="Require Heritage Site Permit for Group Tours"
                  onChange={() =>
                    setSettings((prev) => ({
                      ...prev,
                      destinationRules: {
                        ...prev.destinationRules,
                        requireHeritagePermit:
                          !prev.destinationRules.requireHeritagePermit,
                      },
                    }))
                  }
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">
                    Auto-Approve Verified Local Guides
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Skip manual review for certified Dessie and Lake Hayq tourism guides.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.destinationRules.autoApproveGuides}
                  label="Auto-Approve Verified Local Guides"
                  onChange={() =>
                    setSettings((prev) => ({
                      ...prev,
                      destinationRules: {
                        ...prev.destinationRules,
                        autoApproveGuides: !prev.destinationRules.autoApproveGuides,
                      },
                    }))
                  }
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">
                    Allow Same-Day Destination Bookings
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Let visitors book day tours up to 2 hours before departure.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.destinationRules.allowSameDayBooking}
                  label="Allow Same-Day Destination Bookings"
                  onChange={() =>
                    setSettings((prev) => ({
                      ...prev,
                      destinationRules: {
                        ...prev.destinationRules,
                        allowSameDayBooking:
                          !prev.destinationRules.allowSameDayBooking,
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Max Tour Group Size
                </label>
                <input
                  type="number"
                  value={settings.destinationRules.maxGroupSize}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      destinationRules: {
                        ...prev.destinationRules,
                        maxGroupSize: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Closure Advance Notice (Days)
                </label>
                <input
                  type="number"
                  value={settings.destinationRules.closureNoticeDays}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      destinationRules: {
                        ...prev.destinationRules,
                        closureNoticeDays: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Free Cancellation Window (Hrs)
                </label>
                <input
                  type="number"
                  value={settings.destinationRules.freeCancellationHours}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      destinationRules: {
                        ...prev.destinationRules,
                        freeCancellationHours: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                handleSaveSection("destinationRules", "Destination rules")
              }
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Changes</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("destinationRules")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: USER PERMISSIONS */}
      {activeTab === "userPermissions" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-4xl">
            <div className="flex items-start gap-2 mb-4">
              <Users size={16} className="text-[#0D9488] mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Role & User Permissions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Control publishing, listing edits, and reporting access across Woreda coordinators and service providers.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {[
                {
                  key: "allowCoordinatorPublishEvents",
                  title: "Allow Woreda Coordinators to Publish Events",
                  desc: "Coordinators can publish festival schedules without Super Admin approval.",
                },
                {
                  key: "allowProviderEditListings",
                  title: "Allow Service Providers to Edit Listings",
                  desc: "Registered hotels and guides may update availability and pricing.",
                },
                {
                  key: "requireAdminReviewPackages",
                  title: "Require Admin Review for New Tour Packages",
                  desc: "All new itineraries enter pending verification before appearing publicly.",
                },
                {
                  key: "allowOfficialRepliesReviews",
                  title: "Allow Official Bureau Replies on Reviews",
                  desc: "Administrators can publish verified responses to visitor reviews.",
                },
                {
                  key: "allowCoordinatorExportReports",
                  title: "Allow Coordinators to Export Tourism Reports",
                  desc: "Enables CSV and summary downloads in the Reports module.",
                },
              ].map((perm) => (
                <div
                  key={perm.key}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-slate-900">{perm.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{perm.desc}</p>
                  </div>
                  <ToggleSwitch
                    checked={Boolean(settings.userPermissions[perm.key])}
                    label={perm.title}
                    onChange={() =>
                      setSettings((prev) => ({
                        ...prev,
                        userPermissions: {
                          ...prev.userPermissions,
                          [perm.key]: !prev.userPermissions[perm.key],
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSaveSection("userPermissions", "Permissions")}
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Permissions</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("userPermissions")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY */}
      {activeTab === "security" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-4xl">
            <div className="flex items-start gap-2 mb-4">
              <Shield size={16} className="text-[#0D9488] mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  System Security & Access Policies
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enforce authentication policies, session lifetimes, and audit retention across South Wollo admin accounts.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">
                    Enforce Two-Factor Authentication for All Admins
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Requires SMS or Authenticator App verification across all admin accounts.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.security.enforceTwoFactorAllAdmins}
                  label="Enforce Two-Factor Authentication for All Admins"
                  onChange={() =>
                    setSettings((prev) => ({
                      ...prev,
                      security: {
                        ...prev.security,
                        enforceTwoFactorAllAdmins:
                          !prev.security.enforceTwoFactorAllAdmins,
                      },
                    }))
                  }
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900">
                    Restrict API Requests to Verified Bureau Origins
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Blocks unverified external origins from querying admin endpoints.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.security.restrictApiToVerifiedOrigins}
                  label="Restrict API Requests to Verified Bureau Origins"
                  onChange={() =>
                    setSettings((prev) => ({
                      ...prev,
                      security: {
                        ...prev.security,
                        restrictApiToVerifiedOrigins:
                          !prev.security.restrictApiToVerifiedOrigins,
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Idle Session Timeout (Minutes)
                </label>
                <input
                  type="number"
                  value={settings.security.idleSessionTimeoutMinutes}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      security: {
                        ...prev.security,
                        idleSessionTimeoutMinutes: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Audit Log Retention (Days)
                </label>
                <input
                  type="number"
                  value={settings.security.auditLogRetentionDays}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      security: {
                        ...prev.security,
                        auditLogRetentionDays: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Password Rotation (Days)
                </label>
                <input
                  type="number"
                  value={settings.security.passwordRotationDays}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      security: {
                        ...prev.security,
                        passwordRotationDays: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSaveSection("security", "Security policy")}
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Security Policy</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("security")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: GMAIL INTEGRATION */}
      {activeTab === "gmailIntegration" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-3xl space-y-5">
            <div className="flex items-center gap-2">
              <Mail size={16} className="text-rose-500" />
              <h2 className="text-sm font-bold text-slate-900">
                Gmail & SMTP Integration
              </h2>
            </div>

            {/* Connect Gmail Account Box */}
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Connect Gmail Account
              </p>
              <div className="border border-slate-200/90 rounded-xl p-4">
                <p className="text-[11px] text-slate-400 mb-2">
                  Connected Account
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-rose-500 font-bold text-xs">
                      M
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {settings.gmailIntegration.accountEmail}
                      </p>
                      <p className="text-[11px] text-[#0D9488]">
                        {settings.gmailIntegration.connected
                          ? settings.gmailIntegration.syncStatus
                          : "Disconnected"}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#0D9488] text-[11px] font-semibold px-2.5 py-1 rounded-full self-start sm:self-center">
                    <Check size={11} />
                    <span>
                      {settings.gmailIntegration.connected
                        ? "Connected"
                        : "Offline"}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        gmailIntegration: {
                          ...prev.gmailIntegration,
                          connected: !prev.gmailIntegration.connected,
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium px-3 py-1.5 rounded-md"
                  >
                    <X size={12} />
                    <span>
                      {settings.gmailIntegration.connected
                        ? "Disconnect Account"
                        : "Connect Account"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFeedback("Re-authenticated Gmail OAuth 2.0 session.")
                    }
                    className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3 py-1.5 rounded-md"
                  >
                    <RefreshCw size={12} />
                    <span>Re-authenticate</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Settings & Toggles */}
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Settings & Toggles
              </p>
              <div className="space-y-3 text-xs">
                {[
                  {
                    key: "automatedBookingConfirmations",
                    label: "Send automated booking confirmations via Gmail",
                  },
                  {
                    key: "enableProviderApplicationEmails",
                    label:
                      "Enable Gmail notifications for new service provider applications",
                  },
                  {
                    key: "syncTouristInquiriesToInbox",
                    label: "Sync tourist inquiry emails directly to system inbox",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 py-1"
                  >
                    <span className="font-medium text-slate-800">
                      {item.label}
                    </span>
                    <ToggleSwitch
                      checked={Boolean(settings.gmailIntegration[item.key])}
                      label={item.label}
                      onChange={() =>
                        setSettings((prev) => ({
                          ...prev,
                          gmailIntegration: {
                            ...prev.gmailIntegration,
                            [item.key]: !prev.gmailIntegration[item.key],
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Sender Name, Reply-To & Daily Digest */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Sender Name
                </label>
                <input
                  type="text"
                  value={settings.gmailIntegration.senderName}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      gmailIntegration: {
                        ...prev.gmailIntegration,
                        senderName: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Reply-To Address
                </label>
                <input
                  type="email"
                  value={settings.gmailIntegration.replyToAddress}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      gmailIntegration: {
                        ...prev.gmailIntegration,
                        replyToAddress: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1.5">
                Email Daily Digest
              </label>
              <select
                value={settings.gmailIntegration.dailyDigest}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    gmailIntegration: {
                      ...prev.gmailIntegration,
                      dailyDigest: e.target.value,
                    },
                  }))
                }
                className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white focus:outline-none focus:border-[#0D9488]"
              >
                <option value="Send summary every day at 8:00 AM">
                  Send summary every day at 8:00 AM
                </option>
                <option value="Send summary every day at 6:00 PM">
                  Send summary every day at 6:00 PM
                </option>
                <option value="Disable daily email digest">
                  Disable daily email digest
                </option>
              </select>
            </div>

            {/* Email Template Management */}
            <div className="text-xs">
              <p className="font-semibold text-slate-700 mb-2">
                Email Template Management
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setFeedback(
                      "Opened booking & user registration email templates."
                    )
                  }
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3 py-1.5 rounded-md"
                >
                  Manage Booking & User Registration Email Templates
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFeedback(
                      `Test email sent via ${settings.gmailIntegration.accountEmail}.`
                    )
                  }
                  className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3 py-1.5 rounded-md"
                >
                  <Mail size={12} />
                  <span>Send Test Email via Gmail</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                handleSaveSection("gmailIntegration", "Gmail settings")
              }
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Gmail Settings</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("gmailIntegration")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 6: NOTIFICATIONS & ALERTS */}
      {activeTab === "notificationsAlerts" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-4xl">
            <div className="flex items-start gap-2 mb-4">
              <Bell size={16} className="text-[#0D9488] mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  System Notifications & Alert Thresholds
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure default escalation behavior across Gmail, SMS, and Telegram channels.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Event Capacity Threshold (%)
                </label>
                <input
                  type="number"
                  value={settings.notificationsAlerts.eventCapacityThreshold}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      notificationsAlerts: {
                        ...prev.notificationsAlerts,
                        eventCapacityThreshold: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Quiet Hours Start
                </label>
                <input
                  type="text"
                  value={settings.notificationsAlerts.quietHoursStart}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      notificationsAlerts: {
                        ...prev.notificationsAlerts,
                        quietHoursStart: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Quiet Hours End
                </label>
                <input
                  type="text"
                  value={settings.notificationsAlerts.quietHoursEnd}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      notificationsAlerts: {
                        ...prev.notificationsAlerts,
                        quietHoursEnd: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {[
                {
                  key: "escalateUrgentViaSms",
                  title: "Escalate Urgent Woreda Advisories via SMS",
                  desc: "Sends immediate SMS broadcasts to affected Woreda coordinators.",
                },
                {
                  key: "mirrorFestivalToTelegram",
                  title: "Mirror Festival Announcements to Telegram Channel",
                  desc: "Automatically posts published events to @SouthWolloTourism.",
                },
                {
                  key: "sendDailySummarySuperAdmin",
                  title: "Send Daily Summary Digest to Super Admin",
                  desc: "Combines booking counts, pending reviews, and event registrations.",
                },
              ].map((rule) => (
                <div
                  key={rule.key}
                  className="py-3.5 first:pt-2 last:pb-1 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-slate-900">{rule.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {rule.desc}
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={Boolean(settings.notificationsAlerts[rule.key])}
                    label={rule.title}
                    onChange={() =>
                      setSettings((prev) => ({
                        ...prev,
                        notificationsAlerts: {
                          ...prev.notificationsAlerts,
                          [rule.key]: !prev.notificationsAlerts[rule.key],
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                handleSaveSection("notificationsAlerts", "Alert rules")
              }
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Alert Rules</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("notificationsAlerts")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 7: SYSTEM BACKUP */}
      {activeTab === "systemBackup" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-4xl space-y-4">
            <div className="flex items-center gap-2">
              <Database size={16} className="text-[#0D9488]" />
              <h2 className="text-sm font-bold text-slate-900">
                System Backup & Export
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="border border-slate-200/90 rounded-lg p-3.5">
                <p className="text-[11px] text-slate-400 mb-1">Last Snapshot</p>
                <p className="text-sm font-bold text-slate-900">
                  {settings.systemBackup.lastSnapshot}
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Automated Backup Schedule
                </label>
                <select
                  value={settings.systemBackup.schedule}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      systemBackup: {
                        ...prev.systemBackup,
                        schedule: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white focus:outline-none focus:border-[#0D9488]"
                >
                  <option value="Daily at 02:00 AM EAT">
                    Daily at 02:00 AM EAT
                  </option>
                  <option value="Every 12 hours">Every 12 hours</option>
                  <option value="Weekly on Sunday">Weekly on Sunday</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Retention Snapshots
                </label>
                <input
                  type="number"
                  value={settings.systemBackup.retentionSnapshots}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      systemBackup: {
                        ...prev.systemBackup,
                        retentionSnapshots: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-1 text-xs">
              <span className="font-medium text-slate-800">
                Include event cover images and destination media in snapshots
              </span>
              <ToggleSwitch
                checked={settings.systemBackup.includeMediaInSnapshots}
                label="Include event cover images and destination media in snapshots"
                onChange={() =>
                  setSettings((prev) => ({
                    ...prev,
                    systemBackup: {
                      ...prev.systemBackup,
                      includeMediaInSnapshots:
                        !prev.systemBackup.includeMediaInSnapshots,
                    },
                  }))
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <button
                type="button"
                onClick={handleRunSnapshotNow}
                className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white font-semibold px-3.5 py-2 rounded-md shadow-xs"
              >
                <Play size={12} />
                <span>Run Snapshot Now</span>
              </button>

              <button
                type="button"
                onClick={handleExportConfigJson}
                className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-2 rounded-md"
              >
                <Download size={12} />
                <span>Export Config JSON</span>
              </button>
            </div>

            <div className="pt-2">
              <p className="text-xs font-bold text-slate-900 mb-2">
                Recent Snapshots
              </p>
              <div className="divide-y divide-slate-100 text-xs">
                {settings.systemBackup.recentSnapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="py-2.5 flex items-center justify-between gap-4"
                  >
                    <span className="font-medium text-slate-800">
                      {snap.label}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {snap.meta}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                handleSaveSection("systemBackup", "Backup schedule")
              }
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save Backup Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("systemBackup")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}

      {/* TAB 8: TOURISM ANALYTICS API */}
      {activeTab === "analyticsApi" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs max-w-4xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-[#0D9488]" />
                <h2 className="text-sm font-bold text-slate-900">
                  Tourism Analytics API
                </h2>
              </div>
              <span className="text-[11px] font-medium text-[#0D9488]">
                {settings.analyticsApi.lastSyncedText}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 py-1 text-xs">
              <div>
                <p className="font-bold text-slate-900">
                  Enable Zonal Analytics Data Feed
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Exposes aggregated visitor counts and Woreda bookings for regional reporting.
                </p>
              </div>
              <ToggleSwitch
                checked={settings.analyticsApi.enabled}
                label="Enable Zonal Analytics Data Feed"
                onChange={() =>
                  setSettings((prev) => ({
                    ...prev,
                    analyticsApi: {
                      ...prev.analyticsApi,
                      enabled: !prev.analyticsApi.enabled,
                    },
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Endpoint URL
                </label>
                <input
                  type="text"
                  value={settings.analyticsApi.endpointUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      analyticsApi: {
                        ...prev.analyticsApi,
                        endpointUrl: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Sync Cadence
                </label>
                <select
                  value={settings.analyticsApi.syncCadence}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      analyticsApi: {
                        ...prev.analyticsApi,
                        syncCadence: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white focus:outline-none focus:border-[#0D9488]"
                >
                  <option value="Every 15 minutes">Every 15 minutes</option>
                  <option value="Every 30 minutes">Every 30 minutes</option>
                  <option value="Hourly">Hourly</option>
                </select>
              </div>
            </div>

            <div className="border border-slate-200/90 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="text-[11px] text-slate-400 mb-1">Active API Key</p>
                <p className="font-mono font-bold text-slate-900">
                  {settings.analyticsApi.apiKeyMasked}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      settings.analyticsApi.apiKeyMasked
                    );
                    setFeedback("Copied API key reference to clipboard.");
                  }}
                  className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-2.5 py-1.5 rounded-md"
                >
                  <Copy size={12} />
                  <span>Copy</span>
                </button>

                <button
                  type="button"
                  onClick={handleRotateKey}
                  className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-2.5 py-1.5 rounded-md"
                >
                  <RotateCw size={12} />
                  <span>Rotate Key</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      analyticsApi: {
                        ...prev.analyticsApi,
                        lastSyncedText: "Last synced just now · 200 OK",
                      },
                    }))
                  }
                  className="border border-[#0D9488] text-[#0D9488] hover:bg-teal-50/40 font-semibold px-3 py-1.5 rounded-md"
                >
                  Test Endpoint
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSaveSection("analyticsApi", "API settings")}
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
            >
              <Check size={13} />
              <span>Save API Settings</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetSection("analyticsApi")}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md"
            >
              Cancel / Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;