const Category = require("../models/category");

// GET /api/categories?status=All
exports.getCategories = async (req, res) => {
  try {
    const { status = "All" } = req.query;
    const allCategories = await Category.find().sort({ createdAt: 1 });

    const totalCategories = allCategories.length;
    const activeCategories = allCategories.filter((c) => c.status === "Active");
    const draftCategories = allCategories.filter((c) => c.status === "Draft");
    const publishedGroups = activeCategories.length;
    const classifiedSites = allCategories.reduce((sum, c) => sum + (c.sitesCount || 0), 0);

    const largestCategory =
      allCategories.length > 0
        ? [...allCategories].sort((a, b) => (b.sitesCount || 0) - (a.sitesCount || 0))[0]
        : null;

    const filtered =
      status === "Active"
        ? activeCategories
        : status === "Draft"
        ? draftCategories
        : allCategories;

    res.status(200).json({
      counts: {
        all: totalCategories,
        active: activeCategories.length,
        draft: draftCategories.length,
      },
      stats: {
        totalCategories,
        publishedGroups,
        classifiedSites,
        largestGroup: largestCategory ? largestCategory.name : "N/A",
      },
      categories: filtered,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load categories", error: error.message });
  }
};

// POST /api/categories
exports.createCategory = async (req, res) => {
  try {
    const { name, description, sitesCount, woredasCount, highlightsText, status } = req.body;

    const category = await Category.create({
      name,
      description,
      sitesCount: Number(sitesCount) || 0,
      woredasCount: Number(woredasCount) || 1,
      highlightsText: highlightsText || "",
      status: status || "Active",
    });

    res.status(201).json({ message: "Category created successfully", category });
  } catch (error) {
    res.status(500).json({ message: "Failed to create category", error: error.message });
  }
};

// PUT /api/categories/:id
exports.updateCategory = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.sitesCount !== undefined) updates.sitesCount = Number(updates.sitesCount);
    if (updates.woredasCount !== undefined) updates.woredasCount = Number(updates.woredasCount);

    const updated = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({ message: "Category updated successfully", category: updated });
  } catch (error) {
    res.status(500).json({ message: "Failed to update category", error: error.message });
  }
};

// DELETE /api/categories/:id
exports.deleteCategory = async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete category", error: error.message });
  }
};