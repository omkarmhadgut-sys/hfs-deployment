const { decryptRequest, encryptResponse } = require("../utils/encryption");

/**
 * Middleware to decrypt incoming encrypted requests
 * This should be applied before body parsing middleware
 */
const decryptRequestMiddleware = (req, res, next) => {
  try {
    // Skip decryption if there's no body or if it's not encrypted
    if (!req.body || typeof req.body !== "object" || !req.body.encryptedData) {
      return next();
    }

    // Check if this is an encrypted request
    const { encryptedData } = req.body;
    console.log({ encryptedData });

    if (typeof encryptedData === "string") {
      // Decrypt the request data
      const decryptedData = decryptRequest(encryptedData);

      // Replace the encrypted body with decrypted data
      req.body = decryptedData;

      // Mark request as originally encrypted for response handling
      req.isEncryptedRequest = true;
    }

    next();
  } catch (error) {
    console.error("Request decryption failed:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid encrypted data format",
      error: "DECRYPTION_FAILED",
    });
  }
};

/**
 * Middleware to encrypt outgoing responses
 * This should be applied after route handlers
 */
const encryptResponseMiddleware = (req, res, next) => {
  // Store the original json method
  const originalJson = res.json;

  // Override the json method to encrypt response if needed
  res.json = function (data) {
    try {
      // Only encrypt if the original request was encrypted
      if (req.isEncryptedRequest) {
        const encryptedData = encryptResponse(data);

        // Send encrypted response
        return originalJson.call(this, {
          encryptedData: encryptedData,
        });
      }

      // Send normal response if request wasn't encrypted
      return originalJson.call(this, data);
    } catch (error) {
      console.error("Response encryption failed:", error.message);

      // Send error response
      return originalJson.call(this, {
        success: false,
        message: "Response encryption failed",
        error: "ENCRYPTION_FAILED",
      });
    }
  };

  next();
};

/**
 * Combined middleware that handles both request decryption and response encryption
 * Use this for endpoints that support encryption
 */
const encryptionMiddleware = [
  encryptResponseMiddleware,
  decryptRequestMiddleware,
];

/**
 * Middleware specifically for login endpoints with encryption support
 */
const loginEncryptionMiddleware = (req, res, next) => {
  try {
    // Store original json method for response encryption
    const originalJson = res.json;

    // Check if request body contains encrypted data
    if (req.body && typeof req.body === "object" && req.body.encryptedData) {
      const { encryptedData } = req.body;

      if (typeof encryptedData === "string") {
        // Decrypt the request data
        const decryptedData = decryptRequest(encryptedData);
        console.log({ decryptedData });
        req.body = decryptedData;
        req.isEncryptedRequest = true;
      }
    }

    // Override response json method to encrypt response if needed
    res.json = function (data) {
      try {
        console.log({ data });
        if (req.isEncryptedRequest) {
          const encryptedData = encryptResponse(data);
          return originalJson.call(this, {
            encryptedData: encryptedData,
          });
        }
        return originalJson.call(this, data);
      } catch (error) {
        console.error("Login response encryption failed:", error.message);
        return originalJson.call(this, {
          success: false,
          message: "Response encryption failed",
          error: "ENCRYPTION_FAILED",
        });
      }
    };

    next();
  } catch (error) {
    console.error("Login request decryption failed:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid encrypted data format",
      error: "DECRYPTION_FAILED",
    });
  }
};

/**
 * Error handler for encryption-related errors
 */
const encryptionErrorHandler = (error, req, res, next) => {
  if (error.message && error.message.includes("Encryption failed")) {
    return res.status(500).json({
      success: false,
      message: "Encryption service error",
      error: "ENCRYPTION_SERVICE_ERROR",
    });
  }

  if (error.message && error.message.includes("Decryption failed")) {
    return res.status(400).json({
      success: false,
      message: "Invalid encrypted data",
      error: "INVALID_ENCRYPTED_DATA",
    });
  }

  // Pass to next error handler if not encryption related
  next(error);
};

module.exports = {
  decryptRequestMiddleware,
  encryptResponseMiddleware,
  encryptionMiddleware,
  loginEncryptionMiddleware,
  encryptionErrorHandler,
};
