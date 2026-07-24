const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AuditManualPull = sequelize.define(
  "AuditManualPull",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    case_id: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    Loan_No: {
      type: DataTypes.STRING(200),
    },

    Customer_Name: {
      type: DataTypes.TEXT,
    },

    Product: {
      type: DataTypes.STRING(200),
    },

    Sub_Product: {
      type: DataTypes.STRING(200),
    },

    Scheme: {
      type: DataTypes.STRING(200),
    },

    Bot_Scheme_Code: {
      type: DataTypes.STRING(200),
    },

    Processing_Stage: {
      type: DataTypes.STRING(200),
    },

    Processing_Sub_Stage: {
      type: DataTypes.STRING(200),
    },

    Processing_Status: {
      type: DataTypes.STRING(200),
    },

    Bot_Status: {
      type: DataTypes.STRING(200),
    },

    BotId_Execution: {
      type: DataTypes.STRING(200),
    },

    Record_Insertion_Date: {
      type: DataTypes.DATE,
    },

    Record_Completion_Date: {
      type: DataTypes.DATE,
    },

    To_Mail_Id: {
      type: DataTypes.TEXT,
    },

    Cc_Mail_ID: {
      type: DataTypes.TEXT,
    },

    Failure_Reason: {
      type: DataTypes.TEXT,
    },

    Sub_Scheme: {
      type: DataTypes.STRING(200),
    },

    NumberOfRetry: {
      type: DataTypes.STRING(50),
    },

    unassigned_status: {
      type: DataTypes.STRING(200),
    },

    Remark: {
      type: DataTypes.TEXT,
    },

    // Manual_Status: {
    //   type: DataTypes.STRING(50),
    // },

    user_requested_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    ready_for_unassigned_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    unassigned_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    created_by: {
      type: DataTypes.STRING(40),
    },

    updated_by: {
      type: DataTypes.STRING(40),
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "daily_manual_pull",
    freezeTableName: true,

    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

module.exports = AuditManualPull;
