const { createCanvas } = require("canvas");
const crypto = require("crypto");

class CaptchaService {
  constructor() {
    // Store CAPTCHA sessions in memory (in production, use Redis or database)
    this.captchaSessions = new Map();

    // Characters to use (excluding confusing ones: O, 0, I, l, 1)
    this.characters =
      "ABCDEFGHJKLMNPQRSTUVWXYZ23456789qwertyuiopasdfghjklzxcvbnm";

    // Clean up expired sessions every 10 minutes
    setInterval(() => this.cleanupExpiredSessions(), 10 * 60 * 1000);
  }

  generateRandomString(length = 5) {
    let result = "";
    for (let i = 0; i < length; i++) {
      result += this.characters.charAt(
        Math.floor(Math.random() * this.characters.length)
      );
    }
    return result;
  }

  generateCaptcha() {
    const captchaId = crypto.randomUUID();
    const captchaText = this.generateRandomString(
      Math.floor(Math.random() * 2) + 5
    ); // 5-6 characters

    // Store with 5 minute expiration
    this.captchaSessions.set(captchaId, {
      text: captchaText,
      createdAt: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    });

    const imageBase64 = this.createCaptchaImage(captchaText);

    return {
      captchaId,
      image: imageBase64,
    };
  }

  createCaptchaImage(text) {
    const width = 150;
    const height = 50;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");

    // Background with subtle gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#f8f9fa");
    gradient.addColorStop(1, "#e9ecef");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Add noise lines
    ctx.strokeStyle = "#dee2e6";
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    // Add noise dots
    ctx.fillStyle = "#adb5bd";
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 1, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Draw text with distortion
    ctx.font = "bold 24px Arial";
    ctx.fillStyle = "#495057";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const letterSpacing = width / (text.length + 1);

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const x = letterSpacing * (i + 1);
      const y = height / 2 + (Math.random() - 0.5) * 8; // Slight vertical offset

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.4); // Slight rotation
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    return canvas.toDataURL("image/png");
  }

  validateCaptcha(captchaId, userInput) {
    const session = this.captchaSessions.get(captchaId);

    if (!session) {
      return { valid: false, error: "CAPTCHA session not found or expired" };
    }

    if (Date.now() > session.expiresAt) {
      this.captchaSessions.delete(captchaId);
      return { valid: false, error: "CAPTCHA expired" };
    }

    const isValid = session.text.toLowerCase() === userInput.toLowerCase();

    // Remove session after validation (one-time use)
    this.captchaSessions.delete(captchaId);

    return {
      valid: isValid,
      error: isValid ? null : "Invalid CAPTCHA",
    };
  }

  cleanupExpiredSessions() {
    const now = Date.now();
    for (const [id, session] of this.captchaSessions.entries()) {
      if (now > session.expiresAt) {
        this.captchaSessions.delete(id);
      }
    }
  }
}

module.exports = new CaptchaService();
