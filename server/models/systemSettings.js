const mongoose = require("mongoose");

const snapshotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    meta: { type: String, required: true },
  },
  { _id: false }
);

const systemSettingsSchema = new mongoose.Schema(
  {
    general: {
      systemName: {
        type: String,
        default: "South Wollo Tourism Management System (SWTMS)",
      },
      contactEmail: {
        type: String,
        default: "info@southwollotourism.gov.et",
      },
      supportPhone: {
        type: String,
        default: "+251 33 111 2233",
      },
      language: {
        type: String,
        default: "English / Amharic",
      },
      timeZoneCalendar: {
        type: String,
        default: "East Africa Time (EAT) / Ethiopian Calendar",
      },
      woredas: {
        type: [String],
        default: [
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
    },
    destinationRules: {
      requireHeritagePermit: { type: Boolean, default: true },
      autoApproveGuides: { type: Boolean, default: false },
      allowSameDayBooking: { type: Boolean, default: true },
      maxGroupSize: { type: Number, default: 45 },
      closureNoticeDays: { type: Number, default: 7 },
      freeCancellationHours: { type: Number, default: 24 },
    },
    userPermissions: {
      allowCoordinatorPublishEvents: { type: Boolean, default: true },
      allowProviderEditListings: { type: Boolean, default: true },
      requireAdminReviewPackages: { type: Boolean, default: true },
      allowOfficialRepliesReviews: { type: Boolean, default: true },
      allowCoordinatorExportReports: { type: Boolean, default: true },
    },
    security: {
      enforceTwoFactorAllAdmins: { type: Boolean, default: true },
      restrictApiToVerifiedOrigins: { type: Boolean, default: true },
      idleSessionTimeoutMinutes: { type: Number, default: 60 },
      auditLogRetentionDays: { type: Number, default: 365 },
      passwordRotationDays: { type: Number, default: 90 },
    },
    gmailIntegration: {
      connected: { type: Boolean, default: true },
      accountEmail: { type: String, default: "southwollotourism@gmail.com" },
      syncStatus: {
        type: String,
        default: "Syncing successfully · OAuth 2.0 Authenticated",
      },
      automatedBookingConfirmations: { type: Boolean, default: true },
      enableProviderApplicationEmails: { type: Boolean, default: true },
      syncTouristInquiriesToInbox: { type: Boolean, default: true },
      senderName: {
        type: String,
        default: "South Wollo Tourism Management System",
      },
      replyToAddress: {
        type: String,
        default: "inquiries@southwollotourism.gov.et",
      },
      dailyDigest: {
        type: String,
        default: "Send summary every day at 8:00 AM",
      },
    },
    notificationsAlerts: {
      eventCapacityThreshold: { type: Number, default: 85 },
      quietHoursStart: { type: String, default: "10:00 PM" },
      quietHoursEnd: { type: String, default: "06:00 AM" },
      escalateUrgentViaSms: { type: Boolean, default: true },
      mirrorFestivalToTelegram: { type: Boolean, default: true },
      sendDailySummarySuperAdmin: { type: Boolean, default: true },
    },
    systemBackup: {
      lastSnapshot: { type: String, default: "Today, 02:00 AM" },
      schedule: { type: String, default: "Daily at 02:00 AM EAT" },
      retentionSnapshots: { type: Number, default: 30 },
      includeMediaInSnapshots: { type: Boolean, default: true },
      recentSnapshots: { type: [snapshotSchema], default: [] },
    },
    analyticsApi: {
      enabled: { type: Boolean, default: true },
      lastSyncedText: { type: String, default: "Last synced 6 mins ago · 200 OK" },
      endpointUrl: {
        type: String,
        default: "https://api.southwollotourism.gov.et/v1/analytics",
      },
      syncCadence: { type: String, default: "Every 15 minutes" },
      apiKeyMasked: { type: String, default: "sw_live_9f82••••••••4c19" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SystemSettings", systemSettingsSchema);