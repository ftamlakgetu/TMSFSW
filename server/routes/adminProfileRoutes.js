const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  updateSecurity,
  updateNotifications,
} = require("../controllers/adminProfileController");

router.get("/", getProfile);
router.put("/", updateProfile);
router.put("/security", updateSecurity);
router.put("/notifications", updateNotifications);

module.exports = router;