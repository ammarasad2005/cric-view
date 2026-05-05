const puppeteer = require('puppeteer');
const cheerio = require('cheerio');

const fetchFixtures = async (teamSlug) => {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
    
    const url = `https://www.espncricinfo.com/team/${teamSlug}/match-schedules`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Attempt to wait for a generic fixture container.
    // In a real scenario, this selector needs to match the actual live site.
    await page.waitForSelector('.ds-flex.ds-flex-col', { timeout: 10000 }).catch(() => {});
    
    const html = await page.content();
    const $ = cheerio.load(html);
    
    const fixtures = [];
    
    // This is a placeholder extraction logic that would need to be tuned to the actual DOM.
    // Assuming the site structure has some card blocks.
    $('.ds-border-b.ds-border-line').each((i, el) => {
      const text = $(el).text();
      if (text.includes('vs')) {
        // Mock extraction
        fixtures.push({
          rawText: text,
          source: 'espncricinfo',
          teamSlug
        });
      }
    });

    return fixtures;
  } catch (error) {
    console.error(`[ESPNcricinfo] Error fetching for ${teamSlug}:`, error.message);
    return []; // Return empty array on failure
  } finally {
    if (browser) await browser.close();
  }
};

module.exports = fetchFixtures;
