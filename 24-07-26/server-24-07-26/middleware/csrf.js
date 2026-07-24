const { doubleCsrf } = require("csrf-csrf");

const { generateCsrfToken, doubleCsrfProtection, invalidCsrfTokenError } =
  doubleCsrf({
    getSecret: () => process.env.CSRF_SECRET,

    getSessionIdentifier: (req) => {
      return req?.user?.user_id || req?.ip || "User";
    },

    cookieName: "x-csrf-token",
    cookieOptions: {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    },
  });

module.exports = {
  generateCsrfToken,
  doubleCsrfProtection,
  invalidCsrfTokenError,
};
