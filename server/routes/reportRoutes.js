const express = require("express");
const router = express.Router();
const {
  getReportsOverview,
  createReport,
} = require("../controllers/reportController");

router.get("/", getReportsOverview);
router.post("/", createReport);

module.exports = router;