const { decrypt } = require("../utils/encryption");

const decryptLoginPayload = (req, res, next) => {
  try {
    if (req.body.encryptedData) {
      const decrypted = decrypt(req.body.encryptedData);
      req.body = { ...req.body, ...decrypted };
      delete req.body.encryptedData;
    }
    next();
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid encrypted payload" });
  }
};

module.exports = { decryptLoginPayload };
