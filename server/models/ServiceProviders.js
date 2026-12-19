const mongoose = require("mongoose");
 
const PROVIDER_CATEGORIES = [
  "Hotel & Lodge",
  "Tour Operator",
  "Transport",
  "Restaurant",
];
 
const serviceProviderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    category: { type: String, enum: PROVIDER_CATEGORIES, required: true },
    woreda: { type: String, required: true, trim: true },
    licenseId: { type: String, required: true, unique: true, trim: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    status: { type: String, enum: ["Verified", "Pending"], default: "Pending" },
  },
  { timestamps: true }
);
 
module.exports = mongoose.model("ServiceProvider", serviceProviderSchema);