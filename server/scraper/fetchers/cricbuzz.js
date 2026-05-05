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
    
    // Cricbuzz uses slightly different slugs, this is a fallback approximation
    const url = `https://www.cricbuzz.com/cricket-team/${teamSlug}/schedule`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    await page.waitForSelector('.cb-col-100', { timeout: 10000 }).catch(() => {});
    
    const html = await page.content();
    const $ = cheerio.load(html);
    
    const fixtures = [];
    
    $('.cb-col-100.cb-col').each((i, el) => {
      const text = $(el).text();
      if (text.includes('vs')) {
        fixtures.push({
          rawText: text,
          source: 'cricbuzz',
          teamSlug
        });
      }
    });

    return fixtures;
  } catch (error) {
    console.error(`[Cricbuzz] Error fetching for ${teamSlug}:`, error.message);
    return []; // Return empty array on failure
  } finally {
    if (browser) await browser.close();
  }
};

module.exports = fetchFixtures;
