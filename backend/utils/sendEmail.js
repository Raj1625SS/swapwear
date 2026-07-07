const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER) {
    console.warn('SMTP not configured — skipping actual email send. Would have sent:', { to, subject });
    return;
  }
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'SwapWear <no-reply@swapwear.com>',
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;
