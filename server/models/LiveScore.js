const mongoose = require('mongoose');

const liveScoreSchema = new mongoose.Schema({
  fixture: { type: mongoose.Schema.Types.ObjectId, ref: 'Fixture', unique: true },
  innings: [{
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    inningsNumber: { type: Number },
    score: { type: Number },
    wickets: { type: Number },
    overs: { type: String },
    runRate: { type: Number },
    requiredRate: { type: Number },
    batsmen: [{ 
      name: String, 
      runs: Number, 
      balls: Number, 
      fours: Number, 
      sixes: Number, 
      isOnStrike: Boolean 
    }],
    bowlers: [{ 
      name: String, 
      overs: String, 
      maidens: Number, 
      runs: Number, 
      wickets: Number 
    }],
    recentOvers: { type: String }
  }],
  currentInnings: { type: Number },
  tossResult: { 
    winner: String, 
    decision: String 
  },
  matchStatus: { type: String },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LiveScore', liveScoreSchema);
