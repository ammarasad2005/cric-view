const express = require('express');
const Series = require('../models/Series');

const router = express.Router();

// GET /api/series?teamId=
router.get('/', async (req, res) => {
  try {
    const { teamId } = req.query;
    const query = {};

    if (teamId) {
      query.$or = [{ homeTeam: teamId }, { awayTeam: teamId }];
    }

    const series = await Series.find(query)
      .populate('homeTeam', 'name shortCode flagUrl')
      .populate('awayTeam', 'name shortCode flagUrl')
      .sort({ startDate: 1 });

    res.json(series);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/series/:id
router.get('/:id', async (req, res) => {
  try {
    const series = await Series.findById(req.params.id)
      .populate('homeTeam', 'name shortCode flagUrl')
      .populate('awayTeam', 'name shortCode flagUrl')
      .populate({
        path: 'fixtures',
        populate: [
          { path: 'homeTeam', select: 'name shortCode flagUrl' },
          { path: 'awayTeam', select: 'name shortCode flagUrl' }
        ]
      });
      
    if (!series) return res.status(404).json({ error: 'Series not found' });
    res.json(series);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
