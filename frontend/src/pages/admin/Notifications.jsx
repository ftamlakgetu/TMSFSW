import React, { useState, useEffect, useCallback } from "react";
import {
  CheckCheck,
  Plus,
  Search,
  Radio,
  Check,
  Trash2,
  Mail,
  Smartphone,
  Send,
  AlertTriangle,
  SlidersHorizontal,
  Download,
  RotateCw,
  X,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/notifications`;

const MAIN_TABS = [
  "Inbox Alerts",
  "Send Broadcast",
  "Gmail, SMS & Telegram",
  "Delivery Logs",
];

const INBOX_FILTERS = ["All", "Unread", "Gmail", "SMS", "Telegram"];
const LOG_FILTERS = ["All Channels", "Gmail", "SMS", "Telegram"];

const SEED_ALERTS = [
  {
    _id: "al-1",
    title: "Gishen Mariam Pilgrimage capacity reached 85%",
    description:
      "Ambasel Woreda coordinator requested an automated SMS and Telegram shuttle advisory for incoming pilgrims.",
    channel: "SMS",
    moduleTag: "Events",
    woredaTag: "Ambasel Woreda",
    timeLabel: "12 mins ago",
    unread: true,
    priority: true,
  },
  {
    _id: "al-2",
    title: "3 new tour package booking inquiries via Gmail",
    description:
      "Group reservation requests received for Lake Hayq & Tehuledere Woreda weekend packages awaiting confirmation.",
    channel: "Gmail",
    moduleTag: "Bookings",
    woredaTag: "Lake Hayq",
    timeLabel: "48 mins ago",
    unread: true,
    priority: false,
  },
  {
    _id: "al-3",
    title: "Telegram Bot subscriber milestone: 4,280 active travelers",
    description:
      "Channel broadcast webhook verified for @SouthWolloTourism with automated multilingual event reminders enabled.",
    channel: "Telegram",
    moduleTag: "Telegram Bot",
    woredaTag: "System",
    timeLabel: "2 hours ago",
    unread: true,
    priority: false,
  },
  {
    _id: "al-4",
    title: "Meskel Demera Festival vendor list finalized",
    description:
      "124 registered vendors confirmed across 9 Woredas. Welcome packets sent via Gmail.",
    channel: "Gmail",
    moduleTag: "Service Providers",
    woredaTag: "Dessie",
    timeLabel: "Yesterday, 4:15 PM",
    unread: false,
    priority: false,
  },
  {
    _id: "al-5",
    title: "SMS gateway monthly credit threshold notice",
    description:
      "14,820 SMS segments remaining on Ethio Telecom shortcode SOUTHWOLLO before scheduled top-up.",
    channel: "SMS",
    moduleTag: "System",
    woredaTag: "Gateway",
    timeLabel: "Dec 09, 2026",
    unread: false,
    priority: false,
  },
];

const SEED_LOGS = [
  {
    _id: "log-1",
    title: "Gishen Mariam Shuttle & Route Advisory",
    timeLabel: "Today, 10:15 AM",
    channels: ["Gmail", "SMS", "Telegram"],
    audience: "Upcoming Event Attendees",
    recipients: 4250,
    statusLabel: "Delivered",
    rateLabel: "99.4%",
    canRetry: false,
  },
  {
    _id: "log-2",
    title: "Wollo Cultural Music & Azmari Night Tickets Open",
    timeLabel: "Yesterday, 03:40 PM",
    channels: ["Gmail", "Telegram"],
    audience: "All Registered Tourists",
    recipients: 1840,
    statusLabel: "Delivered",
    rateLabel: "98.9%",
    canRetry: false,
  },
  {
    _id: "log-3",
    title: "Vendor Booth Check-in Reminder",
    timeLabel: "Dec 09, 11:00 AM",
    channels: ["SMS"],
    audience: "Verified Service Providers & Guides",
    recipients: 124,
    statusLabel: "Delivered",
    rateLabel: "100%",
    canRetry: false,
  },
  {
    _id: "log-4",
    title: "Woreda Tourism Monthly Sync Agenda",
    timeLabel: "Dec 08, 09:05 AM",
    channels: ["Gmail"],
    audience: "Woreda Tourism Coordinators",
    recipients: 9,
    statusLabel: "Partial",
    rateLabel: "88.9%",
    canRetry: true,
  },
];

const INITIAL_CONFIG = {
  gmail: {
    connectedAddress: "ftamlakgetu69@gmail.com",
    replyToAddress: "support@southwollotourism.gov.et",
    enabled: true,
  },
  sms: {
    provider: "Ethio Telecom Enterprise SMS",
    senderId: "SOUTHWOLLO",
    countryCode: "+251",
    creditsRemaining: 14820,
    enabled: true,
  },
  telegram: {
    botUsername: "@SouthWolloAlertsBot",
    channelHandle: "@SouthWolloTourism",
    parseMode: "Markdown",
    subscribers: 4280,
    enabled: true,
  },
  gmailSentToday: 342,
  triggers: {
    bookingConfirmation: true,
    eventReminder24h: true,
    providerVerification: true,
    woredaRouteAlerts: true,
  },
};

const BROADCAST_TEMPLATES = {
  "Pilgrimage Schedule": {
    subject: "Gishen Mariam Pilgrimage Route & Shuttle Schedule",
    announcement:
      "Dear visitor, shuttle buses from Dessie Bus Terminal to Ambasel Woreda depart every 30 minutes starting 05:30 AM. Please carry your digital pass for faster entry.",
    smsText:
      "South Wollo Tourism: Shuttle buses from Dessie Terminal to Gishen Mariam depart every 30 min from 05:30 AM. Carry your digital pass.",
    telegramButton: "View Pilgrimage Map",
  },
  "Booking Confirmation": {
    subject: "South Wollo Tour Package & Lodge Booking Update",
    announcement:
      "Your reservation itinerary and local guide assignment have been confirmed. Please arrive at the designated check-in point 20 minutes prior to departure.",
    smsText:
      "South Wollo Tourism: Your booking and guide assignment are confirmed. Check your email or pass for departure details.",
    telegramButton: "Open Booking Pass",
  },
  "Weather & Safety": {
    subject: "South Wollo Highland Weather & Road Advisory",
    announcement:
      "Morning mist and light mountain showers are expected along upper trekking routes. Follow park scout guidance and allow extra travel time.",
    smsText:
      "South Wollo Advisory: Morning mist on upper routes; allow extra travel time and follow local guide/scout safety instructions.",
    telegramButton: "Route Status",
  },
  "Vendor Check-in": {
    subject: "Festival Vendor Booth Check-in & Setup Instructions",
    announcement:
      "Registered exhibitors and cultural vendors may check in at the zonal event desk between 06:30 AM and 08:30 AM with your vendor registration ID.",
    smsText:
      "South Wollo Tourism: Vendor booth check-in opens 06:30 AM at the event desk. Bring your registration ID.",
    telegramButton: "Booth Layout",
  },
};

const Notifications = () => {
  const [activeTab, setActiveTab] = useState("Gmail, SMS & Telegram");
  const [alerts, setAlerts] = useState(SEED_ALERTS);
  const [logs, setLogs] = useState(SEED_LOGS);
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [usingSeedData, setUsingSeedData] = useState(true);

  // Inbox Alerts state
  const [inboxFilter, setInboxFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Broadcast Composer state
  const [activeTemplate, setActiveTemplate] = useState("Pilgrimage Schedule");
  const [selectedChannels, setSelectedChannels] = useState([
    "Gmail",
    "SMS",
    "Telegram",
  ]);
  const [audience, setAudience] = useState("Upcoming Event Attendees (4,250 attendees)");
  const [timing, setTiming] = useState("Send Immediately");
  const [subject, setSubject] = useState(
    BROADCAST_TEMPLATES["Pilgrimage Schedule"].subject
  );
  const [announcement, setAnnouncement] = useState(
    BROADCAST_TEMPLATES["Pilgrimage Schedule"].announcement
  );
  const [smsText, setSmsText] = useState(
    BROADCAST_TEMPLATES["Pilgrimage Schedule"].smsText
  );
  const [mirrorSms, setMirrorSms] = useState(false);
  const [telegramButton, setTelegramButton] = useState(
    BROADCAST_TEMPLATES["Pilgrimage Schedule"].telegramButton
  );
  const [previewChannel, setPreviewChannel] = useState("Gmail");

  // Delivery Logs state
  const [logFilter, setLogFilter] = useState("All Channels");

  // Compose Notification modal state
  const [composeModalOpen, setComposeModalOpen] = useState(false);
  const [newAlertForm, setNewAlertForm] = useState({
    title: "",
    description: "",
    channel: "Gmail",
    moduleTag: "Events",
    woredaTag: "Dessie",
    priority: false,
  });

  const [bannerMessage, setBannerMessage] = useState("");

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.alerts) && data.alerts.length > 0) {
        setAlerts(data.alerts);
        setUsingSeedData(false);
      }
      if (Array.isArray(data.logs) && data.logs.length > 0) {
        setLogs(data.logs);
        setUsingSeedData(false);
      }
      if (data.config) {
        setConfig((prev) => ({
          ...prev,
          ...data.config,
          gmail: { ...prev.gmail, ...data.config.gmail },
          sms: { ...prev.sms, ...data.config.sms },
          telegram: { ...prev.telegram, ...data.config.telegram },
          triggers: { ...prev.triggers, ...data.config.triggers },
        }));
      }
    } catch {
      // Keep seed data when backend is offline
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const unreadCount = alerts.filter((a) => a.unread).length;

  const handleMarkAllRead = async () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
    setBannerMessage("All inbox alerts marked as read.");

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/alerts/read-all`, { method: "PATCH" });
    } catch {
      // Keep local update
    }
  };

  const handleToggleRead = async (alert) => {
    const nextUnread = !alert.unread;
    setAlerts((prev) =>
      prev.map((item) =>
        item._id === alert._id ? { ...item, unread: nextUnread } : item
      )
    );

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/alerts/${alert._id}/toggle-read`, {
        method: "PATCH",
      });
    } catch {
      // Keep local update
    }
  };

  const handleDeleteAlert = async (alertId) => {
    setAlerts((prev) => prev.filter((item) => item._id !== alertId));

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/alerts/${alertId}`, { method: "DELETE" });
    } catch {
      // Keep local update
    }
  };

  const handleBroadcastFromAlert = (alert) => {
    setSubject(alert.title);
    setAnnouncement(alert.description);
    setSmsText(alert.description.slice(0, 160));
    setActiveTab("Send Broadcast");
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    if (!newAlertForm.title.trim()) return;

    const payload = {
      _id: `al-${Date.now()}`,
      title: newAlertForm.title.trim(),
      description:
        newAlertForm.description.trim() ||
        "Zonal tourism coordinator alert logged.",
      channel: newAlertForm.channel,
      moduleTag: newAlertForm.moduleTag,
      woredaTag: newAlertForm.woredaTag,
      timeLabel: "Just now",
      unread: true,
      priority: newAlertForm.priority,
    };

    setAlerts((prev) => [payload, ...prev]);
    setComposeModalOpen(false);
    setNewAlertForm({
      title: "",
      description: "",
      channel: "Gmail",
      moduleTag: "Events",
      woredaTag: "Dessie",
      priority: false,
    });
    setActiveTab("Inbox Alerts");
    setBannerMessage("New notification alert added to inbox.");

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/alerts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Keep local update
    }
  };

  const handleApplyTemplate = (tplName) => {
    setActiveTemplate(tplName);
    const tpl = BROADCAST_TEMPLATES[tplName];
    if (tpl) {
      setSubject(tpl.subject);
      setAnnouncement(tpl.announcement);
      setSmsText(mirrorSms ? tpl.announcement.slice(0, 160) : tpl.smsText);
      setTelegramButton(tpl.telegramButton);
    }
  };

  const handleToggleBroadcastChannel = (ch) => {
    setSelectedChannels((prev) =>
      prev.includes(ch) ? prev.filter((item) => item !== ch) : [...prev, ch]
    );
  };

  const handleSendBroadcast = async () => {
    if (selectedChannels.length === 0) {
      setBannerMessage("Select at least one delivery channel before sending.");
      return;
    }

    const recipientsCount = audience.includes("4,250")
      ? 4250
      : audience.includes("1,840")
      ? 1840
      : 124;

    const cleanAudience = audience.replace(/\s*\(.*\)/, "");

    const newLog = {
      _id: `log-${Date.now()}`,
      title: subject || "South Wollo Zone Broadcast",
      timeLabel: timing === "Send Immediately" ? "Just now" : timing,
      channels: selectedChannels,
      audience: cleanAudience,
      recipients: recipientsCount,
      statusLabel: "Delivered",
      rateLabel: "99.6%",
      canRetry: false,
    };

    const newAlert = {
      _id: `al-${Date.now()}`,
      title: `Broadcast dispatched: ${subject || "Zone Announcement"}`,
      description: smsText || announcement,
      channel: selectedChannels[0],
      moduleTag: "Broadcast",
      woredaTag: cleanAudience,
      timeLabel: "Just now",
      unread: false,
      priority: false,
    };

    setLogs((prev) => [newLog, ...prev]);
    setAlerts((prev) => [newAlert, ...prev]);
    setConfig((prev) => ({
      ...prev,
      gmailSentToday: selectedChannels.includes("Gmail")
        ? prev.gmailSentToday + recipientsCount
        : prev.gmailSentToday,
      sms: {
        ...prev.sms,
        creditsRemaining: selectedChannels.includes("SMS")
          ? Math.max(0, prev.sms.creditsRemaining - recipientsCount)
          : prev.sms.creditsRemaining,
      },
    }));
    setActiveTab("Delivery Logs");
    setBannerMessage(
      `Broadcast sent across ${selectedChannels.join(", ")} to ${recipientsCount.toLocaleString()} recipients.`
    );

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          announcement,
          smsText,
          channels: selectedChannels,
          audience: cleanAudience,
          recipients: recipientsCount,
        }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleSaveChannelConfig = async () => {
    setBannerMessage("Gmail, SMS Gateway, and Telegram Bot settings saved.");
    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
    } catch {
      // Keep local update
    }
  };

  const handleToggleTrigger = async (triggerKey) => {
    const nextTriggers = {
      ...config.triggers,
      [triggerKey]: !config.triggers[triggerKey],
    };
    setConfig((prev) => ({ ...prev, triggers: nextTriggers }));

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ triggers: nextTriggers }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleRetryLog = async (logId) => {
    setLogs((prev) =>
      prev.map((item) =>
        item._id === logId
          ? { ...item, statusLabel: "Delivered", rateLabel: "100%", canRetry: false }
          : item
      )
    );
    setBannerMessage("Delivery retry completed.");

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/logs/${logId}/retry`, { method: "PATCH" });
    } catch {
      // Keep local update
    }
  };

  const visibleAlerts = alerts.filter((a) => {
    if (inboxFilter === "Unread" && !a.unread) return false;
    if (
      ["Gmail", "SMS", "Telegram"].includes(inboxFilter) &&
      a.channel !== inboxFilter
    ) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.moduleTag.toLowerCase().includes(q) ||
      a.woredaTag.toLowerCase().includes(q)
    );
  });

  const visibleLogs = logs.filter((item) => {
    if (logFilter === "All Channels") return true;
    return item.channels.includes(logFilter);
  });

  const handleExportLogsCsv = () => {
    const headers = [
      "Notification",
      "Time",
      "Channels",
      "Audience",
      "Recipients",
      "Status",
      "Delivery Rate",
    ];
    const rows = visibleLogs.map((l) => [
      `"${l.title}"`,
      `"${l.timeLabel}"`,
      `"${l.channels.join(" + ")}"`,
      `"${l.audience}"`,
      l.recipients,
      l.statusLabel,
      l.rateLabel,
    ]);
    const csv =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "south-wollo-notification-logs.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderChannelBadgeIcon = (channel) => {
    if (channel === "Gmail") {
      return <Mail size={12} className="text-rose-500 shrink-0" />;
    }
    if (channel === "SMS") {
      return <Smartphone size={12} className="text-emerald-600 shrink-0" />;
    }
    return <Send size={12} className="text-sky-600 shrink-0" />;
  };

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage system alerts and broadcast announcements across Gmail, SMS, and Telegram for South Wollo Zone.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-2 rounded-md shadow-2xs"
          >
            <CheckCheck size={13} />
            <span>Mark All Read</span>
          </button>

          <button
            type="button"
            onClick={() => setComposeModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
          >
            <Plus size={14} />
            <span>Compose Notification</span>
          </button>
        </div>
      </div>

      {/* Main Sub-Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-5 overflow-x-auto text-xs">
        {MAIN_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setActiveTab(tab);
              setBannerMessage("");
            }}
            className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors inline-flex items-center gap-1.5 ${
              activeTab === tab
                ? "border-[#0D9488] text-[#0D9488]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>{tab}</span>
            {tab === "Inbox Alerts" && unreadCount > 0 && (
              <span className="bg-[#0D9488] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {bannerMessage && (
        <p className="mb-4 rounded-md bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 text-xs font-medium text-emerald-700">
          {bannerMessage}
        </p>
      )}

      {/* Main 2-Column Workspace: Left Main Content (9 cols), Right Sidebar Cards (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT MAIN COLUMN */}
        <div className="lg:col-span-9 space-y-4">
          {/* TAB 1: INBOX ALERTS */}
          {activeTab === "Inbox Alerts" && (
            <>
              {/* Filter Pills + Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  {INBOX_FILTERS.map((flt) => {
                    const label =
                      flt === "Unread" ? `Unread (${unreadCount})` : flt;
                    const active = inboxFilter === flt;
                    return (
                      <button
                        key={flt}
                        type="button"
                        onClick={() => setInboxFilter(flt)}
                        className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                          active
                            ? "bg-slate-200/80 text-slate-900 font-semibold"
                            : "text-slate-600 hover:bg-white"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-56">
                  <Search
                    size={13}
                    className="absolute left-3 top-2.5 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search alerts..."
                    className="w-full bg-white border border-slate-200 rounded-md pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              {/* Alert Cards */}
              <div className="space-y-3">
                {visibleAlerts.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-xs text-slate-500">
                    No alerts match the current filter.
                  </div>
                ) : (
                  visibleAlerts.map((alert) => (
                    <div
                      key={alert._id}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                          {renderChannelBadgeIcon(alert.channel)}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-xs font-bold text-slate-900">
                              {alert.title}
                            </h3>
                            {alert.unread && (
                              <span className="text-[10px] font-semibold text-[#0D9488]">
                                Unread
                              </span>
                            )}
                            {alert.priority && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600">
                                <AlertTriangle size={10} />
                                <span>Priority</span>
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {alert.description}
                          </p>

                          <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              {renderChannelBadgeIcon(alert.channel)}
                              <span>{alert.channel}</span>
                            </span>
                            <span>·</span>
                            <span>{alert.moduleTag}</span>
                            <span>·</span>
                            <span>{alert.woredaTag}</span>
                            <span>·</span>
                            <span>{alert.timeLabel}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Actions: Broadcast, Read/Unread, Delete */}
                      <div className="flex items-center gap-2 shrink-0 text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleBroadcastFromAlert(alert)}
                          className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-2.5 py-1 rounded-md"
                        >
                          <Radio size={11} className="text-[#0D9488]" />
                          <span>Broadcast</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleRead(alert)}
                          className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-2.5 py-1 rounded-md"
                        >
                          <Check size={11} />
                          <span>{alert.unread ? "Read" : "Unread"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteAlert(alert._id)}
                          aria-label={`Delete ${alert.title}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* TAB 2: SEND BROADCAST */}
          {activeTab === "Send Broadcast" && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
              {/* Composer Header & Quick Templates */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Multi-Channel Broadcast Composer
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Send simultaneous updates via Gmail, SMS, and Telegram Bot.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {Object.keys(BROADCAST_TEMPLATES).map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-md border transition-colors ${
                        activeTemplate === tpl
                          ? "border-[#0D9488] bg-teal-50/50 text-[#0D9488]"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Channels Selector Cards */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Delivery Channels
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      key: "Gmail",
                      title: "Gmail",
                      sub: config.gmail.connectedAddress,
                      icon: <Mail size={14} className="text-rose-500" />,
                    },
                    {
                      key: "SMS",
                      title: "SMS Gateway",
                      sub: `${config.sms.senderId} · ${config.sms.creditsRemaining.toLocaleString()} left`,
                      icon: <Smartphone size={14} className="text-emerald-600" />,
                    },
                    {
                      key: "Telegram",
                      title: "Telegram Bot",
                      sub: `${config.telegram.channelHandle} · ${config.telegram.subscribers.toLocaleString()}`,
                      icon: <Send size={14} className="text-sky-600" />,
                    },
                  ].map((ch) => {
                    const checked = selectedChannels.includes(ch.key);
                    return (
                      <button
                        key={ch.key}
                        type="button"
                        onClick={() => handleToggleBroadcastChannel(ch.key)}
                        className={`text-left p-3 rounded-lg border transition-colors flex items-start justify-between gap-2 ${
                          checked
                            ? "border-[#0D9488] bg-teal-50/20"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5 shrink-0">{ch.icon}</span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900">
                              {ch.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {ch.sub}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-xs flex items-center justify-center shrink-0 ${
                            checked
                              ? "bg-[#0D9488] text-white"
                              : "border border-slate-300"
                          }`}
                        >
                          {checked && <Check size={11} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Audience & Delivery Timing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Target Audience
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  >
                    <option value="Upcoming Event Attendees (4,250 attendees)">
                      Upcoming Event Attendees (4,250 attendees)
                    </option>
                    <option value="All Registered Tourists (1,840 tourists)">
                      All Registered Tourists (1,840 tourists)
                    </option>
                    <option value="Verified Service Providers & Guides (124 vendors)">
                      Verified Service Providers & Guides (124 vendors)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Delivery Timing
                  </label>
                  <select
                    value={timing}
                    onChange={(e) => setTiming(e.target.value)}
                    className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  >
                    <option value="Send Immediately">Send Immediately</option>
                    <option value="Schedule for 06:00 AM Tomorrow">
                      Schedule for 06:00 AM Tomorrow
                    </option>
                  </select>
                </div>
              </div>

              {/* Subject & Announcement Message */}
              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Gmail Subject Line
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Announcement Message (Gmail & Telegram)
                </label>
                <textarea
                  rows={3}
                  value={announcement}
                  onChange={(e) => {
                    setAnnouncement(e.target.value);
                    if (mirrorSms) {
                      setSmsText(e.target.value.slice(0, 160));
                    }
                  }}
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              {/* SMS 160-char Box */}
              <div className="text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700">
                    SMS Text (160-character GSM standard)
                  </label>
                  <div className="flex items-center gap-3 text-[11px]">
                    <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mirrorSms}
                        onChange={(e) => {
                          setMirrorSms(e.target.checked);
                          if (e.target.checked) {
                            setSmsText(announcement.slice(0, 160));
                          }
                        }}
                        className="accent-[#0D9488]"
                      />
                      <span>Mirror main message</span>
                    </label>
                    <span className="text-[#0D9488] font-medium">
                      {smsText.length} chars · {Math.max(1, Math.ceil(smsText.length / 160))} segment
                    </span>
                  </div>
                </div>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={smsText}
                  onChange={(e) => setSmsText(e.target.value)}
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              {/* Telegram Action Button Label */}
              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Telegram Inline Action Button Label (Optional)
                </label>
                <input
                  type="text"
                  value={telegramButton}
                  onChange={(e) => setTelegramButton(e.target.value)}
                  className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              {/* Live Channel Preview */}
              <div className="border border-slate-200/90 rounded-lg p-3.5 bg-slate-50/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Live Channel Preview
                  </span>
                  <div className="inline-flex rounded-md overflow-hidden border border-slate-200 text-[11px]">
                    {["Gmail", "SMS", "Telegram"].map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setPreviewChannel(ch)}
                        className={`px-2.5 py-1 font-medium ${
                          previewChannel === ch
                            ? "bg-[#0D9488] text-white"
                            : "bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {previewChannel === "Gmail" && (
                  <div className="text-xs space-y-1">
                    <p className="text-[11px] text-slate-400">
                      From: South Wollo Tourism &lt;{config.gmail.connectedAddress}&gt;
                    </p>
                    <p className="font-bold text-slate-900">{subject}</p>
                    <p className="text-slate-600">{announcement}</p>
                  </div>
                )}

                {previewChannel === "SMS" && (
                  <div className="text-xs space-y-1">
                    <p className="text-[11px] text-slate-400">
                      Sender: {config.sms.senderId} ({config.sms.countryCode})
                    </p>
                    <p className="text-slate-700">{smsText}</p>
                  </div>
                )}

                {previewChannel === "Telegram" && (
                  <div className="text-xs space-y-2">
                    <p className="text-[11px] text-slate-400">
                      Channel: {config.telegram.channelHandle} ({config.telegram.parseMode})
                    </p>
                    <p className="text-slate-700">{announcement}</p>
                    {telegramButton && (
                      <span className="inline-block border border-[#0D9488] text-[#0D9488] text-[11px] font-semibold px-3 py-1 rounded-md bg-white">
                        {telegramButton}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Footer Reach & Send Now */}
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-slate-500">
                  Est. Reach:{" "}
                  <span className="font-bold text-slate-900">
                    {audience.includes("4,250")
                      ? "4,250"
                      : audience.includes("1,840")
                      ? "1,840"
                      : "124"}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={handleSendBroadcast}
                  className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
                >
                  <Send size={12} />
                  <span>Send Now</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: GMAIL, SMS & TELEGRAM */}
          {activeTab === "Gmail, SMS & Telegram" && (
            <div className="space-y-4">
              {/* Gmail & Email Dispatch Card */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-start gap-2.5">
                    <Mail size={16} className="text-rose-500 mt-0.5 shrink-0" />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Gmail & Email Dispatch
                      </h2>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Gmail API / Google Workspace SMTP · Last tested Today, 09:20 AM
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setBannerMessage(
                          `Test email sent to ${config.gmail.connectedAddress}.`
                        )
                      }
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-md"
                    >
                      Send Test Email
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          gmail: { ...prev.gmail, enabled: !prev.gmail.enabled },
                        }))
                      }
                      className={`text-xs font-semibold px-3 py-1.5 rounded-md text-white ${
                        config.gmail.enabled ? "bg-[#0D9488]" : "bg-slate-400"
                      }`}
                    >
                      {config.gmail.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Connected Gmail Address
                    </label>
                    <input
                      type="email"
                      value={config.gmail.connectedAddress}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          gmail: {
                            ...prev.gmail,
                            connectedAddress: e.target.value,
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
                      value={config.gmail.replyToAddress}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          gmail: {
                            ...prev.gmail,
                            replyToAddress: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>
                </div>
              </div>

              {/* SMS Gateway Card */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-start gap-2.5">
                    <Smartphone
                      size={16}
                      className="text-emerald-600 mt-0.5 shrink-0"
                    />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        SMS Gateway
                      </h2>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {config.sms.provider} · Last tested Today, 08:45 AM
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setBannerMessage(
                          `Test SMS dispatched via sender ID ${config.sms.senderId}.`
                        )
                      }
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-md"
                    >
                      Send Test SMS
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          sms: { ...prev.sms, enabled: !prev.sms.enabled },
                        }))
                      }
                      className={`text-xs font-semibold px-3 py-1.5 rounded-md text-white ${
                        config.sms.enabled ? "bg-[#0D9488]" : "bg-slate-400"
                      }`}
                    >
                      {config.sms.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Provider
                    </label>
                    <select
                      value={config.sms.provider}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          sms: { ...prev.sms, provider: e.target.value },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white focus:outline-none focus:border-[#0D9488]"
                    >
                      <option value="Ethio Telecom Enterprise SMS">
                        Ethio Telecom Enterprise SMS
                      </option>
                      <option value="Safaricom Ethiopia SMS Gateway">
                        Safaricom Ethiopia SMS Gateway
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Sender ID
                    </label>
                    <input
                      type="text"
                      value={config.sms.senderId}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          sms: { ...prev.sms, senderId: e.target.value },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Default Country Code
                    </label>
                    <input
                      type="text"
                      value={config.sms.countryCode}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          sms: { ...prev.sms, countryCode: e.target.value },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>
                </div>
              </div>

              {/* Telegram Bot & Channel Card */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-start gap-2.5">
                    <Send size={16} className="text-sky-600 mt-0.5 shrink-0" />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Telegram Bot & Channel
                      </h2>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        @SouthWolloAlertsBot · Last tested Yesterday, 06:10 PM
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setBannerMessage(
                          `Test post sent to ${config.telegram.channelHandle}.`
                        )
                      }
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-md"
                    >
                      Send Test Post
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          telegram: {
                            ...prev.telegram,
                            enabled: !prev.telegram.enabled,
                          },
                        }))
                      }
                      className={`text-xs font-semibold px-3 py-1.5 rounded-md text-white ${
                        config.telegram.enabled ? "bg-[#0D9488]" : "bg-slate-400"
                      }`}
                    >
                      {config.telegram.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Bot Username
                    </label>
                    <input
                      type="text"
                      value={config.telegram.botUsername}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          telegram: {
                            ...prev.telegram,
                            botUsername: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Channel / Group Handle
                    </label>
                    <input
                      type="text"
                      value={config.telegram.channelHandle}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          telegram: {
                            ...prev.telegram,
                            channelHandle: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Formatting Mode
                    </label>
                    <select
                      value={config.telegram.parseMode}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          telegram: {
                            ...prev.telegram,
                            parseMode: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 bg-white focus:outline-none focus:border-[#0D9488]"
                    >
                      <option value="Markdown">Markdown</option>
                      <option value="HTML">HTML</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    type="button"
                    onClick={handleSaveChannelConfig}
                    className="bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
                  >
                    Save Channel Settings
                  </button>
                </div>
              </div>

              {/* Automated Trigger Rules Card */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
                <div className="flex items-center gap-2 mb-3">
                  <SlidersHorizontal size={15} className="text-[#0D9488]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Automated Trigger Rules
                  </h2>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {[
                    {
                      key: "bookingConfirmation",
                      title: "Booking Confirmation",
                      desc: "Send instant receipt via Gmail and SMS when a tourist books a package.",
                    },
                    {
                      key: "eventReminder24h",
                      title: "24-Hour Event Reminder",
                      desc: "Notify attendees via Gmail, SMS, and Telegram one day prior to scheduled festivals.",
                    },
                    {
                      key: "providerVerification",
                      title: "Service Provider Verification",
                      desc: "Dispatch onboarding confirmation via Gmail and Telegram upon admin approval.",
                    },
                    {
                      key: "woredaRouteAlerts",
                      title: "Woreda Weather & Route Alerts",
                      desc: "Broadcast urgent travel advisories across SMS and Telegram.",
                    },
                  ].map((rule) => {
                    const active = Boolean(config.triggers[rule.key]);
                    return (
                      <div
                        key={rule.key}
                        className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{rule.title}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {rule.desc}
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={active}
                          aria-label={rule.title}
                          onClick={() => handleToggleTrigger(rule.key)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
                            active ? "bg-[#0D9488]" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                              active ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DELIVERY LOGS */}
          {activeTab === "Delivery Logs" && (
            <div className="space-y-4">
              {/* Filter Pills + Export CSV */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  {LOG_FILTERS.map((flt) => {
                    const active = logFilter === flt;
                    return (
                      <button
                        key={flt}
                        type="button"
                        onClick={() => setLogFilter(flt)}
                        className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                          active
                            ? "bg-slate-200/80 text-slate-900 font-semibold"
                            : "text-slate-600 hover:bg-white"
                        }`}
                      >
                        {flt}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleExportLogsCsv}
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-md shadow-2xs"
                >
                  <Download size={12} />
                  <span>Export CSV</span>
                </button>
              </div>

              {/* Delivery Logs Table */}
              <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-600 bg-slate-50/50">
                        <th className="py-2.5 px-4">Notification</th>
                        <th className="py-2.5 px-3">Channels</th>
                        <th className="py-2.5 px-3">Audience</th>
                        <th className="py-2.5 px-3">Recipients</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleLogs.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {item.timeLabel}
                            </p>
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="space-y-1 text-[11px] text-slate-600">
                              {item.channels.map((ch) => (
                                <div
                                  key={ch}
                                  className="inline-flex items-center gap-1.5 mr-2.5"
                                >
                                  {renderChannelBadgeIcon(ch)}
                                  <span>{ch}</span>
                                </div>
                              ))}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-slate-600">
                            {item.audience}
                          </td>

                          <td className="py-3.5 px-3 font-medium text-slate-800">
                            {Number(item.recipients).toLocaleString()}
                          </td>

                          <td className="py-3.5 px-3">
                            <span
                              className={`font-semibold text-[11px] ${
                                item.statusLabel === "Delivered"
                                  ? "text-[#0D9488]"
                                  : "text-amber-500"
                              }`}
                            >
                              {item.statusLabel}
                            </span>
                            <span className="text-[11px] text-slate-400 ml-1">
                              · {item.rateLabel}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            {item.canRetry ? (
                              <button
                                type="button"
                                onClick={() => handleRetryLog(item._id)}
                                className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-medium px-2.5 py-1 rounded-md"
                              >
                                <RotateCw size={11} />
                                <span>Retry</span>
                              </button>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR RAIL (3 cols): Active Channels + Notification Highlights */}
        <div className="lg:col-span-3 space-y-4">
          {/* Active Channels */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold text-slate-900">
                Active Channels
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("Gmail, SMS & Telegram")}
                className="text-[11px] font-medium text-[#0D9488] hover:underline"
              >
                Configure
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="border border-slate-200/80 rounded-lg p-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail size={14} className="text-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-[11px]">
                      Gmail
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {config.gmail.connectedAddress}
                    </p>
                  </div>
                </div>
                <span className="bg-emerald-50 text-[#0D9488] text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                  Active
                </span>
              </div>

              <div className="border border-slate-200/80 rounded-lg p-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Smartphone size={14} className="text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-[11px]">SMS</p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {config.sms.senderId} ·{" "}
                      {config.sms.creditsRemaining.toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="bg-emerald-50 text-[#0D9488] text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                  Active
                </span>
              </div>

              <div className="border border-slate-200/80 rounded-lg p-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Send size={14} className="text-sky-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-[11px]">
                      Telegram
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {config.telegram.channelHandle} ·{" "}
                      {config.telegram.subscribers.toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="bg-emerald-50 text-[#0D9488] text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* Notification Highlights */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
            <h2 className="text-xs font-bold text-slate-900 mb-3">
              Notification Highlights
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Unread Alerts</span>
                <span className="font-bold text-slate-900">{unreadCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Gmail Sent Today</span>
                <span className="font-bold text-slate-900">
                  {Number(config.gmailSentToday).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">SMS Credits</span>
                <span className="font-bold text-slate-900">
                  {Number(config.sms.creditsRemaining).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Telegram Subscribers</span>
                <span className="font-bold text-slate-900">
                  {Number(config.telegram.subscribers).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compose Notification Modal */}
      {composeModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900">
                Compose Notification Alert
              </h2>
              <button
                type="button"
                onClick={() => setComposeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Alert Title *</label>
                <input
                  type="text"
                  required
                  value={newAlertForm.title}
                  onChange={(e) =>
                    setNewAlertForm({ ...newAlertForm, title: e.target.value })
                  }
                  placeholder="e.g., Lake Hayq boat schedule update"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Details *</label>
                <textarea
                  rows={3}
                  required
                  value={newAlertForm.description}
                  onChange={(e) =>
                    setNewAlertForm({
                      ...newAlertForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe the update or coordinator request..."
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1">Channel</label>
                  <select
                    value={newAlertForm.channel}
                    onChange={(e) =>
                      setNewAlertForm({
                        ...newAlertForm,
                        channel: e.target.value,
                      })
                    }
                    className="w-full border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                  >
                    <option value="Gmail">Gmail</option>
                    <option value="SMS">SMS</option>
                    <option value="Telegram">Telegram</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Module</label>
                  <input
                    type="text"
                    value={newAlertForm.moduleTag}
                    onChange={(e) =>
                      setNewAlertForm({
                        ...newAlertForm,
                        moduleTag: e.target.value,
                      })
                    }
                    className="w-full border border-slate-300 rounded-md px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Woreda</label>
                  <input
                    type="text"
                    value={newAlertForm.woredaTag}
                    onChange={(e) =>
                      setNewAlertForm({
                        ...newAlertForm,
                        woredaTag: e.target.value,
                      })
                    }
                    className="w-full border border-slate-300 rounded-md px-2.5 py-1.5"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newAlertForm.priority}
                  onChange={(e) =>
                    setNewAlertForm({
                      ...newAlertForm,
                      priority: e.target.checked,
                    })
                  }
                  className="accent-[#0D9488]"
                />
                <span>Mark as Priority alert</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setComposeModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-md font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-[#0D9488] text-white rounded-md font-semibold"
                >
                  Add Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;