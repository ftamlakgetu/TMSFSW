const ServiceProvider = require("../models/ServiceProviders");

// GET /api/providers?category=Transport&search=hayq
exports.getProviders = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== "All") filter.category = category;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { woreda: rx }, { licenseId: rx }];
    }

    const providers = await ServiceProvider.find(filter).sort({ createdAt: -1 });
    res.json(providers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/providers
exports.createProvider = async (req, res) => {
  try {
    const provider = await ServiceProvider.create(req.body);
    res.status(201).json(provider);
  } catch (err) {
    const message =
      err.code === 11000 ? "That license ID is already registered." : err.message;
    res.status(400).json({ message });
  }
};

// PUT /api/providers/:id
exports.updateProvider = async (req, res) => {
  try {
    const provider = await ServiceProvider.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    res.json(provider);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/providers/:id/status   body: { status: "Verified" | "Pending" }
exports.setProviderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Verified", "Pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const provider = await ServiceProvider.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    res.json(provider);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/providers/approve-pending  -> verifies every pending provider
exports.approveAllPending = async (req, res) => {
  try {
    const result = await ServiceProvider.updateMany(
      { status: "Pending" },
      { status: "Verified" }
    );
    res.json({ approved: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/providers/:id
exports.deleteProvider = async (req, res) => {
  try {
    const provider = await ServiceProvider.findByIdAndDelete(req.params.id);
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    res.json({ message: "Provider deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
