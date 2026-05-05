const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  shortCode: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  gender: { type: String, enum: ["men", "women"], required: true },
  iccRanking: {
    test: { type: Number },
    odi: { type: Number },
    t20i: { type: Number }
  },
  flagUrl: { type: String },
  primaryColor: { type: String }
});

module.exports = mongoose.model('Team', teamSchema);
