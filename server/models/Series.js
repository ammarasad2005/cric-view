const mongoose = require('mongoose');

const seriesSchema = new mongoose.Schema({
  name: { type: String, required: true },
  homeTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  awayTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  format: { type: String, enum: ["Test", "ODI", "T20I"] },
  gender: { type: String, enum: ["men", "women"] },
  totalMatches: { type: Number },
  fixtures: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Fixture' }],
  startDate: { type: Date },
  endDate: { type: Date },
  status: { type: String, enum: ["upcoming", "ongoing", "completed"], default: "upcoming" },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'IccEvent', default: null }
});

module.exports = mongoose.model('Series', seriesSchema);
