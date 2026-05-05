const express = require('express');
const Team = require('../models/Team');

const router = express.Router();

// GET /api/teams?gender=men|women
router.get('/', async (req, res) => {
  try {
    const { gender } = req.query;
    const query = {};
    if (gender) query.gender = gender;

    const teams = await Team.find(query).sort({ 'iccRanking.odi': 1 });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/teams/:slug
router.get('/:slug', async (req, res) => {
  try {
    const team = await Team.findOne({ slug: req.params.slug });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
