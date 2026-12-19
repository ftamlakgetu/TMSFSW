const bcrypt = require("bcryptjs");
const User = require("../models/user");

// @desc    Get all users with optional search, role, status, and tab filters + summary stats
// @route   GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role = "All Roles",
      status = "All Statuses",
      tab = "All Users",
    } = req.query;

    const filter = {};

    if (search.trim()) {
      filter.$or = [
        { fullName: { $regex: search.trim(), $options: "i" } },
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { woreda: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (role !== "All Roles") {
      filter.role = role;
    }

    if (status !== "All Statuses") {
      filter.status = status;
    }

    if (tab === "Administrators") {
      filter.role = { $in: ["System Administrator", "Tourism Management", "Zone Editor"] };
    } else if (tab === "Tour Guides") {
      filter.role = "Tour Guide";
    } else if (tab === "Service Providers") {
      filter.role = { $in: ["Service Provider", "Hotel Manager", "Driver"] };
    } else if (tab === "Tourists") {
      filter.role = { $in: ["Tourist", "Passenger"] };
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });

    const totalUsers = await User.countDocuments();
    const licensedGuides = await User.countDocuments({
      role: "Tour Guide",
      status: "Active",
    });
    const pendingApprovals = await User.countDocuments({ status: "Pending" });

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const newThisMonth = await User.countDocuments({ createdAt: { $gte: monthStart } });

    res.status(200).json({
      stats: {
        totalUsers,
        licensedGuides,
        pendingApprovals,
        newThisMonth,
      },
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
};

// @desc    Create a new user
// @route   POST /api/users
exports.createUser = async (req, res) => {
  try {
    const {
      fullName,
      name,
      email,
      password,
      phone,
      dob,
      sex,
      region,
      city,
      zone,
      role,
      woreda,
      kebele,
      status,
      avatar,
    } = req.body;
    const normalizedEmail = (email || "").toLowerCase().trim();

    const requiredFields = [fullName || name, normalizedEmail, password, phone, sex, region, city, zone, woreda, role];
    if (requiredFields.some((value) => typeof value !== "string" || !value.trim())) {
      return res.status(400).json({ message: "Complete all required user details." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    if (avatar && !isValidUploadedAvatar(avatar)) {
      return res.status(400).json({ message: "Profile photo must be a JPG, PNG, or WebP image smaller than 1 MB." });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "A user with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password || "SouthWollo@123", 10);

    const created = await User.create({
      fullName: fullName || name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      dob: dob || undefined,
      sex,
      region: region.trim(),
      city: city.trim(),
      zone: zone.trim(),
      role: role || "Tourist",
      woreda: woreda.trim(),
      kebele: typeof kebele === "string" ? kebele.trim() : "",
      status: status || "Active",
      ...(avatar ? { avatar } : {}),
    });

    const userObj = created.toObject();
    delete userObj.password;

    res.status(201).json({ message: "User created successfully", user: userObj });
  } catch (error) {
    res.status(500).json({ message: "Failed to create user", error: error.message });
  }
};

// @desc    Update user details, role, woreda, or status
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const updates = { ...req.body };

    if (updates.avatar && !isValidUploadedAvatar(updates.avatar)) {
      return res.status(400).json({ message: "Profile photo must be a JPG, PNG, or WebP image smaller than 1 MB." });
    }

    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();
    }

    if (updates.password && updates.password.trim()) {
      updates.password = await bcrypt.hash(updates.password, 10);
    } else {
      delete updates.password;
    }

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User updated successfully", user: updated });
  } catch (error) {
    res.status(500).json({ message: "Failed to update user", error: error.message });
  }
};

function isValidUploadedAvatar(avatar) {
  return (
    typeof avatar === "string" &&
    avatar.length <= 1_500_000 &&
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar)
  );
}

// @desc    Delete a user
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
};