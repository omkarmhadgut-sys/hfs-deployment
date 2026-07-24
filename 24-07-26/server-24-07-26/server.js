require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const fs = require("fs");

const { connectDB } = require("./config/database");
const corsOptions = require("./config/cors");
const { apiLimiter, authLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");
const logger = require("./utils/logger");
const cookieParser = require("cookie-parser");
const { authenticateAllAPI } = require("./middleware/auth");
const blockSpecialChars = require("./middleware/blockSpecialChars");
const { doubleCsrfProtection } = require("./middleware/csrf");
const routes = require("./routes");

// * Enable this if you want to log all API requests and responses for auditing purposes
// const apiAuditLogger = require("./middleware/apiAuditLogger");

// * Enable this if you want to add websocket support for real-time notifications
// const setupWebSocket = require("./websocket");

const http = require("http");

const app = express();
const PORT = process.env.PORT || 5001;

// Helmet security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    hidePoweredBy: true, // X-Powered-By: removed
    frameguard: { action: "deny" }, // X-Frame-Options: DENY
  })
);

// CORS
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

// HTTP request logging
app.use(morgan("dev"));

// Rate limiting
app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter); // Apply stricter limit

const logsDir = path.join(__dirname, "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Authentication middleware for all API routes
app.use(authenticateAllAPI);

// * API audit logger (logs all requests and responses)
// app.use(apiAuditLogger);

// CSRF protection
// app.use(doubleCsrfProtection);

// Block special characters in query parameters and body
app.use("/api", blockSpecialChars);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Boilerplate API is running",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// Static uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routes
app.use("/api", routes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use(errorHandler);

const startServer = async () => {
  await connectDB();

  // * Create HTTP server
  const server = http.createServer(app);

  // * Setup WebSocket
  // setupWebSocket(server);

  // * Start server
  const serverPublicUrl =
    process.env.SERVER_PUBLIC_URL || `http://localhost:${PORT}`;
  server.listen(PORT, () => {
    logger.info(`[Server] Boilerplate API running on port ${PORT}`);
    logger.info(`[Server] Environment: ${process.env.NODE_ENV}`);
    logger.info(`[Server] Health check: ${serverPublicUrl}/api/health`);
  });
};

startServer();
