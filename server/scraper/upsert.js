const Fixture = require('../models/Fixture');
const ScrapeLog = require('../models/ScrapeLog');

const upsertFixtures = async (normalisedFixtures, source, triggeredBy) => {
  let upsertedCount = 0;
  const errors = [];
  
  for (const fixtureData of normalisedFixtures) {
    try {
      if (!fixtureData.homeTeam || !fixtureData.awayTeam) {
        // Skipping incomplete data in this placeholder
        continue;
      }
      
      await Fixture.findOneAndUpdate(
        { 
          homeTeam: fixtureData.homeTeam, 
          awayTeam: fixtureData.awayTeam, 
          startDateUTC: fixtureData.startDateUTC 
        },
        fixtureData,
        { upsert: true, new: true }
      );
      upsertedCount++;
    } catch (err) {
      errors.push(err.message);
    }
  }

  const logStatus = errors.length === 0 ? 'success' : (upsertedCount > 0 ? 'partial' : 'failed');

  await ScrapeLog.create({
    source,
    triggeredBy,
    status: logStatus,
    recordsFound: normalisedFixtures.length,
    recordsUpserted: upsertedCount,
    errors,
    durationMs: 0 // In a real scenario, we'd pass start/end times to calculate this
  });

  return upsertedCount;
};

module.exports = upsertFixtures;
