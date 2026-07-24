const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { success, notFound, unauthorized } = require("../utils/apiResponse");
const captchaService = require("../services/captcha.service");
const authService = require("../services/auth.service");

const { User } = require("../models");
const bcrypt = require("bcrypt");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";

if (!JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET is not defined in .env file.");
  process.exit(1);
}

// POST /api/auth/login
const login = async (req, res) => {
  console.log({ body: req.body });
  const { user_id, password, module, captchaId, captchaInput } = req.body;

  if (!user_id || !password) {
    return res.status(400).json({
      success: false,
      message: "User ID and password are required",
    });
  }

  // CAPTCHA validation
  if (!captchaId || !captchaInput) {
    return res.status(400).json({
      success: false,
      message: "CAPTCHA is required",
    });
  }

  const captchaValidation = captchaService.validateCaptcha(
    captchaId,
    captchaInput
  );
  if (!captchaValidation.valid) {
    return res.status(400).json({
      success: false,
      message: "Incorrect CAPTCHA. Please try again.",
    });
  }

  // * Step 1: LDAP Authentication
  // let ldapAuthResult;
  // try {
  //   ldapAuthResult = await authService.authenticate(user_id, password);
  // } catch (ldapError) {
  //   console.error("LDAP Authentication exception:", ldapError);
  //   return res.status(401).json({
  //     success: false,
  //     message: "Authentication service error",
  //   });
  // }

  // if (ldapAuthResult !== true) {
  //   // LDAP authentication failed
  //   if (
  //     typeof ldapAuthResult === "object" &&
  //     ldapAuthResult.success === false
  //   ) {
  //     // Return specific LDAP error message
  //     const errorResponse = {
  //       success: false,
  //       message: ldapAuthResult.errorMessage,
  //       errorCode: ldapAuthResult.errorCode,
  //     };
  //     return res.status(401).json(errorResponse);
  //   } else {
  //     // Generic authentication failure
  //     return res.status(401).json({
  //       success: false,
  //       message: "Invalid credentials",
  //     });
  //   }
  // }

  // * Step 2: Local Database Authorization
  const user = await User.findByPk(user_id);
  if (!user || !user.is_active) {
    return unauthorized(res, "Invalid credentials or inactive account");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  // * Generate new session ID
  const sessionId = crypto.randomUUID();

  // * Store session ID in DB
  await user.update({ session_id: sessionId });

  const loginTime = new Date();

  const token = jwt.sign(
    {
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      sessionId: sessionId,
      loginTime: loginTime.toISOString(),
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );

  // Set HTTP-only secure cookie
  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: true, // Use secure in production (HTTPS)
    sameSite: "None",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    path: "/",
  });

  return success(
    res,
    {
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    },
    "Login successful"
  );
};

const logout = async (req, res) => {
  try {
    const token =
      req.cookies.auth_token || req.headers.authorization?.split(" ")[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded.user_id) {
          // * ── Invalidate Session in DB ──
          await User.update(
            { session_id: null },
            { where: { user_id: decoded.user_id } }
          );
        }
      } catch (tokenError) {
        // Ignore token errors on logout
      }
    }

    // Clear the HTTP-only cookie
    res.clearCookie("auth_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const verifyToken = async (req, res) => {
  try {
    const token =
      req.cookies.auth_token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      console.log("[Auth] Verify: No token provided");
      return res
        .status(401)
        .json({ success: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("[Auth] Verify: Token decoded successfully", {
      user_id: decoded.user_id,
    });

    // * Fetch user with fresh roles and departments from database
    const user = await User.findOne({
      where: { user_id: decoded.user_id, is_active: true },
    });

    if (!user) {
      console.log("[Auth] Verify: User not found or inactive", {
        user_id: decoded.user_id,
      });
      return res
        .status(401)
        .json({ success: false, message: "User not found or inactive" });
    }

    res.status(200).json({
      success: true,
      data: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("[Auth] Verify: Error during token verification:", error);
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  const user = await User.findByPk(req.user.user_id, {
    attributes: ["user_id", "full_name", "email", "role", "is_active"],
  });

  if (!user) return notFound(res, "User not found");

  return success(res, {
    user_id: user.user_id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
  });
};

// POST /api/auth/refresh
const refreshToken = async (req, res) => {
  try {
    const token =
      req.cookies.auth_token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    // Verify user is still active
    const user = await User.findOne({
      where: { user_id: decoded.user_id, is_active: true },
    });

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found or inactive" });
    }

    // Generate new token with extended expiry
    const newToken = jwt.sign(
      {
        user_id: decoded.user_id,
        sessionId: decoded.sessionId,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Set the new token as HTTP-only cookie
    res.cookie("auth_token", newToken, {
      httpOnly: true,
      secure: false, // Set to false for IIS deployment without SSL
      sameSite: "lax", // Changed from 'strict' to 'lax' for better IIS compatibility
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      path: "/",
    });

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        user_id: decoded.user_id,
      },
    });
  } catch (error) {
    console.error("Token refresh error:", error);
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

const generateCaptcha = async (req, res) => {
  try {
    const captchaData = captchaService.generateCaptcha();

    res.status(200).json({
      success: true,
      data: {
        captchaId: captchaData.captchaId,
        image: captchaData.image,
      },
    });
  } catch (error) {
    console.error("CAPTCHA generation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate CAPTCHA",
    });
  }
};

module.exports = {
  login,
  logout,
  verifyToken,
  refreshToken,
  getMe,
  refreshToken,
  generateCaptcha,
};
