const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { unauthorized, forbidden } = require("../utils/apiResponse");

/**
 * Authenticate JWT token from Authorization header or cookie.
 * Attaches decoded user to req.user AND validates session_id.
 */
const authenticate = async (req, res, next) => {
  const token =
    req.cookies.auth_token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    if (process.env.NODE_ENV === "development") {
      req.user = {
        user_id: "PROCUREMENT_DEV",
        full_name: "Dev Procurement",
        email: "procurement@indusind.com",
        role: "PROCUREMENT",
      };
      return next();
    }
    return unauthorized(res, "No token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ── Optimized Session Validation (Principal Engineer Fix) ──
    // Fetch only the session_id to keep the database query extremely lightweight.
    const user = await User.findByPk(decoded.user_id, {
      attributes: ["session_id", "is_active"],
    });

    if (!user || !user.is_active) {
      return unauthorized(res, "Account inactive or not found.");
    }

    if (user.session_id !== decoded.sessionId) {
      return unauthorized(
        res,
        "Session invalid or expired. Please log in again."
      );
    }

    req.user = decoded;
    next();
  } catch (err) {
    return unauthorized(res, "Invalid or expired token");
  }
};

const authenticateAllAPI = async (req, res, next) => {
  const token =
    req.cookies.auth_token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("\n" + "\n" + "\n" + "=".repeat(80));
    console.log("🔥 decoded");
    console.log({ decoded });
    console.log("=".repeat(80) + "\n" + "\n" + "\n");

    req.user = decoded;

    next();
  } catch (err) {
    req.user = null;
    next();
  }
};

/**
 * Role-based authorization.
 * Usage: authorize('PROCUREMENT')
 */
const authorize = (...roles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return unauthorized(res);
    }

    const user = await User.findByPk(req.user.user_id);
    const role = user?.role || req.user.role;
    if (!role || !roles.includes(role)) {
      return forbidden(res, `Role '${role}' is not authorized for this action`);
    }
    next();
  };
};

module.exports = { authenticate, authorize, authenticateAllAPI };
