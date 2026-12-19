const mongoose = require("mongoose");

const tourPackageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Package title is required"],
      trim: true,
    },
    routeSummary: {
      type: String,
      required: [true, "Route and duration summary is required"],
      trim: true,
    },
    packageType: {
      type: String,
      enum: ["Multi-Day", "Day Trips"],
      default: "Multi-Day",
    },
    featured: {
      type: Boolean,
      default: true,
    },
    priceEtb: {
      type: Number,
      required: [true, "Price in ETB is required"],
      min: 0,
    },
    bookingsCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Paused"],
      default: "Active",
    },
    artworkType: {
      type: String,
      enum: ["lake", "mountains", "monastery", "palace", "ridge"],
      default: "mountains",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TourPackage", tourPackageSchema);