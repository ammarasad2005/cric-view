const cron = require('node-cron');
const scrapeRunner = require('../scraper/scrapeRunner');
// const emailSender = require('../notifications/emailSender'); // To be implemented in Phase 9
const Fixture = require('../models/Fixture');

const initCronJobs = () => {
  // Scrape every 6 hours
  cron.schedule('0 */6 * * *', () => {
    console.log('Running scheduled scrape...');
    scrapeRunner.run('cron');
  });

  // Day-before emails at 06:00 PKT (UTC+5 -> 01:00 UTC)
  cron.schedule('0 1 * * *', async () => {
    console.log('Running day-before email job...');
    // Logic to find matches tomorrow and trigger emailSender
  });

  // Match-day emails at 08:00 PKT (UTC+5 -> 03:00 UTC)
  cron.schedule('0 3 * * *', async () => {
    console.log('Running match-day email job...');
    // Logic to find matches today and trigger emailSender
  });
  
  // Day-end emails at 20:00 PKT (UTC+5 -> 15:00 UTC)
  cron.schedule('0 15 * * *', async () => {
    console.log('Running day-end email job...');
    // Logic to find live Test matches and trigger emailSender
  });
  
  console.log('Cron jobs initialized');
};

module.exports = { initCronJobs };
