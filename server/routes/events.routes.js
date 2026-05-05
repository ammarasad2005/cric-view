const express = require('express');
const IccEvent = require('../models/IccEvent');

const router = express.Router();

// GET /api/events?gender=
router.get('/', async (req, res) => {
  try {
    const { gender } = req.query;
    const query = {};
    if (gender) query.gender = gender;

    const events = await IccEvent.find(query).sort({ startDate: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
