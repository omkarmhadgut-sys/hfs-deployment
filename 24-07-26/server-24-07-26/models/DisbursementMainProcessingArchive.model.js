const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const DisbursementMainProcessingArchive = sequelize.define(
  "DisbursementMainProcessingArchive",
  {
    Loan_No: {
      type: DataTypes.STRING(200),
      primaryKey: true,
      //   allowNull: true,
    },
    Customer_Name: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Product: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Sub_Product: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Scheme: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Bot_Scheme_Code: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Processing_Stage: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Processing_Sub_Stage: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Processing_Status: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Bot_Status: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    BotId_Execution: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    Record_Insertion_Date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Record_Completion_Date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    To_Mail_Id: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Cc_Mail_ID: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Failure_Reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    Sub_Scheme: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    NumberOfRetry: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    TAT: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
  },
  {
    tableName: "Disbursement_Main_Processing_Archive",
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = DisbursementMainProcessingArchive;

/**
 * ["Loan_No", "Loan No"],
      ["Customer_Name", "Customer Name"],
      "Product",
      ["Sub_Product", "Sub Product"],
      "Scheme",
      ["Bot_Scheme_Code", "Bot Scheme Code"],
      ["Processing_Stage", "Processing Stage"],
      ["Processing_Sub_Stage", "Processing Sub Stage"],
      ["Processing_Status", "Processing Status"],
      ["Bot_Status", "Bot Status"],
      ["BotId_Execution", "BotId Execution"],
      ["Record_Insertion_Date", "Record_Insertion_Date"],
      ["Record_Completion_Date", "Record_Completion_Date"],
      ["To_Mail_Id", "To_Mail_Id"],
      ["Cc_Mail_ID", "Cc_Mail_ID"],
      ["Failure_Reason", "Failure_Reason"],
      ["Sub_Scheme", "Sub_Scheme"],
      ["NumberOfRetry", "NumberOfRetry"],
 */
