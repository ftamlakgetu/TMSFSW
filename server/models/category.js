const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    sitesCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    woredasCount: {
      type: Number,
      min: 0,
      default: 1,
    },
    highlightsText: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Draft"],
      default: "Active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);