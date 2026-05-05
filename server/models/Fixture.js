const mongoose = require('mongoose');

const fixtureSchema = new mongoose.Schema({
  homeTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  awayTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  format: { type: String, enum: ["Test", "ODI", "T20I"] },
  matchNumber: { type: Number },
  startDateUTC: { type: Date },
  endDateUTC: { type: Date },
  venue: { type: String },
  city: { type: String },
  country: { type: String },
  series: { type: mongoose.Schema.Types.ObjectId, ref: 'Series' },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'IccEvent', default: null },
  status: { type: String, enum: ["upcoming", "live", "completed", "cancelled", "postponed"], default: "upcoming" },
  liveScore: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveScore', default: null },
  source: { type: String, enum: ["espncricinfo", "cricbuzz", "manual"] },
  scrapedAt: { type: Date }
});

fixtureSchema.index({ homeTeam: 1, awayTeam: 1, startDateUTC: 1 }, { unique: true });

module.exports = mongoose.model('Fixture', fixtureSchema);
