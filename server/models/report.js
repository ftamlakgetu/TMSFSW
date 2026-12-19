const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    reportName: {
      type: String,
      required: [true, "Report name is required"],
      trim: true,
    },
    period: {
      type: String,
      required: [true, "Reporting period is required"],
      trim: true,
    },
    generatedBy: {
      type: String,
      default: "Abebe Kebede",
      trim: true,
    },
    format: {
      type: String,
      default: "PDF",
      trim: true,
    },
    fileUrl: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);