const express = require("express");
const router = express.Router();
const {
  getSettings,
  updateSection,
  runSnapshot,
  rotateApiKey,
} = require("../controllers/systemSettingsController");

router.get("/", getSettings);
router.put("/:section", updateSection);
router.post("/backup/snapshot", runSnapshot);
router.post("/analytics-api/rotate-key", rotateApiKey);

module.exports = router;