const mongoose = require("mongoose");

const tourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Destination name is required"],
      trim: true,
    },
    woreda: {
      type: String,
      required: [true, "Woreda / location is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "Lakes & Nature",
        "Religious Heritage",
        "Historical Sites",
        "Viewpoints",
      ],
      default: "Lakes & Nature",
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5,
    },
    status: {
      type: String,
      enum: ["Published", "Draft", "Archived"],
      default: "Published",
    },
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Tour", tourSchema);

