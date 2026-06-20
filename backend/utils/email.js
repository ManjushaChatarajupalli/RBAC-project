// ============================================================
// utils/email.js — Email Sender (Nodemailer)
// ============================================================
// WHAT IT DOES: Sends the password reset email.
// Uses Nodemailer with Gmail SMTP (or any SMTP server).
// Think of it as a "post office" utility in your app.
// ============================================================

const nodemailer = require('nodemailer');

// Create reusable transporter (configured once)
const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.EMAIL_PORT) || 587,
  secure: false, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendResetEmail = async (to, name, token) => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  const mailOptions = {
    from:    `"RBAC System" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Password Reset Request</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>You requested to reset your password. Click the button below:</p>
        <a href="${resetLink}"
           style="display:inline-block; padding:12px 24px; background:#4F46E5;
                  color:white; text-decoration:none; border-radius:6px; margin:16px 0;">
          Reset Password
        </a>
        <p>This link expires in <strong>1 hour</strong>.</p>
        <p>If you didn't request this, ignore this email.</p>
        <hr style="border:none; border-top:1px solid #eee; margin:24px 0;">
        <p style="color:#888; font-size:12px;">RBAC Authentication System</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendResetEmail };