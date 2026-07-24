import api from "./index";

class CaptchaAPI {
  static async generateCaptcha() {
    try {
      const response = await api.get("auth/captcha/generate");
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data.message || "Failed to generate CAPTCHA",
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || "CAPTCHA generation failed",
      };
    }
  }
}

export default CaptchaAPI;
