const express = require("express");
const router = express.Router();
const {
  getNotificationsState,
  createAlert,
  markAllRead,
  toggleAlertRead,
  deleteAlert,
  sendBroadcast,
  updateConfig,
  retryLog,
} = require("../controllers/notificationController");

router.get("/", getNotificationsState);
router.post("/alerts", createAlert);
router.patch("/alerts/read-all", markAllRead);
router.patch("/alerts/:id/toggle-read", toggleAlertRead);
router.delete("/alerts/:id", deleteAlert);
router.post("/broadcast", sendBroadcast);
router.put("/config", updateConfig);
router.patch("/logs/:id/retry", retryLog);

module.exports = router;