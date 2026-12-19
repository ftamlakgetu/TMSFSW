const express = require("express");
const router = express.Router();
const {
  getReviews,
  updateReviewStatus,
} = require("../controllers/reviewController");

router.get("/", getReviews);
router.patch("/:id/status", updateReviewStatus);

module.exports = router;