const Tour = require("../models/tour");

// @desc    Get all destinations (optionally filtered by category or search)
// @route   GET /api/tours
exports.getTours = async (req, res) => {
  try {
    const { category = "All Destinations", search = "" } = req.query;
    const filter = {};

    if (category && category !== "All Destinations") {
      filter.category = category;
    }

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { woreda: { $regex: search.trim(), $options: "i" } },
        { category: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const tours = await Tour.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ destinations: tours, tours });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch destinations", error: error.message });
  }
};

// @desc    Create a new destination
// @route   POST /api/tours
exports.createTour = async (req, res) => {
  try {
    const { name, woreda, category, rating, status, imageUrl, description } = req.body;

    const destination = await Tour.create({
      name,
      woreda,
      category: category || "Lakes & Nature",
      rating: rating !== undefined ? Number(rating) : 4.5,
      status: status || "Published",
      imageUrl,
      description: description || "",
    });

    res.status(201).json({
      message: "Destination created successfully",
      destination,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create destination", error: error.message });
  }
};

// @desc    Update an existing destination
// @route   PUT /api/tours/:id
exports.updateTour = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.rating !== undefined) {
      updates.rating = Number(updates.rating);
    }

    const updated = await Tour.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Destination not found" });
    }

    res.status(200).json({
      message: "Destination updated successfully",
      destination: updated,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update destination", error: error.message });
  }
};

// @desc    Delete a destination
// @route   DELETE /api/tours/:id
exports.deleteTour = async (req, res) => {
  try {
    const deleted = await Tour.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.status(200).json({ message: "Destination deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete destination", error: error.message });
  }
};