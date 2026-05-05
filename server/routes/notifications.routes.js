const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const Notification = require('../models/Notification');
const NotificationPreferences = require('../models/NotificationPreferences');
const Series = require('../models/Series');

const router = express.Router();

router.use(requireAuth);

// GET /api/notifications/my
router.get('/my', async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id, isActive: true })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/notifications/preferences
router.put('/preferences', async (req, res) => {
  try {
    const preferences = await NotificationPreferences.findOneAndUpdate(
      { user: req.user.id },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json(preferences);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/notifications/match/:fixtureId
router.post('/match/:fixtureId', async (req, res) => {
  try {
    const prefs = await NotificationPreferences.findOne({ user: req.user.id });
    const notification = await Notification.findOneAndUpdate(
      { user: req.user.id, type: 'match', targetId: req.params.fixtureId },
      { 
        isActive: true, 
        preferences: prefs ? {
          dayBefore: prefs.dayBefore,
          matchDay: prefs.matchDay,
          toss: prefs.toss,
          inningsBreak: prefs.inningsBreak,
          dayEnd: prefs.dayEnd,
          result: prefs.result
        } : undefined
      },
      { new: true, upsert: true }
    );
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/notifications/match/:fixtureId
router.delete('/match/:fixtureId', async (req, res) => {
  try {
    await Notification.findOneAndDelete({ user: req.user.id, type: 'match', targetId: req.params.fixtureId });
    res.json({ message: 'Unsubscribed from match' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/notifications/series/:seriesId
router.post('/series/:seriesId', async (req, res) => {
  try {
    const series = await Series.findById(req.params.seriesId);
    if (!series) return res.status(404).json({ error: 'Series not found' });

    const prefs = await NotificationPreferences.findOne({ user: req.user.id });
    const notification = await Notification.findOneAndUpdate(
      { user: req.user.id, type: 'series', targetId: req.params.seriesId },
      { 
        isActive: true, 
        expiresAt: series.endDate,
        preferences: prefs ? {
          dayBefore: prefs.dayBefore,
          matchDay: prefs.matchDay,
          toss: prefs.toss,
          inningsBreak: prefs.inningsBreak,
          dayEnd: prefs.dayEnd,
          result: prefs.result
        } : undefined
      },
      { new: true, upsert: true }
    );
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/notifications/series/:seriesId
router.delete('/series/:seriesId', async (req, res) => {
  try {
    await Notification.findOneAndDelete({ user: req.user.id, type: 'series', targetId: req.params.seriesId });
    res.json({ message: 'Unsubscribed from series' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
