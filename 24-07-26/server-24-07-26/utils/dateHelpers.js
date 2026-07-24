/**
 * Calculate Financial Year from a date.
 * Indian FY: Apr-Mar. e.g., Oct 2025 -> "2025-26", Feb 2026 -> "2025-26"
 */
const getFinancialYear = (date) => {
  const d = new Date(date);
  const month = d.getMonth(); // 0-indexed
  const year = d.getFullYear();

  if (month >= 3) {
    // Apr(3) to Dec(11) -> current year - next year
    return `${year}-${String(year + 1).slice(2)}`;
  }
  // Jan(0) to Mar(2) -> previous year - current year
  return `${year - 1}-${String(year).slice(2)}`;
};

/**
 * Calculate Quarter from a date.
 * Q1: Apr-Jun, Q2: Jul-Sep, Q3: Oct-Dec, Q4: Jan-Mar
 */
const getQuarter = (date) => {
  const month = new Date(date).getMonth();
  if (month >= 3 && month <= 5) return "Q1";
  if (month >= 6 && month <= 8) return "Q2";
  if (month >= 9 && month <= 11) return "Q3";
  return "Q4";
};

/**
 * Calculate days until a target date from today.
 * Returns negative if overdue.
 */
const getDaysUntil = (targetDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
};

module.exports = { getFinancialYear, getQuarter, getDaysUntil };
