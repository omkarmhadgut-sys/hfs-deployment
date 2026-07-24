const express = require("express");
const router = express.Router();
const asyncHandler = require("../middleware/asyncHandler");
const { authenticate } = require("../middleware/auth");
const authController = require("../controllers/auth.controller");
const {
  loginEncryptionMiddleware,
} = require("../middleware/encryptionMiddleware");
const { generateCsrfToken } = require("../middleware/csrf");

// POST /api/auth/login
router.post(
  "/login",
  loginEncryptionMiddleware,
  asyncHandler(authController.login)
);
// Logout route
router.post("/logout", asyncHandler(authController.logout));

// Verify token route
router.get("/verify", asyncHandler(authController.verifyToken));

// router.post('/refresh', authController.refreshToken);
router.get("/captcha/generate", asyncHandler(authController.generateCaptcha));

// GET /api/auth/me (protected)
router.get("/me", authenticate, asyncHandler(authController.getMe));

// POST /api/auth/refresh (protected)
router.post(
  "/refresh",
  authenticate,
  asyncHandler(authController.refreshToken)
);

router.get("/csrf-token", (req, res) => {
  const token = generateCsrfToken(req, res);
  res.json({
    csrfToken: token,
  });
});

module.exports = router;
