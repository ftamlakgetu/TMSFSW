const SystemSettings = require("../models/systemSettings");

const DEFAULT_SNAPSHOTS = [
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
];

async function getOrCreateSettings() {
  let doc = await SystemSettings.findOne();
  if (!doc) {
    doc = await SystemSettings.create({
      systemBackup: {
        lastSnapshot: "Today, 02:00 AM",
        schedule: "Daily at 02:00 AM EAT",
        retentionSnapshots: 30,
        includeMediaInSnapshots: true,
        recentSnapshots: DEFAULT_SNAPSHOTS,
      },
    });
  }
  return doc;
}

// GET /api/settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.status(200).json({ settings });
  } catch (error) {
    res.status(500).json({ message: "Failed to load settings", error: error.message });
  }
};

// PUT /api/settings/:section
exports.updateSection = async (req, res) => {
  try {
    const { section } = req.params;
    const allowed = [
      "general",
      "destinationRules",
      "userPermissions",
      "security",
      "gmailIntegration",
      "notificationsAlerts",
      "systemBackup",
      "analyticsApi",
    ];

    if (!allowed.includes(section)) {
      return res.status(400).json({ message: "Invalid settings section" });
    }

    const doc = await getOrCreateSettings();
    const currentObj = doc[section]?.toObject ? doc[section].toObject() : doc[section];
    doc[section] = { ...currentObj, ...req.body };
    await doc.save();

    res.status(200).json({ message: "Settings saved", settings: doc });
  } catch (error) {
    res.status(500).json({ message: "Failed to save settings", error: error.message });
  }
};

// POST /api/settings/backup/snapshot
exports.runSnapshot = async (req, res) => {
  try {
    const doc = await getOrCreateSettings();
    const nowLabel = "Just now";
    doc.systemBackup.lastSnapshot = nowLabel;
    doc.systemBackup.recentSnapshots.unshift({
      id: `snap-${Date.now()}`,
      label: "Manual Administrative Snapshot",
      meta: `${nowLabel} · 43.1 MB`,
    });
    await doc.save();

    res.status(201).json({ message: "Snapshot created", settings: doc });
  } catch (error) {
    res.status(500).json({ message: "Failed to run snapshot", error: error.message });
  }
};

// POST /api/settings/analytics-api/rotate-key
exports.rotateApiKey = async (req, res) => {
  try {
    const doc = await getOrCreateSettings();
    const suffix = Math.floor(1000 + Math.random() * 9000);
    doc.analyticsApi.apiKeyMasked = `sw_live_${suffix}••••••••4c19`;
    doc.analyticsApi.lastSyncedText = "Last synced just now · 200 OK";
    await doc.save();

    res.status(200).json({ message: "API key rotated", settings: doc });
  } catch (error) {
    res.status(500).json({ message: "Failed to rotate API key", error: error.message });
  }
};