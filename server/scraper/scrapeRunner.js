const Team = require('../models/Team');
const espncricinfo = require('./fetchers/espncricinfo');
const cricbuzz = require('./fetchers/cricbuzz');
const normalise = require('./normalise');
const upsertFixtures = require('./upsert');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const run = async (triggeredBy = 'cron') => {
  console.log(`Starting scrape run (triggered by ${triggeredBy})...`);
  const startTime = Date.now();
  
  try {
    const teams = await Team.find();
    
    for (const team of teams) {
      console.log(`Scraping schedule for ${team.name}...`);
      
      let rawFixtures = await espncricinfo(team.slug);
      let source = 'espncricinfo';
      
      if (!rawFixtures || rawFixtures.length === 0) {
        console.log(`ESPNcricinfo failed for ${team.name}, falling back to Cricbuzz...`);
        rawFixtures = await cricbuzz(team.slug);
        source = 'cricbuzz';
      }
      
      if (rawFixtures && rawFixtures.length > 0) {
        const normalised = await normalise(rawFixtures);
        await upsertFixtures(normalised, source, triggeredBy);
      } else {
        console.log(`No fixtures found for ${team.name} on either source.`);
      }
      
      // Random delay to avoid rate limiting
      const delay = 1500 + Math.random() * 1000;
      await sleep(delay);
    }
    
    console.log(`Scrape run completed in ${Date.now() - startTime}ms.`);
  } catch (error) {
    console.error('Scrape run failed:', error);
  }
};

module.exports = { run };
