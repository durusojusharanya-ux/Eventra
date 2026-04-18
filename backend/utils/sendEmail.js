const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    auth: {
      user: process.env.SMTP_USER || 'demo@ethereal.email',
      pass: process.env.SMTP_PASS || 'demo_pass'
    }
  });

  const message = {
    from: `${process.env.FROM_NAME || 'EVENTRA'} <${process.env.FROM_EMAIL || 'no-reply@eventra.com'}>`,
    to: options.email,
    subject: options.subject,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #7e22ce;">🎫 Your Eventra Ticket</h2>
        <p>Hi there,</p>
        <p>Your registration for <strong>${options.eventName}</strong> has been confirmed!</p>
        <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Attendee:</strong> ${options.userName}</p>
          <p><strong>QR ID:</strong> ${options.qrCode}</p>
        </div>
        <p>Please show your QR code at the entrance.</p>
        <p style="color: #666; font-size: 12px;">Thank you for using EVENTRA.</p>
      </div>
    `
  };

  const info = await transporter.sendMail(message);

  console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
