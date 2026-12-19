const Event = require("../models/eventes");

// GET /api/events?tab=upcoming|ongoing|past&status=Published
exports.getEvents = async (req, res) => {
  try {
    const { tab, status } = req.query;
    const now = new Date();
    const filter = {};

    if (status) filter.status = status;
    if (tab === "upcoming") filter.startDate = { $gt: now };
    if (tab === "ongoing") {
      filter.startDate = { $lte: now };
      filter.endDate = { $gte: now };
    }
    if (tab === "past") filter.endDate = { $lt: now };

    const events = await Event.find(filter).sort({
      startDate: tab === "past" ? -1 : 1,
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/events/:id
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
