const express = require('express');
const Fixture = require('../models/Fixture');
const sseBroadcaster = require('../live/sseBroadcaster'); 

const router = express.Router();

// GET /api/live/stream
router.get('/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const userId = req.user?.id || req.headers['x-client-id'] || Date.now().toString();
  sseBroadcaster.register(userId, res);

  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

  req.on('close', () => {
    sseBroadcaster.unregister(userId);
  });
});

// GET /api/live/current
router.get('/current', async (req, res) => {
  try {
    const liveFixtures = await Fixture.find({ status: 'live' })
      .populate('homeTeam', 'name shortCode flagUrl')
      .populate('awayTeam', 'name shortCode flagUrl')
      .populate('liveScore');
    res.json(liveFixtures);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
