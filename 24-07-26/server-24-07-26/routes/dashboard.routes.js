const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboard.controller");
const { authenticate } = require("../middleware/auth");

// Every route requires authentication
router.use(authenticate);

// Dropdown
/**
 * @route   GET /api/v1/dashboard/daily-kpis
 * @desc    Get top-level dashboard metrics (Total Received, STP Rate, Failure Rate, Active Manual Queue)
 * @access  Private/Internal Business Team
 */
router.get(
  "/daily-kpis",
  // protect, // Ensure user is authenticated via JWT
  // authorize("Admin", "User"), // Allow both roles to view operational dashboard
  dashboardController.getDailyKPIs
);

module.exports = router;
