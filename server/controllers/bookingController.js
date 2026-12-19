const Booking = require("../models/booking");

// GET /api/bookings?tab=&search=&destination=
exports.getBookings = async (req, res) => {
  try {
    const { tab = "All Bookings", search = "", destination = "All" } = req.query;
    const query = {};

    if (tab && tab !== "All Bookings") {
      query.status = tab;
    }

    if (destination && destination !== "All") {
      query.$or = [
        { destinationGroup: { $regex: destination, $options: "i" } },
        { packageOrSite: { $regex: destination, $options: "i" } },
      ];
    }

    if (search.trim()) {
      const searchCond = [
        { bookingId: { $regex: search.trim(), $options: "i" } },
        { touristName: { $regex: search.trim(), $options: "i" } },
        { packageOrSite: { $regex: search.trim(), $options: "i" } },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchCond }];
        delete query.$or;
      } else {
        query.$or = searchCond;
      }
    }

    const bookings = await Booking.find(query).sort({ createdAt: -1 });
    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch bookings", error: error.message });
  }
};

// POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const {
      bookingId,
      touristName,
      packageOrSite,
      destinationGroup,
      checkIn,
      guests,
      amountEtb,
      status,
    } = req.body;

    const generatedId =
      bookingId && bookingId.trim()
        ? bookingId.trim()
        : `SW-${Math.floor(2050 + Math.random() * 8900)}`;

    const created = await Booking.create({
      bookingId: generatedId,
      touristName,
      packageOrSite,
      destinationGroup: destinationGroup || packageOrSite,
      checkIn: checkIn || "",
      guests: Number(guests) || 1,
      amountEtb: Number(amountEtb) || 0,
      status: status || "Pending",
    });

    res.status(201).json({ message: "Booking created successfully", booking: created });
  } catch (error) {
    res.status(500).json({ message: "Failed to create booking", error: error.message });
  }
};

// PATCH /api/bookings/:id/status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update booking status", error: error.message });
  }
};