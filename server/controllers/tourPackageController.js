const TourPackage = require("../models/tourPackage");

// GET /api/tour-packages?tab=All Packages
exports.getTourPackages = async (req, res) => {
  try {
    const { tab = "All Packages" } = req.query;
    const allPackages = await TourPackage.find().sort({ createdAt: 1 });

    let filtered = allPackages;
    if (tab === "Featured") {
      filtered = allPackages.filter((pkg) => pkg.featured);
    } else if (tab === "Multi-Day") {
      filtered = allPackages.filter((pkg) => pkg.packageType === "Multi-Day");
    } else if (tab === "Day Trips") {
      filtered = allPackages.filter((pkg) => pkg.packageType === "Day Trips");
    }

    const activeCount = allPackages.filter((pkg) => pkg.status === "Active").length;

    res.status(200).json({
      packages: filtered,
      summary: {
        activeCount,
        totalCount: allPackages.length,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tour packages", error: error.message });
  }
};

// POST /api/tour-packages
exports.createTourPackage = async (req, res) => {
  try {
    const {
      title,
      routeSummary,
      packageType,
      featured,
      priceEtb,
      bookingsCount,
      status,
      artworkType,
    } = req.body;

    const created = await TourPackage.create({
      title,
      routeSummary,
      packageType: packageType || "Multi-Day",
      featured: featured !== undefined ? Boolean(featured) : true,
      priceEtb: Number(priceEtb) || 0,
      bookingsCount: Number(bookingsCount) || 0,
      status: status || "Active",
      artworkType: artworkType || "mountains",
    });

    res.status(201).json({ message: "Tour package created", package: created });
  } catch (error) {
    res.status(500).json({ message: "Failed to create tour package", error: error.message });
  }
};

// PATCH /api/tour-packages/:id/status
exports.togglePackageStatus = async (req, res) => {
  try {
    const pkg = await TourPackage.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Tour package not found" });
    }

    const nextStatus =
      req.body.status || (pkg.status === "Active" ? "Paused" : "Active");
    pkg.status = nextStatus;
    await pkg.save();

    res.status(200).json(pkg);
  } catch (error) {
    res.status(500).json({ message: "Failed to update package status", error: error.message });
  }
};