const crypto = require("crypto");

const ALGORITHM = "aes-256-cbc";
const IV_LENGTH = 16; // For AES-CBC, 16 bytes IV
const HMAC_ALGORITHM = "sha256";
const HMAC_LENGTH = 32; // SHA-256 produces 32 bytes

class EncryptionUtils {
  constructor() {
    this.secretKey =
      process.env.AES_SECRET_KEY ||
      "your-very-secure-aes-encryption-key-IRConnect-2026-32chars-minimum";
    if (!this.secretKey) {
      throw new Error("AES_SECRET_KEY environment variable is required");
    }

    // Create consistent keys for encryption and HMAC
    this.encryptionKey = crypto
      .createHash("sha256")
      .update(this.secretKey + "_encrypt")
      .digest();
    this.hmacKey = crypto
      .createHash("sha256")
      .update(this.secretKey + "_hmac")
      .digest();
  }

  /**
   * Encrypts a JSON object to encrypted string
   * @param {Object} data - The data to encrypt
   * @returns {string} - Base64 encoded encrypted data with IV and HMAC
   */
  encrypt(data) {
    try {
      const jsonString = JSON.stringify(data);
      const iv = crypto.randomBytes(IV_LENGTH);

      // Encrypt using AES-256-CBC
      const cipher = crypto.createCipheriv(ALGORITHM, this.encryptionKey, iv);
      let encrypted = cipher.update(jsonString, "utf8");
      encrypted = Buffer.concat([encrypted, cipher.final()]);

      // Create HMAC for authentication
      const hmac = crypto.createHmac(HMAC_ALGORITHM, this.hmacKey);
      hmac.update(iv);
      hmac.update(encrypted);
      const hmacDigest = hmac.digest();

      // Combine IV + encrypted data + HMAC and encode as base64
      const combined = Buffer.concat([iv, encrypted, hmacDigest]);

      return combined.toString("base64");
    } catch (error) {
      throw new Error(`Encryption failed: ${error.message}`);
    }
  }

  /**
   * Decrypts an encrypted string back to JSON object
   * @param {string} encryptedData - Base64 encoded encrypted data
   * @returns {Object} - The decrypted JSON object
   */
  decrypt(encryptedData) {
    try {
      const combined = Buffer.from(encryptedData, "base64");
      console.log({ combined });

      // Extract IV, encrypted data, and HMAC
      const iv = combined.slice(0, IV_LENGTH);
      const hmacDigest = combined.slice(-HMAC_LENGTH);
      const encrypted = combined.slice(IV_LENGTH, -HMAC_LENGTH);

      // Verify HMAC for authentication
      const hmac = crypto.createHmac(HMAC_ALGORITHM, this.hmacKey);
      hmac.update(iv);
      hmac.update(encrypted);
      const computedHmac = hmac.digest();

      if (!crypto.timingSafeEqual(hmacDigest, computedHmac)) {
        throw new Error("Invalid HMAC - data may be corrupted or tampered");
      }

      // Decrypt using AES-256-CBC
      const decipher = crypto.createDecipheriv(
        ALGORITHM,
        this.encryptionKey,
        iv
      );
      let decrypted = decipher.update(encrypted, null, "utf8");
      decrypted += decipher.final("utf8");

      return JSON.parse(decrypted);
    } catch (error) {
      throw new Error(`Decryption failed: ${error.message}`);
    }
  }

  /**
   * Encrypts a response object
   * @param {Object} responseData - The response data to encrypt
   * @returns {string} - Encrypted response
   */
  encryptResponse(responseData) {
    return this.encrypt(responseData);
  }

  /**
   * Decrypts a request body
   * @param {string} encryptedRequest - The encrypted request body
   * @returns {Object} - Decrypted request data
   */
  decryptRequest(encryptedRequest) {
    return this.decrypt(encryptedRequest);
  }
}

// Create a singleton instance
const encryptionUtils = new EncryptionUtils();

module.exports = {
  encrypt: (data) => encryptionUtils.encrypt(data),
  decrypt: (encryptedData) => encryptionUtils.decrypt(encryptedData),
  encryptResponse: (responseData) =>
    encryptionUtils.encryptResponse(responseData),
  decryptRequest: (encryptedRequest) =>
    encryptionUtils.decryptRequest(encryptedRequest),
};
