// models/AuditApiLog.js

const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AuditApiLog = sequelize.define(
  "AuditApiLog",
  {
    log_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },

    user_id: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },

    method: DataTypes.STRING(20),

    endpoint: DataTypes.STRING(500),

    request_body: DataTypes.TEXT,

    response_body: DataTypes.TEXT,

    status_code: DataTypes.INTEGER,

    ip_address: DataTypes.STRING(100),

    user_agent: DataTypes.STRING(500),

    execution_time_ms: DataTypes.INTEGER,

    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "audit_api_logs",
    timestamps: false,
  }
);

module.exports = AuditApiLog;
