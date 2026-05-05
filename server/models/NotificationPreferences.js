const mongoose = require('mongoose');

const notificationPreferencesSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  dayBefore: { type: Boolean, default: true },
  matchDay: { type: Boolean, default: true },
  toss: { type: Boolean, default: true },
  inningsBreak: { type: Boolean, default: true },
  dayEnd: { type: Boolean, default: true },
  result: { type: Boolean, default: true }
});

module.exports = mongoose.model('NotificationPreferences', notificationPreferencesSchema);
