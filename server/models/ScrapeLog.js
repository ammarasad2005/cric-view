const mongoose = require('mongoose');

const scrapeLogSchema = new mongoose.Schema({
  source: { type: String, enum: ["espncricinfo", "cricbuzz"] },
  triggeredBy: { type: String, enum: ["cron", "admin"] },
  status: { type: String, enum: ["success", "partial", "failed"] },
  recordsFound: { type: Number },
  recordsUpserted: { type: Number },
  errors: [{ type: String }],
  durationMs: { type: Number },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ScrapeLog', scrapeLogSchema);
