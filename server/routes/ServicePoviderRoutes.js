const express = require("express");
const {
  getProviders,
  createProvider,
  updateProvider,
  setProviderStatus,
  approveAllPending,
  deleteProvider,
} = require("../controllers/serviceProviderController");

const router = express.Router();

// Add protect/adminOnly to every route here, e.g. router.use(protect, adminOnly)
router.get("/", getProviders);
router.post("/", createProvider);

// Must be declared before "/:id" routes so "approve-pending" isn't read as an id
router.patch("/approve-pending", approveAllPending);

router.put("/:id", updateProvider);
router.patch("/:id/status", setProviderStatus);
router.delete("/:id", deleteProvider);

module.exports = router;

