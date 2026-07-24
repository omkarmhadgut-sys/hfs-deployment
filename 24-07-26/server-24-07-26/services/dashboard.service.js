const { Op, fn, col, literal } = require("sequelize");
const { DisbursementMainProcessing, AuditManualPull } = require("../models");

/**
 * Helper function to format JavaScript dates into a clean, safe SQL Server string format.
 */
const formatForMSSQL = (date) => {
  return date.toISOString().replace("T", " ").replace("Z", "");
};

/**
 * Fetches high-level operational metrics for today's dashboard summary widgets.
 * @returns {Promise<Object>} An object containing KPI metrics.
 */
const getDailyKPIMetrics = async () => {
  try {
    // 1. Establish date boundaries for "Today" (Midnight to Midnight Local Time)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const formattedStart = formatForMSSQL(startOfToday);
    const formattedEnd = formatForMSSQL(endOfToday);

    // 2. Execute parallel DB aggregations using literal date filters to bypass auto-casting
    const [mainTableStats, activeManualCount] = await Promise.all([
      DisbursementMainProcessing.findAll({
        where: literal(`
          [DisbursementMainProcessing].[Record_Insertion_Date] >= '${formattedStart}' 
          AND [DisbursementMainProcessing].[Record_Insertion_Date] <= '${formattedEnd}'
        `),
        attributes: [
          [fn("COUNT", col("Loan_No")), "totalReceived"],
          [
            literal(`
              SUM(CASE 
                WHEN Processing_Status = 'Completed' THEN 1 
                ELSE 0 
              END)
            `),
            "completedCases",
          ],
          [
            literal(`
              SUM(CASE 
                WHEN Processing_Status = 'Failed' THEN 1 
                ELSE 0 
              END)
            `),
            "failedCases",
          ],
        ],
        raw: true,
      }),

      AuditManualPull.count({
        where: {
          isActive: true,
          unassigned_status: {
            [Op.notIn]: ["Completed", "Released"],
          },
          // Using a sequential array approach for literal mapping in count queries
          [Op.and]: [
            literal(`[AuditManualPull].[created_at] >= '${formattedStart}'`),
            literal(`[AuditManualPull].[created_at] <= '${formattedEnd}'`),
          ],
        },
      }),
    ]);

    // 3. Extract and parse results safely
    const stats = mainTableStats[0] || {};
    const totalReceived = parseInt(stats.totalReceived || 0, 10);
    const completedCases = parseInt(stats.completedCases || 0, 10);
    const failedCases = parseInt(stats.failedCases || 0, 10);
    const manualQueueActive = parseInt(activeManualCount || 0, 10);

    // 4. Calculate derived rates safely to prevent division-by-zero errors
    let straightThroughProcessingRate = 0;
    let automationFailureRate = 0;

    if (totalReceived > 0) {
      straightThroughProcessingRate = parseFloat(
        ((completedCases / totalReceived) * 100).toFixed(2)
      );

      automationFailureRate = parseFloat(
        ((failedCases / totalReceived) * 100).toFixed(2)
      );
    }

    return {
      totalReceivedToday: totalReceived,
      straightThroughProcessingRate,
      automationFailureRate,
      activeManualQueue: manualQueueActive,
    };
  } catch (error) {
    console.error("Error in getDailyKPIMetrics service:", error);
    throw new Error("Failed to calculate operational KPIs.");
  }
};

module.exports = {
  getDailyKPIMetrics,
};
