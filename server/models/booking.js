const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    touristName: {
      type: String,
      required: [true, "Tourist name is required"],
      trim: true,
    },
    packageOrSite: {
      type: String,
      required: [true, "Package or site is required"],
      trim: true,
    },
    destinationGroup: {
      type: String,
      trim: true,
      default: "Lake Hayq",
    },
    checkIn: {
      type: String,
      trim: true,
      default: "",
    },
    guests: {
      type: Number,
      min: 1,
      default: 1,
    },
    amountEtb: {
      type: Number,
      required: [true, "Amount in ETB is required"],
      min: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);