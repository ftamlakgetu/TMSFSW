const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    channel: {
      type: String,
      enum: ["Gmail", "SMS", "Telegram"],
      default: "SMS",
    },
    moduleTag: { type: String, default: "Events", trim: true },
    woredaTag: { type: String, default: "South Wollo", trim: true },
    timeLabel: { type: String, default: "Just now", trim: true },
    unread: { type: Boolean, default: true },
    priority: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const deliveryLogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    timeLabel: { type: String, default: "Just now", trim: true },
    channels: { type: [String], default: ["Gmail", "SMS", "Telegram"] },
    audience: { type: String, default: "Upcoming Event Attendees", trim: true },
    recipients: { type: Number, default: 4250 },
    statusLabel: { type: String, default: "Delivered", trim: true },
    rateLabel: { type: String, default: "99.4%", trim: true },
    canRetry: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const notificationConfigSchema = new mongoose.Schema(
  {
    gmail: {
      connectedAddress: { type: String, default: "ftamlakgetu69@gmail.com" },
      replyToAddress: { type: String, default: "support@southwollotourism.gov.et" },
      enabled: { type: Boolean, default: true },
    },
    sms: {
      provider: { type: String, default: "Ethio Telecom Enterprise SMS" },
      senderId: { type: String, default: "SOUTHWOLLO" },
      countryCode: { type: String, default: "+251" },
      creditsRemaining: { type: Number, default: 14820 },
      enabled: { type: Boolean, default: true },
    },
    telegram: {
      botUsername: { type: String, default: "@SouthWolloAlertsBot" },
      channelHandle: { type: String, default: "@SouthWolloTourism" },
      parseMode: { type: String, default: "Markdown" },
      subscribers: { type: Number, default: 4280 },
      enabled: { type: Boolean, default: true },
    },
    gmailSentToday: { type: Number, default: 342 },
    triggers: {
      bookingConfirmation: { type: Boolean, default: true },
      eventReminder24h: { type: Boolean, default: true },
      providerVerification: { type: Boolean, default: true },
      woredaRouteAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = {
  Alert: mongoose.model("NotificationAlert", alertSchema),
  DeliveryLog: mongoose.model("NotificationDeliveryLog", deliveryLogSchema),
  NotificationConfig: mongoose.model("NotificationConfig", notificationConfigSchema),
};