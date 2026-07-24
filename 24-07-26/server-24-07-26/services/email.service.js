const nodemailer = require("nodemailer");

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "",
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Send an email and log it to the email_log table.
 */
const sendEmail = async ({
  to,
  cc,
  subject,
  html,
  notificationId,
  templateId,
  sentBy,
}) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.SMTP_USER || "",
    to,
    cc: cc || undefined,
    subject,
    html,
  };

  console.log("📧 Mail options:", {
    from: mailOptions.from,
    to: mailOptions.to,
    cc: mailOptions.cc,
    subject: mailOptions.subject,
  });

  let status = "sent";
  let errorMessage = null;

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully. Response:", info.response);
  } catch (err) {
    console.error("Email send failed:", err.message);
    status = "failed";
    errorMessage = err.message;
  }

  // Log to email log table

  return { status, errorMessage };
};

module.exports = { sendEmail };
