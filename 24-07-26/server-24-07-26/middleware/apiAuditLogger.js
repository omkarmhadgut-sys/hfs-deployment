const jwt = require("jsonwebtoken");
const AuditApiLog = require("../models/AuditApiLog");

const apiAuditLogger = async (req, res, next) => {
  const methodsToTrack = ["POST", "PUT", "PATCH", "DELETE"];

  if (!methodsToTrack.includes(req.method)) {
    return next();
  }

  const startTime = Date.now();

  let userId = req.user?.user_id || null;

  try {
    const token =
      req.cookies?.auth_token || req.headers.authorization?.split(" ")[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      userId = decoded.user_id;
    }
  } catch (error) {}

  const originalJson = res.json;

  res.json = function (body) {
    const executionTime = Date.now() - startTime;

    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"] ||
      req.socket.remoteAddress ||
      req.ip ||
      "Unknown";

    setImmediate(async () => {
      try {
        await AuditApiLog.create({
          user_id: userId,

          method: req.method,
          endpoint: req.originalUrl,

          request_body: JSON.stringify(req.body),

          response_body: JSON.stringify(body),

          status_code: res.statusCode,

          ip_address: ip,

          user_agent: req.headers["user-agent"],

          execution_time_ms: executionTime,
        });
      } catch (err) {
        console.error("Audit Log Error:", err);
      }
    });

    return originalJson.call(this, body);
  };

  next();
};

module.exports = apiAuditLogger;
