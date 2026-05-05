'use strict';
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

async function sendPasswordReset(email, name, resetLink) {
  const html = `
    <div style="font-family:sans-serif;max-width:500px;margin:0 auto;background:#160e1c;color:#f5f5f5;padding:32px;border-radius:12px;">
      <h1 style="color:#e8267a;font-size:24px;margin-bottom:8px;">DramaGhar 📺</h1>
      <h2 style="color:#fff;font-size:18px;">Password Reset Request</h2>
      <p>Salam ${name}! Aap ne password reset request ki hai.</p>
      <p>Neeche button par click kar ke naya password set karo. Yeh link <strong>1 ghante</strong> mein expire ho jata hai.</p>
      <a href="${resetLink}" style="display:inline-block;margin:20px 0;padding:12px 28px;background:linear-gradient(135deg,#e8267a,#f5a623);color:white;text-decoration:none;border-radius:999px;font-weight:700;">Reset Password</a>
      <p style="color:#a3a3a3;font-size:12px;">Agar aap ne yeh request nahi ki, toh is email ko ignore karein.</p>
      <p style="color:#525252;font-size:11px;margin-top:24px;">&copy; ${new Date().getFullYear()} DramaGhar</p>
    </div>
  `;
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || 'DramaGhar <noreply@dramaghar.pk>',
      to: email,
      subject: 'DramaGhar – Password Reset',
      html,
    });
  } catch (err) {
    // In dev, just log — don't crash the app
    console.warn('[Email] Could not send password reset email:', err.message);
    console.info('[Email] Reset link (dev):', resetLink);
  }
}

module.exports = { sendPasswordReset };
