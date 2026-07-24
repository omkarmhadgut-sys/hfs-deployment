const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minutes
  max: 500,
  message: {
    success: false,
    message: "Too many requests, please try again after 1 minute",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minutes
  max: 500,
  message: {
    success: false,
    message: "Too many login attempts, please try again after 1 minute",
  },
});

module.exports = { apiLimiter, authLimiter };
