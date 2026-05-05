const mongoose = require('mongoose');

const emailLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notification: { type: mongoose.Schema.Types.ObjectId, ref: 'Notification' },
  fixture: { type: mongoose.Schema.Types.ObjectId, ref: 'Fixture' },
  emailType: { type: String, enum: ["dayBefore", "matchDay", "toss", "inningsBreak", "dayEnd", "result"] },
  sentAt: { type: Date, default: Date.now },
  status: { type: String, enum: ["sent", "failed"] },
  errorMessage: { type: String }
});

module.exports = mongoose.model('EmailLog', emailLogSchema);
