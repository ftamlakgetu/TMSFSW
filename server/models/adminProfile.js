const mongoose = require("mongoose");

const activityEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    module: { type: String, required: true, trim: true },
    timeLabel: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const sessionEntrySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    device: { type: String, required: true },
    meta: { type: String, required: true },
    isCurrent: { type: Boolean, default: false },
  },
  { _id: false }
);

const alertRowSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    gmail: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    telegram: { type: Boolean, default: false },
  },
  { _id: false }
);

const adminProfileSchema = new mongoose.Schema(
  {
    fullName: { type: String, default: "Abebe Kebede", trim: true },
    roleTitle: { type: String, default: "System Administrator", trim: true },
    email: { type: String, default: "abebe.k@southwollotourism.gov.et", trim: true },
    phone: { type: String, default: "+251 33 111 2233", trim: true },
    bureau: {
      type: String,
      default: "South Wollo Zone Culture & Tourism Bureau, Dessie",
      trim: true,
    },
    avatarUrl: { type: String, default: "" },
    jurisdiction: { type: String, default: "10 Woredas" },
    authMethod: { type: String, default: "Google OAuth 2.0" },
    memberSince: { type: String, default: "Oct 15, 2022" },
    passwordLastUpdated: { type: String, default: "Last updated 30 days ago" },
    twoFactorEnabled: { type: Boolean, default: true },
    verificationChannel: { type: String, default: "SMS (+251 33 •••• 2233)" },
    sessions: { type: [sessionEntrySchema], default: [] },
    channels: {
      gmail: { type: String, default: "abebe.k@southwollotourism.gov.et" },
      sms: { type: String, default: "+251 33 111 2233" },
      telegram: { type: String, default: "@AbebeKebede_SW" },
    },
    alertMatrix: { type: [alertRowSchema], default: [] },
    activityLog: { type: [activityEntrySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AdminProfile", adminProfileSchema);