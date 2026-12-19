const Review = require("../models/review");

// GET /api/reviews?tab=All Reviews
exports.getReviews = async (req, res) => {
  try {
    const { tab = "All Reviews" } = req.query;
    const allReviews = await Review.find().sort({ createdAt: -1 });

    let filtered = allReviews;
    if (tab === "Published") {
      filtered = allReviews.filter((r) => r.status === "Published");
    } else if (tab === "Pending") {
      filtered = allReviews.filter((r) => r.status === "Pending");
    }

    const publishedCount = allReviews.filter((r) => r.status === "Published").length;
    const pendingCount = allReviews.filter((r) => r.status === "Pending").length;

    res.status(200).json({
      reviews: filtered,
      counts: {
        all: allReviews.length,
        published: publishedCount,
        pending: pendingCount,
      },
      satisfaction: {
        score: "4.8",
        totalReviews: 1426,
        breakdown: [
          { stars: 5, percent: 81 },
          { stars: 4, percent: 13 },
          { stars: 3, percent: 4 },
          { stars: 2, percent: 1 },
          { stars: 1, percent: 1 },
        ],
        highestRatedSite: "Lake Hayq (4.9)",
        avgModerationTime: "2.4 hours",
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reviews", error: error.message });
  }
};

// PATCH /api/reviews/:id/status
exports.updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update review status", error: error.message });
  }
};