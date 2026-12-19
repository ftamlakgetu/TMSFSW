import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Camera,
  Upload,
  Trash2,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  Monitor,
  Smartphone,
  Mail,
  MessageSquare,
  Send,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/profile`;

const TABS = [
  "Personal Details",
  "Security & Password",
  "Notification Preferences",
  "Activity Log",
];

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&h=180&fit=crop";

const INITIAL_PERSONAL = {
  fullName: "Abebe Kebede",
  roleTitle: "System Administrator",
  email: "abebe.k@southwollotourism.gov.et",
  phone: "+251 33 111 2233",
  bureau: "South Wollo Zone Culture & Tourism Bureau, Dessie",
  avatarUrl: DEFAULT_AVATAR,
  jurisdiction: "10 Woredas",
  authMethod: "Google OAuth 2.0",
  memberSince: "Oct 15, 2022",
};

const INITIAL_SESSIONS = [
  {
    id: "sess-1",
    device: "Chrome on Linux · Admin Web Console",
    meta: "Dessie, South Wollo · Active now",
    isCurrent: true,
  },
  {
    id: "sess-2",
    device: "Android Field App · Coordinator Tablet",
    meta: "Kombolcha, South Wollo · Yesterday, 4:30 PM",
    isCurrent: false,
  },
];

const INITIAL_CHANNELS = {
  gmail: "abebe.k@southwollotourism.gov.et",
  sms: "+251 33 111 2233",
  telegram: "@AbebeKebede_SW",
};

const INITIAL_ALERT_MATRIX = [
  {
    key: "events",
    title: "Event Schedule & Capacity Alerts",
    description: "Updates when major festival attendance passes threshold.",
    gmail: true,
    sms: true,
    telegram: true,
  },
  {
    key: "providers",
    title: "Service Provider Registrations",
    description: "New guide, lodge, and transport operator verification requests.",
    gmail: true,
    sms: false,
    telegram: true,
  },
  {
    key: "advisories",
    title: "Urgent Woreda Route Advisories",
    description: "Weather, road, and pilgrimage shuttle coordination notices.",
    gmail: true,
    sms: true,
    telegram: true,
  },
  {
    key: "digest",
    title: "Weekly Tourism Performance Digest",
    description: "Bookings, reviews, and attendance metrics across 10 Woredas.",
    gmail: true,
    sms: false,
    telegram: false,
  },
];

const INITIAL_ACTIVITY_LOG = [
  {
    action: "Approved Gishen Mariam Pilgrimage shuttle schedule",
    module: "Events",
    timeLabel: "Today",
  },
  {
    action: "Verified 12 hospitality vendors in Tehuledere Woreda",
    module: "Service Providers",
    timeLabel: "Yesterday",
  },
  {
    action: "Updated Meskel Demera Festival attendance estimate",
    module: "Events",
    timeLabel: "Dec 09",
  },
  {
    action: "Configured Gmail, SMS & Telegram notification channels",
    module: "Notifications",
    timeLabel: "Dec 08",
  },
];

const MyProfile = () => {
  const [activeTab, setActiveTab] = useState("Personal Details");
  const [personal, setPersonal] = useState(INITIAL_PERSONAL);
  const [savedPersonal, setSavedPersonal] = useState(INITIAL_PERSONAL);
  const [usingSeedData, setUsingSeedData] = useState(true);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordLastUpdated, setPasswordLastUpdated] = useState(
    "Last updated 30 days ago"
  );
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [verificationChannel, setVerificationChannel] = useState(
    "SMS (+251 33 •••• 2233)"
  );
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);

  const [channels, setChannels] = useState(INITIAL_CHANNELS);
  const [alertMatrix, setAlertMatrix] = useState(INITIAL_ALERT_MATRIX);
  const [activityLog, setActivityLog] = useState(INITIAL_ACTIVITY_LOG);

  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fileInputRef = useRef(null);

  const applyBackendProfile = useCallback((doc) => {
    if (!doc) return;
    const mapped = {
      fullName: doc.fullName || INITIAL_PERSONAL.fullName,
      roleTitle: doc.roleTitle || INITIAL_PERSONAL.roleTitle,
      email: doc.email || INITIAL_PERSONAL.email,
      phone: doc.phone || INITIAL_PERSONAL.phone,
      bureau: doc.bureau || INITIAL_PERSONAL.bureau,
      avatarUrl: doc.avatarUrl || DEFAULT_AVATAR,
      jurisdiction: doc.jurisdiction || INITIAL_PERSONAL.jurisdiction,
      authMethod: doc.authMethod || INITIAL_PERSONAL.authMethod,
      memberSince: doc.memberSince || INITIAL_PERSONAL.memberSince,
    };
    setPersonal(mapped);
    setSavedPersonal(mapped);
    setUsingSeedData(false);

    if (doc.passwordLastUpdated) setPasswordLastUpdated(doc.passwordLastUpdated);
    if (typeof doc.twoFactorEnabled === "boolean") {
      setTwoFactorEnabled(doc.twoFactorEnabled);
    }
    if (doc.verificationChannel) setVerificationChannel(doc.verificationChannel);
    if (Array.isArray(doc.sessions) && doc.sessions.length > 0) {
      setSessions(doc.sessions);
    }
    if (doc.channels) {
      setChannels((prev) => ({ ...prev, ...doc.channels }));
    }
    if (Array.isArray(doc.alertMatrix) && doc.alertMatrix.length > 0) {
      setAlertMatrix(doc.alertMatrix);
    }
    if (Array.isArray(doc.activityLog) && doc.activityLog.length > 0) {
      setActivityLog(doc.activityLog);
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) return;
      const data = await res.json();
      if (data.profile) {
        applyBackendProfile(data.profile);
      }
    } catch {
      // Keep seed data if API is offline
    }
  }, [applyBackendProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const appendActivity = (action, module) => {
    setActivityLog((prev) => [{ action, module, timeLabel: "Just now" }, ...prev]);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Image must be 10 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPersonal((prev) => ({ ...prev, avatarUrl: String(reader.result) }));
      setErrorMessage("");
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPersonal((prev) => ({ ...prev, avatarUrl: "" }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    setSavedPersonal(personal);
    appendActivity("Updated administrator account & bureau details", "My Profile");
    setStatusMessage("Profile details saved.");

    if (usingSeedData) return;

    try {
      const res = await fetch(API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(personal),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        applyBackendProfile(data.profile);
      }
    } catch {
      // Local state already updated
    }
  };

  const handleResetProfile = () => {
    setPersonal(savedPersonal);
    setStatusMessage("");
    setErrorMessage("");
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!passwordForm.currentPassword) {
      setErrorMessage("Please enter your current password.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrorMessage("New password and confirmation do not match.");
      return;
    }

    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPasswordLastUpdated("Updated just now");
    appendActivity("Changed administrator account password", "Security");
    setStatusMessage("Password updated.");

    if (usingSeedData) return;

    try {
      await fetch(`${API_URL}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleToggleTwoFactor = async () => {
    const next = !twoFactorEnabled;
    setTwoFactorEnabled(next);
    appendActivity(
      `${next ? "Enabled" : "Disabled"} Two-Factor Authentication (2FA)`,
      "Security"
    );

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ twoFactorEnabled: next }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleChannelSelect = async (nextChannel) => {
    setVerificationChannel(nextChannel);
    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verificationChannel: nextChannel }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleSignOutSession = async (sessionId) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    appendActivity("Signed out remote coordinator session", "Security");
    setStatusMessage("Session signed out.");

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signOutSessionId: sessionId }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleSaveChannels = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("Delivery channels saved.");
    appendActivity(
      "Configured Gmail, SMS & Telegram notification channels",
      "Notifications"
    );

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/notifications`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channels, alertMatrix }),
      });
    } catch {
      // Keep local update
    }
  };

  const handleToggleMatrixCell = async (rowKey, field) => {
    const updatedMatrix = alertMatrix.map((row) =>
      row.key === rowKey ? { ...row, [field]: !row[field] } : row
    );
    setAlertMatrix(updatedMatrix);

    if (usingSeedData) return;
    try {
      await fetch(`${API_URL}/notifications`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channels, alertMatrix: updatedMatrix }),
      });
    } catch {
      // Keep local update
    }
  };

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Page Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your administrator account credentials, zonal bureau contact information, and recent activity.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-6 overflow-x-auto text-xs">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setActiveTab(tab);
              setStatusMessage("");
              setErrorMessage("");
            }}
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

      {statusMessage && (
        <p className="mb-4 rounded-md bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 text-xs font-medium text-emerald-700">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mb-4 rounded-md bg-rose-50 border border-rose-200/70 px-3.5 py-2 text-xs font-medium text-rose-700">
          {errorMessage}
        </p>
      )}

      {/* TAB 1: Personal Details */}
      {activeTab === "Personal Details" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Profile Card (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                {personal.avatarUrl ? (
                  <img
                    src={personal.avatarUrl}
                    alt={personal.fullName}
                    className="w-20 h-20 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-lg font-bold text-slate-500">
                    AK
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Change avatar"
                  className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-600 hover:text-slate-900"
                >
                  <Camera size={12} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </div>

              <h2 className="text-sm font-bold text-slate-900">
                {personal.fullName}
              </h2>
              <p className="text-[11px] font-medium text-[#0D9488] mt-0.5">
                {personal.roleTitle}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {personal.bureau}
              </p>

              <div className="flex items-center justify-center gap-2 mt-4 w-full">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-md"
                >
                  <Upload size={12} />
                  <span>Upload Photo</span>
                </button>

                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium px-2.5 py-1.5 rounded-md"
                >
                  <Trash2 size={12} />
                  <span>Remove</span>
                </button>
              </div>

              <p className="text-[10px] text-slate-400 mt-2.5">
                Click or drag JPG, PNG, or WebP (max 10 MB).
              </p>
            </div>

            <div className="border-t border-slate-100 mt-4 pt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Jurisdiction</span>
                <span className="font-semibold text-slate-800">
                  {personal.jurisdiction}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Auth method</span>
                <span className="font-semibold text-slate-800">
                  {personal.authMethod}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Member since</span>
                <span className="font-semibold text-slate-800">
                  {personal.memberSince}
                </span>
              </div>
            </div>
          </div>

          {/* Right Account Information Form (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900 mb-4">
              Account Information
            </h2>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={personal.fullName}
                    onChange={(e) =>
                      setPersonal({ ...personal, fullName: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Role Title
                  </label>
                  <input
                    type="text"
                    value={personal.roleTitle}
                    onChange={(e) =>
                      setPersonal({ ...personal, roleTitle: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={personal.email}
                    onChange={(e) =>
                      setPersonal({ ...personal, email: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={personal.phone}
                    onChange={(e) =>
                      setPersonal({ ...personal, phone: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Assigned Zonal Bureau
                </label>
                <input
                  type="text"
                  value={personal.bureau}
                  onChange={(e) =>
                    setPersonal({ ...personal, bureau: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-teal-700 text-white font-semibold px-4 py-2 rounded-md shadow-xs"
                >
                  Save Profile
                </button>
                <button
                  type="button"
                  onClick={handleResetProfile}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-2 rounded-md"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: Security & Password */}
      {activeTab === "Security & Password" && (
        <div className="space-y-5">
          {/* Change Password Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-start gap-2.5">
                <KeyRound size={16} className="text-[#0D9488] mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Change Password
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {passwordLastUpdated}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{showPasswords ? "Hide" : "Show"}</span>
              </button>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Current Password
                  </label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        currentPassword: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    New Password
                  </label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    placeholder="Min 8 characters"
                    className="w-full border border-slate-200 rounded-md px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-teal-700 text-white font-semibold px-4 py-2 rounded-md shadow-xs"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Two-Factor Authentication (2FA) Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  size={16}
                  className="text-[#0D9488] mt-0.5 shrink-0"
                />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Two-Factor Authentication (2FA)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Require a verification code on sign-in using SMS, Gmail, or an authenticator app.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={twoFactorEnabled}
                aria-label="Toggle Two-Factor Authentication"
                onClick={handleToggleTwoFactor}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors shrink-0 ${
                  twoFactorEnabled ? "bg-[#0D9488]" : "bg-slate-300"
                }`}
              >
                <span
                  className={`block w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                    twoFactorEnabled ? "translate-x-4.5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="mt-4 max-w-xs text-xs">
              <label className="block font-semibold text-slate-700 mb-1.5">
                Primary Verification Channel
              </label>
              <select
                value={verificationChannel}
                onChange={(e) => handleChannelSelect(e.target.value)}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-slate-800 bg-white focus:outline-none focus:border-[#0D9488]"
              >
                <option value="SMS (+251 33 •••• 2233)">
                  SMS (+251 33 •••• 2233)
                </option>
                <option value="Gmail (abebe.k@southwollotourism.gov.et)">
                  Gmail (abebe.k@southwollotourism.gov.et)
                </option>
                <option value="Authenticator App">Authenticator App</option>
              </select>
            </div>
          </div>

          {/* Active Devices & Sessions Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900 mb-4">
              Active Devices & Sessions
            </h2>

            <div className="divide-y divide-slate-100">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                      {sess.isCurrent ? (
                        <Monitor size={16} />
                      ) : (
                        <Smartphone size={16} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {sess.device}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {sess.meta}
                      </p>
                    </div>
                  </div>

                  {sess.isCurrent ? (
                    <span className="text-xs font-medium text-[#0D9488] shrink-0">
                      Current session
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSignOutSession(sess.id)}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-md shrink-0"
                    >
                      Sign Out
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Notification Preferences */}
      {activeTab === "Notification Preferences" && (
        <div className="space-y-5">
          {/* Personal Delivery Channels Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Personal Delivery Channels
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Configure where your personal administrator alerts are delivered across Gmail, SMS, and Telegram.
            </p>

            <form onSubmit={handleSaveChannels} className="text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Gmail Address
                  </label>
                  <input
                    type="email"
                    value={channels.gmail}
                    onChange={(e) =>
                      setChannels({ ...channels, gmail: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    SMS Number
                  </label>
                  <input
                    type="text"
                    value={channels.sms}
                    onChange={(e) =>
                      setChannels({ ...channels, sms: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Telegram Username
                  </label>
                  <input
                    type="text"
                    value={channels.telegram}
                    onChange={(e) =>
                      setChannels({ ...channels, telegram: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-teal-700 text-white font-semibold px-4 py-2 rounded-md shadow-xs"
                >
                  Save Channels
                </button>
              </div>
            </form>
          </div>

          {/* Alert Routing Matrix Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Alert Routing Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Toggle which channels notify you for each administrative event type.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Alert Category</th>
                    <th className="py-2.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-rose-500">
                        <Mail size={12} />
                        <span>Gmail</span>
                      </span>
                    </th>
                    <th className="py-2.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-emerald-600">
                        <MessageSquare size={12} />
                        <span>SMS</span>
                      </span>
                    </th>
                    <th className="py-2.5 pl-4 text-center">
                      <span className="inline-flex items-center gap-1.5 text-sky-600">
                        <Send size={12} />
                        <span>Telegram</span>
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {alertMatrix.map((row) => (
                    <tr key={row.key}>
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-slate-900">{row.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {row.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={row.gmail}
                          onChange={() => handleToggleMatrixCell(row.key, "gmail")}
                          aria-label={`${row.title} via Gmail`}
                          className="w-3.5 h-3.5 accent-[#0D9488] rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={row.sms}
                          onChange={() => handleToggleMatrixCell(row.key, "sms")}
                          aria-label={`${row.title} via SMS`}
                          className="w-3.5 h-3.5 accent-[#0D9488] rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 pl-4 text-center">
                        <input
                          type="checkbox"
                          checked={row.telegram}
                          onChange={() =>
                            handleToggleMatrixCell(row.key, "telegram")
                          }
                          aria-label={`${row.title} via Telegram`}
                          className="w-3.5 h-3.5 accent-[#0D9488] rounded cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Activity Log */}
      {activeTab === "Activity Log" && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900">
            Recent Administrator Activity
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Audit trail of profile updates, security changes, and bureau actions.
          </p>

          <div className="divide-y divide-slate-100 text-xs">
            {activityLog.map((item, index) => (
              <div
                key={`${item.action}-${index}`}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">{item.action}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {item.module}
                  </p>
                </div>

                <span className="text-[11px] text-slate-400 shrink-0">
                  {item.timeLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProfile;