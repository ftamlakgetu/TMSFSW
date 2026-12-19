const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    isEmailVerified: { type: Boolean, default: true },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    phone: { type: String, trim: true, default: "" },
    dob: { type: Date },
    sex: { type: String, enum: ["Male", "Female", ""] },
    region: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    zone: { type: String, trim: true, default: "" },
    role: {
      type: String,
      enum: [
        "System Administrator",
        "Tour Guide",
        "Service Provider",
        "Zone Editor",
        "Hotel Manager",
        "Tourist",
      ],
      default: "Tourist",
    },
    woreda: { type: String, default: "Dessie" },
    kebele: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["Active", "Pending", "Suspended"], default: "Active" },
    avatar: {
      type: String,
      default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);