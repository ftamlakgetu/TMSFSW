
const mongoose = require("mongoose");
 
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    location: { type: String, required: true, trim: true }, // e.g. "Ambasel Woreda"
    startDate: { type: Date, required: true },
    endDate: { type: Date }, // optional, defaults to startDate
    attendees: { type: Number, default: 0, min: 0 },
    vendors: { type: Number, default: 0, min: 0 },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Draft",
    },
  },
  { timestamps: true }
);
 
eventSchema.pre("save", function () {
  if (!this.endDate) this.endDate = this.startDate;
});
 
module.exports = mongoose.model("Event", eventSchema);
 