const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');
const User = require('../models/User');
const Fixture = require('../models/Fixture');
const Series = require('../models/Series');
const ScrapeLog = require('../models/ScrapeLog');
const EmailLog = require('../models/EmailLog');
// const scrapeRunner = require('../scraper/scrapeRunner'); // To be implemented in Phase 7

const router = express.Router();

router.use(requireAuth);
router.use(requireAdmin);

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/admin/users/:id
router.put('/users/:id', async (req, res) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role, isActive } },
      { new: true }
    ).select('-passwordHash');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/fixtures
router.get('/fixtures', async (req, res) => {
  try {
    const fixtures = await Fixture.find()
      .populate('homeTeam', 'name shortCode')
      .populate('awayTeam', 'name shortCode')
      .sort({ startDateUTC: -1 })
      .limit(100);
    res.json(fixtures);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/admin/fixtures
router.post('/fixtures', async (req, res) => {
  try {
    const fixture = await Fixture.create({ ...req.body, source: 'manual' });
    res.status(201).json(fixture);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/admin/fixtures/:id
router.put('/fixtures/:id', async (req, res) => {
  try {
    const fixture = await Fixture.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(fixture);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/admin/fixtures/:id
router.delete('/fixtures/:id', async (req, res) => {
  try {
    await Fixture.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fixture deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/series
router.get('/series', async (req, res) => {
  try {
    const series = await Series.find()
      .populate('homeTeam', 'name shortCode')
      .populate('awayTeam', 'name shortCode')
      .sort({ startDate: -1 });
    res.json(series);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/admin/scrape
router.post('/scrape', async (req, res) => {
  try {
    // const { source } = req.body;
    // trigger background scrapeRunner
    // scrapeRunner.run(source);
    res.json({ message: 'Scrape job triggered in background' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/scrape-log
router.get('/scrape-log', async (req, res) => {
  try {
    const logs = await ScrapeLog.find().sort({ timestamp: -1 }).limit(20);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/email-log
router.get('/email-log', async (req, res) => {
  try {
    const logs = await EmailLog.find()
      .populate('user', 'name email')
      .populate('fixture', 'matchNumber format')
      .sort({ sentAt: -1 })
      .limit(200);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
