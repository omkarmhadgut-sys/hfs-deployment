import CryptoJS from "crypto-js";

const IV_LENGTH = 16; // 16 bytes IV for CBC
const HMAC_LENGTH = 32; // 32 bytes for SHA-256 HMAC

class EncryptionUtils {
  constructor() {
    // Use same secret key as backend (from environment or config)
    this.secretKey =
      "your-very-secure-aes-encryption-key-Disbursal-2026-32chars-minimum";

    if (!this.secretKey) {
      throw new Error("AES_SECRET_KEY environment variable is required");
    }

    // Create consistent keys for encryption and HMAC (exactly same as backend)
    this.encryptionKey = CryptoJS.SHA256(this.secretKey + "_encrypt");
    this.hmacKey = CryptoJS.SHA256(this.secretKey + "_hmac");
  }

  /**
   * Encrypts a JSON object to encrypted string
   * @param {Object} data - The data to encrypt
   * @returns {string} - Base64 encoded encrypted data with IV and HMAC
   */
  encrypt(data) {
    try {
      const jsonString = JSON.stringify(data);

      // Generate random IV (16 bytes)
      const iv = CryptoJS.lib.WordArray.random(IV_LENGTH);

      // Encrypt using AES-256-CBC
      const encrypted = CryptoJS.AES.encrypt(jsonString, this.encryptionKey, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      // Convert to Uint8Array for HMAC (to match Node.js Buffer behavior)
      const ivBytes = this.wordArrayToUint8Array(iv);
      const ciphertextBytes = this.wordArrayToUint8Array(encrypted.ciphertext);

      // Create concatenated data for HMAC
      const hmacData = new Uint8Array(ivBytes.length + ciphertextBytes.length);
      hmacData.set(ivBytes, 0);
      hmacData.set(ciphertextBytes, ivBytes.length);

      // Convert back to WordArray for HMAC calculation
      const hmacDataWordArray = this.uint8ArrayToWordArray(hmacData);
      const hmac = CryptoJS.HmacSHA256(hmacDataWordArray, this.hmacKey);

      // Combine IV + ciphertext + HMAC
      const combined = iv.concat(encrypted.ciphertext).concat(hmac);

      return CryptoJS.enc.Base64.stringify(combined);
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
      // Decode from base64
      const combined = CryptoJS.enc.Base64.parse(encryptedData);

      // Extract IV, ciphertext, and HMAC
      const ivLength = IV_LENGTH / 4; // Convert bytes to words (4 bytes per word)
      const hmacLength = HMAC_LENGTH / 4; // Convert bytes to words

      const iv = CryptoJS.lib.WordArray.create(
        combined.words.slice(0, ivLength),
      );
      const hmac = CryptoJS.lib.WordArray.create(
        combined.words.slice(-hmacLength),
      );
      const ciphertext = CryptoJS.lib.WordArray.create(
        combined.words.slice(ivLength, -hmacLength),
        combined.sigBytes - IV_LENGTH - HMAC_LENGTH,
      );

      // Verify HMAC for authentication (using same method as encryption)
      const ivBytes = this.wordArrayToUint8Array(iv);
      const ciphertextBytes = this.wordArrayToUint8Array(ciphertext);

      const hmacData = new Uint8Array(ivBytes.length + ciphertextBytes.length);
      hmacData.set(ivBytes, 0);
      hmacData.set(ciphertextBytes, ivBytes.length);

      const hmacDataWordArray = this.uint8ArrayToWordArray(hmacData);
      const computedHmac = CryptoJS.HmacSHA256(hmacDataWordArray, this.hmacKey);

      if (hmac.toString() !== computedHmac.toString()) {
        throw new Error("Invalid HMAC - data may be corrupted or tampered");
      }

      // Create encrypted object for decryption
      const encryptedObject = CryptoJS.lib.CipherParams.create({
        ciphertext: ciphertext,
      });

      // Decrypt using AES-256-CBC
      const decrypted = CryptoJS.AES.decrypt(
        encryptedObject,
        this.encryptionKey,
        {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7,
        },
      );

      const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);

      if (!decryptedString) {
        throw new Error(
          "Failed to decrypt data - invalid key or corrupted data",
        );
      }

      return JSON.parse(decryptedString);
    } catch (error) {
      throw new Error(`Decryption failed: ${error.message}`);
    }
  }

