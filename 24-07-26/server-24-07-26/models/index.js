const { sequelize } = require("../config/database");

// Import all models

// User model import
const User = require("./User");
const DisbursementMainProcessing = require("./DisbursementMainProcessing.model");
const AuditManualPull = require("./AuditManualPull.model");
const DisbursementMainProcessingArchive = require("./DisbursementMainProcessingArchive.model");

// DisbursementMainProcessing
// DisbursementMainProcessing.hasMany(AuditManualPull, {
//   foreignKey: "Loan_No",
//   sourceKey: "Loan_No",
//   as: "manualPulls",
// });
DisbursementMainProcessing.hasOne(AuditManualPull, {
  foreignKey: "Loan_No",
  sourceKey: "Loan_No",
  as: "manualPull",
});

DisbursementMainProcessingArchive.hasOne(AuditManualPull, {
  foreignKey: "Loan_No",
  sourceKey: "Loan_No",
  as: "manualPull",
});

// AuditManualPull
AuditManualPull.belongsTo(DisbursementMainProcessing, {
  foreignKey: "Loan_No",
  targetKey: "Loan_No",
});

// AuditManualPull
AuditManualPull.belongsTo(DisbursementMainProcessingArchive, {
  foreignKey: "Loan_No",
  targetKey: "Loan_No",
});

module.exports = {
  User,
  DisbursementMainProcessing,
  AuditManualPull,
  DisbursementMainProcessingArchive,
};
