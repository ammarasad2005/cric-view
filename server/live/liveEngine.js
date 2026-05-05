const Fixture = require('../models/Fixture');
const LiveScore = require('../models/LiveScore');
const cricbuzzLive = require('./cricbuzzLive');
const sseBroadcaster = require('./sseBroadcaster');
const notificationTrigger = require('../notifications/notificationTrigger'); 

class LiveEngine {
  constructor() {
    this.intervalId = null;
  }

  async poll() {
    try {
      const liveFixtures = await Fixture.find({ status: 'live' });
      
      for (const fixture of liveFixtures) {
        try {
          // In reality, we'd map our fixture to a cricbuzz match ID here.
          const newData = await cricbuzzLive.getLiveMatchData('mockId');
          
          let oldScore = await LiveScore.findOne({ fixture: fixture._id });
          
          if (!oldScore) {
            oldScore = await LiveScore.create({ fixture: fixture._id, ...newData });
          } else {
            // Detect transitions
            if (!oldScore.tossResult && newData.tossResult) {
              console.log(`Toss transition for ${fixture._id}`);
              notificationTrigger.trigger(fixture._id, 'toss');
            }
            if (newData.innings && oldScore.innings && newData.innings.length > oldScore.innings.length) {
              console.log(`Innings break transition for ${fixture._id}`);
              notificationTrigger.trigger(fixture._id, 'inningsBreak');
            }
            
            // Update the score
            oldScore = await LiveScore.findOneAndUpdate(
              { fixture: fixture._id },
              { $set: { ...newData, lastUpdated: Date.now() } },
              { new: true }
            );
          }
          
          // Broadcast to connected clients
          sseBroadcaster.broadcast(fixture._id, { type: 'score_update', data: oldScore });

        } catch (error) {
          console.error(`LiveEngine error for fixture ${fixture._id}:`, error);
          // Set fallback status
          await LiveScore.findOneAndUpdate(
            { fixture: fixture._id },
            { $set: { matchStatus: "Score temporarily unavailable" } },
            { upsert: true }
          );
        }
      }
    } catch (error) {
      console.error("LiveEngine poll loop error:", error);
    }
  }

  start() {
    console.log("LiveEngine started. Polling every 60s.");
    this.poll(); // Initial run
    this.intervalId = setInterval(() => this.poll(), 60000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      console.log("LiveEngine stopped.");
    }
  }
}

const liveEngine = new LiveEngine();
module.exports = liveEngine;
