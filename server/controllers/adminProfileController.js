const AdminProfile = require("../models/adminProfile");

const DEFAULT_SESSIONS = [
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

const DEFAULT_MATRIX = [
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

const DEFAULT_ACTIVITY = [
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

async function getOrCreateProfile() {
  let profile = await AdminProfile.findOne();
  if (!profile) {
    profile = await AdminProfile.create({
      sessions: DEFAULT_SESSIONS,
      alertMatrix: DEFAULT_MATRIX,
      activityLog: DEFAULT_ACTIVITY,
    });
  }
  return profile;
}

// GET /api/profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    res.status(200).json({ profile });
  } catch (error) {
    res.status(500).json({ message: "Failed to load profile", error: error.message });
  }
};

// PUT /api/profile
exports.updateProfile = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    const { fullName, roleTitle, email, phone, bureau, avatarUrl } = req.body;

    if (fullName !== undefined) profile.fullName = fullName;
    if (roleTitle !== undefined) profile.roleTitle = roleTitle;
    if (email !== undefined) profile.email = email;
    if (phone !== undefined) profile.phone = phone;
    if (bureau !== undefined) profile.bureau = bureau;
    if (avatarUrl !== undefined) profile.avatarUrl = avatarUrl;

    profile.activityLog.unshift({
      action: "Updated administrator account & bureau details",
      module: "My Profile",
      timeLabel: "Just now",
    });

    await profile.save();
    res.status(200).json({ message: "Profile saved", profile });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
};

// PUT /api/profile/security
exports.updateSecurity = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    const {
      currentPassword,
      newPassword,
      twoFactorEnabled,
      verificationChannel,
      signOutSessionId,
    } = req.body;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters" });
      }
      profile.passwordLastUpdated = "Updated just now";
      profile.activityLog.unshift({
        action: "Changed administrator account password",
        module: "Security",
        timeLabel: "Just now",
      });
    }

    if (typeof twoFactorEnabled === "boolean") {
      profile.twoFactorEnabled = twoFactorEnabled;
    }

    if (verificationChannel) {
      profile.verificationChannel = verificationChannel;
    }

    if (signOutSessionId) {
      profile.sessions = profile.sessions.filter((s) => s.id !== signOutSessionId);
      profile.activityLog.unshift({
        action: "Signed out remote coordinator session",
        module: "Security",
        timeLabel: "Just now",
      });
    }

    await profile.save();
    res.status(200).json({ message: "Security settings updated", profile });
  } catch (error) {
    res.status(500).json({ message: "Failed to update security", error: error.message });
  }
};

// PUT /api/profile/notifications
exports.updateNotifications = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    const { channels, alertMatrix } = req.body;

    if (channels) {
      profile.channels = { ...profile.channels, ...channels };
    }
    if (Array.isArray(alertMatrix)) {
      profile.alertMatrix = alertMatrix;
    }

    profile.activityLog.unshift({
      action: "Configured Gmail, SMS & Telegram notification channels",
      module: "Notifications",
      timeLabel: "Just now",
    });

    await profile.save();
    res.status(200).json({ message: "Notification preferences saved", profile });
  } catch (error) {
    res.status(500).json({ message: "Failed to update notifications", error: error.message });
  }
};