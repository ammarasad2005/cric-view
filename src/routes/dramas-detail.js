'use strict';
const express = require('express');
const { Drama, Channel, Genre, Schedule, User, UserFollow } = require('../models');
const isAuthenticated = require('../middleware/auth.middleware');
const router = express.Router();

// GET /drama/:id
router.get('/:id', async (req, res) => {
  try {
    const drama = await Drama.findByPk(req.params.id, {
      include: [
        { model: Channel,  as: 'channel' },
        { model: Genre,    as: 'genres' },
        { model: Schedule, as: 'schedules' },
      ],
    });
    if (!drama) return res.status(404).render('error', { title: '404', code: 404, message: 'Drama nahi mila.' });

    // Related dramas (same channel)
    const related = await Drama.findAll({
      where: { channel_id: drama.channel_id, id: { $ne: drama.id } },
      include: [{ model: Channel, as: 'channel' }],
      limit: 6,
    });

    // Check if user follows this drama
    let isFollowed = false;
    let notifyMins = 30;
    if (req.session.user) {
      const follow = await UserFollow.findOne({ where: { user_id: req.session.user.id, drama_id: drama.id } });
      isFollowed = !!follow;
      if (follow) notifyMins = follow.notify_minutes_before;
    }

    res.render('drama-detail', {
      title: drama.title,
      metaDesc: drama.description ? drama.description.substring(0, 155) : '',
      activePage: '',
      pageCSS: 'drama-detail',
      pageJS: 'drama-detail',
      drama, related, isFollowed, notifyMins,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: '500', code: 500, message: 'Server error.' });
  }
});

module.exports = router;
