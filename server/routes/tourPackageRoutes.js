const express = require("express");
const router = express.Router();
const {
  getTourPackages,
  createTourPackage,
  togglePackageStatus,
} = require("../controllers/tourPackageController");

router.get("/", getTourPackages);
router.post("/", createTourPackage);
router.patch("/:id/status", togglePackageStatus);

module.exports = router;