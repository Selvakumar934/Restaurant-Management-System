const nodemailer = require('nodemailer');
const logger = require('../config/logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"Restaurant Management" <${process.env.SMTP_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    if (options.attachments) {
      mailOptions.attachments = options.attachments;
    }

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Email sending failed:', error);
    throw new Error('Email could not be sent');
  }
};

const sendWelcomeEmail = async (user) => {
  const html = `
    <h1>Welcome to Restaurant Management System</h1>
    <p>Dear ${user.name},</p>
    <p>Thank you for registering with us. Please verify your email by clicking the link below:</p>
    <a href="${process.env.CORS_ORIGIN}/verify-email/${user.emailVerificationToken}" 
       style="padding:10px 20px; background:#1890ff; color:white; text-decoration:none; border-radius:5px;">
      Verify Email
    </a>
    <p>This link will expire in 24 hours.</p>
  `;
  return sendEmail({ email: user.email, subject: 'Welcome - Verify Your Email', html });
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.CORS_ORIGIN}/reset-password/${resetToken}`;
  const html = `
    <h1>Password Reset Request</h1>
    <p>Dear ${user.name},</p>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetUrl}" 
       style="padding:10px 20px; background:#1890ff; color:white; text-decoration:none; border-radius:5px;">
      Reset Password
    </a>
    <p>This link will expire in 10 minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;
  return sendEmail({ email: user.email, subject: 'Password Reset Request', html });
};

const sendOrderConfirmationEmail = async (user, order) => {
  const itemsHtml = order.items.map(item => `
    <tr>
      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `).join('');

  const html = `
    <h1>Order Confirmation</h1>
    <p>Dear ${user.name},</p>
    <p>Your order #${order.orderNumber} has been confirmed.</p>
    <table border="1" cellpadding="8" style="border-collapse:collapse; width:100%;">
      <thead>
        <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>
    <h3>Total: $${order.totalAmount.toFixed(2)}</h3>
    <p>Estimated time: ${order.estimatedTime} minutes</p>
  `;
  return sendEmail({ email: user.email, subject: `Order #${order.orderNumber} Confirmed`, html });
};

const sendInvoiceEmail = async (user, billing) => {
  const html = `
    <h1>Invoice #${billing.invoiceNumber}</h1>
    <p>Dear ${user.name},</p>
    <p>Please find your invoice attached.</p>
    <p>Total Amount: $${billing.totalAmount.toFixed(2)}</p>
    <p>Status: ${billing.status}</p>
  `;
  return sendEmail({ email: user.email, subject: `Invoice #${billing.invoiceNumber}`, html });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendInvoiceEmail,
};
