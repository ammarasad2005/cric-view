const mongoose = require('mongoose');

const iccEventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["WorldCup", "ChampionsTrophy", "WTCFinal", "T20WorldCup", "Other"], required: true },
  gender: { type: String, enum: ["men", "women"], required: true },
  year: { type: Number, required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  hostCountry: { type: String },
  fixtures: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Fixture' }]
});

module.exports = mongoose.model('IccEvent', iccEventSchema);
