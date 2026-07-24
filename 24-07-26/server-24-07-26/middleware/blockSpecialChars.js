// Backend/middleware/blockSpecialChars.js

const hasBlockedChars = (value) => {
  if (typeof value === "string") return /[<>]/.test(value);
  if (Array.isArray(value)) return value.some(hasBlockedChars);
  if (value && typeof value === "object")
    return Object.values(value).some(hasBlockedChars);
  return false;
};

const blockSpecialChars = (req, res, next) => {
  // Only check POST requests to avoid blocking valid GET query parameters
  if (req.method !== "POST") {
    next();
    return;
  }

  const requestData = {
    body: req.body,
    query: req.query,
    params: req.params,
    files: req.files?.map((file) => ({
      originalname: file.originalname,
      fieldname: file.fieldname,
      mimetype: file.mimetype,
    })),
    file: req.file && {
      originalname: req.file.originalname,
      fieldname: req.file.fieldname,
      mimetype: req.file.mimetype,
    },
  };

  if (hasBlockedChars(requestData)) {
    return res.status(400).json({
      success: false,
      message: "Invalid input: < and > characters are not allowed",
    });
  }

  next();
};

module.exports = blockSpecialChars;