  /**
   * Convert CryptoJS WordArray to Uint8Array
   */
  wordArrayToUint8Array(wordArray) {
    const len = wordArray.words.length;
    const u8_array = new Uint8Array(len << 2);
    let offset = 0;
    for (let i = 0; i < len; i++) {
      const word = wordArray.words[i];
      u8_array[offset++] = (word >> 24) & 0xff;
      u8_array[offset++] = (word >> 16) & 0xff;
      u8_array[offset++] = (word >> 8) & 0xff;
      u8_array[offset++] = word & 0xff;
    }
    return u8_array.slice(0, wordArray.sigBytes);
  }

  /**
   * Convert Uint8Array to CryptoJS WordArray
   */
  uint8ArrayToWordArray(u8Array) {
    const words = [];
    for (let i = 0; i < u8Array.length; i += 4) {
      words.push(
        (u8Array[i] << 24) |
          (u8Array[i + 1] << 16) |
          (u8Array[i + 2] << 8) |
          u8Array[i + 3],
      );
    }
    return CryptoJS.lib.WordArray.create(words, u8Array.length);
  }

  /**
   * Encrypts request data for sending to backend
   * @param {Object} requestData - The request data to encrypt
   * @returns {string} - Encrypted request data
   */
  encryptRequest(requestData) {
    return this.encrypt(requestData);
  }

  /**
   * Decrypts response data from backend
   * @param {string} encryptedResponse - The encrypted response from backend
   * @returns {Object} - Decrypted response data
   */
  decryptResponse(encryptedResponse) {
    return this.decrypt(encryptedResponse);
  }
}

// Create a singleton instance
let encryptionInstance = null;

const getEncryptionInstance = () => {
  if (!encryptionInstance) {
    encryptionInstance = new EncryptionUtils();
  }
  return encryptionInstance;
};

// Export functions for easy use
export const encrypt = (data) => getEncryptionInstance().encrypt(data);
export const decrypt = (encryptedData) =>
  getEncryptionInstance().decrypt(encryptedData);
export const encryptRequest = (requestData) =>
  getEncryptionInstance().encryptRequest(requestData);
export const decryptResponse = (encryptedResponse) =>
  getEncryptionInstance().decryptResponse(encryptedResponse);

// const result = decrypt(
//   "7lfm+WhfjWfdq1wH0/Lzd8240OdKwi8PTaCyvRpwupXjwWJKRgXAOZhw7kaRGCecB6Uw/26c0kJmJoYhZ25mh90648bYZfkXb6Xg8EpcNGPV6A6ZyrnaokZNbwTeOjoKS/3BHYPg+QCV6Se1MHbbPXIO9DcWnaLfIUZmL+ObZY63B/WNhz3G6SoJwsTlpkDRzKOIFUrT3hpPko7TNFTWehRBPb1tR8+L1R4oEdc/zoujXoXE1qmdv9P1V7aqcqSkwwCJ/SNNmch11KvWOphx96oerM+JTXHzYGejSi5UdEHdRjZwcFTu9kqufh2+/ocMcH+NzTsdr20YFTCkPqijGjSbi7Bz+b6kHCWunGGjpHADytGyB0kEpZHO/alt+fyGeKH4ELS0e2ametzxhgRlrzV80oscBeOlxShXcWLPpZBNMZH6BawTW/9qcGvqNaAAHS7k3qh+zdIoCiMIAyZe4yCa/5+G0I+J9coRbzwYUMuIWJYpp835bC1BdfbdY6Z7ZgEQuNRnM/4DQraDU1dzYaTmktuci3RnY3qOEbcnIO2/rjngPXEsq0yCA8Akc6U2s6Bz7vchUuuWz9YFWS3VfsywSj7WUB3nPtxCNl4u2KuYDShjzFHUmamPMwzhIWkJ0B4dsaNYr40r983k1TN91sOAE77sX4JIN3LvoOlh5AVx5Cr5V/SWgE3SbtPSKeVsZTT5SbN1S3Kr6v+W64z2LUkzU140n4yT4HIM2Cuo6gE+OZuuSwURsUcM25Kjw0hfTZ5MiwKCz9UoAkh5k0h2jhg27MvyRB6YNvw3/r0oCaU=",
// );
const result = decryptResponse(
  "orPu0qbZXpKE0pgD0msRt4FetMUPHaXjEZZfxQAl7DjdVB8cugn5lM8AEk2GytIHHfZK7GGvn7RO9r0t8GXnW694teVILdd0daOas4Rf3odVPm0FDNwjl06UjpfclUI03oCnG1b00G5OjHvKL+nq5y8MVqD1zDGEcXFvtB6BpJQ=",
);

console.log({ result });
console.log({ user: result?.data?.user });
