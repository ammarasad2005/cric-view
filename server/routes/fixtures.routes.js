const express = require('express');
const Fixture = require('../models/Fixture');

const router = express.Router();

// GET /api/fixtures?teamId=&format=&from=&to=
router.get('/', async (req, res) => {
  try {
    const { teamId, format, from, to } = req.query;
    const query = {};

    if (teamId) {
      query.$or = [{ homeTeam: teamId }, { awayTeam: teamId }];
    }
    if (format) {
      query.format = format;
    }
    if (from || to) {
      query.startDateUTC = {};
      if (from) query.startDateUTC.$gte = new Date(from);
      if (to) query.startDateUTC.$lte = new Date(to);
    }

    const fixtures = await Fixture.find(query)
      .populate('homeTeam', 'name shortCode flagUrl')
      .populate('awayTeam', 'name shortCode flagUrl')
      .sort({ startDateUTC: 1 });

    res.json(fixtures);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/fixtures/:id
router.get('/:id', async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id)
      .populate('homeTeam', 'name shortCode flagUrl')
      .populate('awayTeam', 'name shortCode flagUrl')
      .populate('series')
      .populate('liveScore');
      
    if (!fixture) return res.status(404).json({ error: 'Fixture not found' });
    res.json(fixture);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
