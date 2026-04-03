// ============================================
// 📧 EMAIL UTILITY
// ============================================
// This utility sends emails using Nodemailer.
// We use it for OTP verification, password reset, etc.
// For development, you can use services like Mailtrap.io
// For production, use Gmail, SendGrid, or similar.

const nodemailer = require('nodemailer');

/**
 * Create a reusable email transporter
 * This is like setting up the "mail service" that will send our emails
 */
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // true for port 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - Email body in HTML format
 */
const sendEmail = async (options) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"Alibaba E-Commerce" <${process.env.EMAIL_USER}>`,
            to: options.to,
            subject: options.subject,
            html: options.html,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`📧 Email sent: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error(`❌ Email Error: ${error.message}`);
        throw error;
    }
};

/**
 * Generate a 6-digit OTP (One-Time Password)
 * Used for email verification and password reset
 */
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Create a beautiful HTML email template for OTP
 * @param {string} otp - The OTP code
 * @param {string} name - User's name
 */
const getOTPEmailTemplate = (otp, name) => {
    return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🛒 Alibaba</h1>
        <p style="color: rgba(255,255,255,0.9); margin-top: 5px;">E-Commerce Platform</p>
      </div>
      <div style="background: white; padding: 40px 30px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${name}! 👋</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Your verification code is:
        </p>
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
          <span style="font-size: 36px; font-weight: bold; color: white; letter-spacing: 8px;">${otp}</span>
        </div>
        <p style="color: #999; font-size: 14px;">
          ⏰ This code expires in <strong>10 minutes</strong>.<br>
          🔒 Don't share this code with anyone.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          If you didn't request this code, please ignore this email.
        </p>
      </div>
    </div>
  `;
};

module.exports = { sendEmail, generateOTP, getOTPEmailTemplate };
