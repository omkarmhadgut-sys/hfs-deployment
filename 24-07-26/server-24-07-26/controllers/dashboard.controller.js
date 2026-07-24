const dashboardService = require("../services/dashboard.service");

/**
 * GET /api/v1/dashboard/daily-kpis
 * Retrieves high-level summary metrics for the loan disbursement operational dashboard.
 */
const getDailyKPIs = async (req, res) => {
  try {
    const kpiMetrics = await dashboardService.getDailyKPIMetrics();

    return res.status(200).json({
      success: true,
      message: "Daily operational KPI metrics retrieved successfully.",
      data: kpiMetrics,
    });
  } catch (error) {
    console.error("Controller Error [getDailyKPIs]:", error.message);

    return res.status(500).json({
      success: false,
      message:
        "An internal server error occurred while generating dashboard metrics.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

module.exports = {
  getDailyKPIs,
};
