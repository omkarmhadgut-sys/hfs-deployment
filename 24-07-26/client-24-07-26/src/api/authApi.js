import api from "./index";
import { encryptRequest, decryptResponse } from "../utils/encryption";

class AuthAPI {
  static async login(credentials) {
    try {
      // Encrypt the credentials before sending
      const encryptedCredentials = {
        encryptedData: encryptRequest(credentials),
      };
      // debugger;
      const response = await api.post("/auth/login", encryptedCredentials);
      console.log({ response });
      let responseData;

      // Check if response is encrypted
      if (response?.data?.encryptedData) {
        // Decrypt the response
        // debugger;
        responseData = decryptResponse(response.data.encryptedData);

        console.log({ "responseData in if": responseData });

        if (responseData?.success) {
          const { user } = responseData.data;
          // No need to handle token manually - it's set as HTTP-only cookie by server
          return { success: true, data: { user } };
        } else {
          // throw new Error(response?.message || "Invalid credentials");
        }
      }
      // else {
      //   // Fallback to unencrypted response (for backward compatibility)
      //   responseData = response.data;
      // }

      if (responseData?.success) {
        const { user } = responseData.data;
        // No need to handle token manually - it's set as HTTP-only cookie by server
        return { success: true, data: { user } };
      } else {
        // throw new Error(response?.message || "Invalid credentials");
      }
      return { success: false, error: responseData?.message };
    } catch (error) {
      console.log({ errorInCatch: error });
      throw new Error(error?.message);
      // Handle encryption/decryption errors
      if (
        error.message &&
        (error.message.includes("Encryption failed") ||
          error.message.includes("Decryption failed"))
      ) {
        return {
          success: false,
          error: "Security error: Failed to process secure communication",
        };
      }

      // Handle server response errors
      // Check if error has been transformed by axios interceptor
      if (error.details) {
        // Try to decrypt error response if encrypted
        let errorData;
        try {
          if (error.details.encryptedData) {
            errorData = decryptResponse(error.details.encryptedData);
          } else {
            errorData = error.details;
          }

          if (errorData && errorData.message) {
            return {
              success: false,
              error: errorData.message,
            };
          }
        } catch (decryptError) {
          console.error("Error response decryption failed:", decryptError);
          // If decryption fails, use original error data
          if (error.details.message) {
            return {
              success: false,
              error: error.details.message,
            };
          }
          // If we have encrypted data but can't decrypt it, return a more specific error
          if (error.details.encryptedData) {
            return {
              success: false,
              error: "Failed to decrypt server response",
            };
          }
        }
      }

      // Fallback: Check original error.response format (for backward compatibility)
      else if (error.response && error.response.data) {
        // Try to decrypt error response if encrypted
        let errorData;
        try {
          if (error.response.data.encryptedData) {
            errorData = decryptResponse(error.response.data.encryptedData);
          } else {
            errorData = error.response.data;
          }

          if (errorData && errorData.message) {
            return {
              success: false,
              error: errorData.message,
            };
          }
        } catch (decryptError) {
          console.error("Error response decryption failed:", decryptError);
          // If decryption fails, use original error data
          if (error.response.data.message) {
            return {
              success: false,
              error: error.response.data.message,
            };
          }
          // If we have encrypted data but can't decrypt it, return a more specific error
          if (error.response.data.encryptedData) {
            return {
              success: false,
              error: "Failed to decrypt server response",
            };
          }
        }
      }

      return {
        success: false,
        error: error.message || "Login failed",
      };
    }
  }

  static async logout() {
    try {
      await api.post("auth/logout");
    } catch (error) {
      console.error("Logout API call failed:", error);
    }
    return { success: true };
  }

  static async verifyToken() {
    try {
      const response = await api.get("auth/verify");
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.message || "Token verification failed",
      };
    }
  }

  static async refreshToken() {
    try {
      const response = await api.post("auth/refresh");
      if (response.data.success) {
        const { data } = response.data;
        return { success: true, data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.message || "Token refresh failed",
      };
    }
  }
}

export default AuthAPI;
