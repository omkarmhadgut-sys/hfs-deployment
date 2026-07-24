const { authenticate } = require("ldap-authentication");

const LDAP_URL = "";
const LDAP_SEARCH_BASE = "";
const LDAP_BIND_DN = "";
const LDAP_BIND_PASSWORD = ""; // Service account password

const authService = {
  authenticate: async (id, password) => {
    try {
      let options = {
        ldapOpts: {
          url: LDAP_URL,
          tlsOptions: {
            rejectUnauthorized: false, // TEMPORARY
          },
        },
        adminDn: LDAP_BIND_DN,
        adminPassword: LDAP_BIND_PASSWORD,
        userPassword: password,
        userSearchBase: LDAP_SEARCH_BASE,
        usernameAttribute: "sAMAccountName",
        username: id,
      };

      const user = await authenticate(options);

      if (user) {
        return true;
      } else {
        // Return error object for failed authentication (no user returned)
        return {
          success: false,
          errorCode: null,
          errorMessage: "Invalid username or password",
        };
      }
    } catch (e) {
      console.log(e);
      // Parse LDAP error codes and return specific error information
      let errorCode = null;
      let errorMessage = "User not found in LDAP";

      if (e.message || e.lde_message) {
        const errorStr = e.message || e.lde_message;

        // Extract error code from LDAP error message
        const codeMatch = errorStr.match(/data\s+([0-9a-fA-F]+)/);
        if (codeMatch) {
          errorCode = codeMatch[1].toLowerCase();
        }

        // Map error codes to user-friendly messages
        switch (errorCode) {
          case "525":
            errorMessage = "User not found";
            break;
          case "52e":
            errorMessage = "Invalid password";
            break;
          case "532":
            errorMessage = "Password has expired";
            break;
          case "533":
            errorMessage = "Account is disabled";
            break;
          case "701":
            errorMessage = "Account has expired";
            break;
          case "773":
            errorMessage = "User must reset password";
            break;
          case "775":
            errorMessage = "Account is locked";
            break;
          default:
            // Check for common LDAP errors in the message
            if (errorStr.toLowerCase().includes("invalid credentials")) {
              errorMessage = "Invalid username or password";
            } else if (errorStr.toLowerCase().includes("account")) {
              errorMessage = "Account issue - please contact administrator";
            } else if (errorStr.toLowerCase().includes("password")) {
              errorMessage = "Password issue - please contact administrator";
            }
            break;
        }
      }

      // Return error object instead of just false
      return {
        success: false,
        errorCode: errorCode,
        errorMessage: errorMessage,
      };
    }
  },
};

module.exports = authService;
