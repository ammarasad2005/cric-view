const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ["match", "series"] },
  targetId: { type: mongoose.Schema.Types.ObjectId },
  preferences: {
    dayBefore: { type: Boolean, default: true },
    matchDay: { type: Boolean, default: true },
    toss: { type: Boolean, default: true },
    inningsBreak: { type: Boolean, default: true },
    dayEnd: { type: Boolean, default: true },
    result: { type: Boolean, default: true }
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});

notificationSchema.index({ user: 1, type: 1, targetId: 1 }, { unique: true });

module.exports = mongoose.model('Notification', notificationSchema);
