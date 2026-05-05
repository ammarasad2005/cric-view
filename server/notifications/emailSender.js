const nodemailer = require('nodemailer');
const EmailLog = require('../models/EmailLog');

class EmailSender {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    this.queue = [];
    this.isProcessing = false;

    // Start the queue processor loop
    setInterval(() => this.processQueue(), 2000);
  }

  enqueue(user, emailType, fixture) {
    this.queue.push({ user, emailType, fixture });
    console.log(`Enqueued email for ${user.email} (Type: ${emailType})`);
  }

  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    
    this.isProcessing = true;
    const item = this.queue.shift();

    try {
      // Placeholder for actual template rendering
      const htmlContent = `<h1>CricSchedule - ${item.emailType}</h1><p>Match update for ${item.fixture.matchNumber}</p>`;

      await this.transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: item.user.email,
        subject: `CricSchedule Update: ${item.emailType}`,
        html: htmlContent,
      });

      await EmailLog.create({
        user: item.user._id,
        fixture: item.fixture._id,
        emailType: item.emailType,
        status: 'sent'
      });

      console.log(`Sent email to ${item.user.email}`);
    } catch (error) {
      console.error(`Failed to send email to ${item.user.email}:`, error);
      
      await EmailLog.create({
        user: item.user._id,
        fixture: item.fixture._id,
        emailType: item.emailType,
        status: 'failed',
        errorMessage: error.message
      });

      // Simple retry logic could re-enqueue here if needed
    } finally {
      this.isProcessing = false;
    }
  }
}

const emailSender = new EmailSender();
module.exports = emailSender;
