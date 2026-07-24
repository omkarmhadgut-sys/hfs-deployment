const fs = require("fs");
const path = require("path");
const multer = require("multer");

const UPLOAD_ROOT = path.join(__dirname, "..", "uploads");

const sanitizeFolder = (folder = "common") => {
  return folder
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean)
    .map((part) => part.replace(/[^a-zA-Z0-9-_]/g, ""))
    .filter(Boolean)
    .join("/");
};

const resolveUploadFolder = (folder) => {
  const safeFolder = sanitizeFolder(folder);
  const fullPath = path.join(UPLOAD_ROOT, safeFolder);

  if (!fullPath.startsWith(UPLOAD_ROOT)) {
    throw new Error("Invalid folder path");
  }

  fs.mkdirSync(fullPath, { recursive: true });

  return {
    safeFolder,
    fullPath,
  };
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const folder =
        req.body.folder || req.query.folder || req.params.folder || "common";
      const { fullPath, safeFolder } = resolveUploadFolder(folder);

      req.uploadFolder = safeFolder;
      cb(null, fullPath);
    } catch (err) {
      cb(err);
    }
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, "_");

    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${baseName}${ext}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExt = [
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".jpg",
    ".jpeg",
    ".png",
    ".msg",
    ".eml",
    ".txt",
    ".csv",
  ];

  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExt.includes(ext)) {
    return cb(new Error(`File type ${ext} is not allowed`));
  }

  const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

    "image/jpeg",
    "image/png",

    "text/plain",
    "text/csv",

    "application/vnd.ms-outlook",
    "message/rfc822",
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error("Invalid file type"));
  }

  cb(null, true);
};

const uploadToFolder = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  },
});

module.exports = {
  uploadToFolder,
  resolveUploadFolder,
  UPLOAD_ROOT,
};
