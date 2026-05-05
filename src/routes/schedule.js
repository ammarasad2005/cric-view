'use strict';
const express = require('express');
const { Drama, Channel, Genre, Schedule } = require('../models');
const router  = express.Router();

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

// GET /schedule?day=monday
router.get('/', async (req, res) => {
  const today = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const day   = DAYS.includes(req.query.day) ? req.query.day : today;
  const { channel } = req.query;

  const scheduleInclude = [
    { model: Drama, as: 'drama', where: { status: { $ne: 'completed' } }, include: [{ model: Channel, as: 'channel' }, { model: Genre, as: 'genres' }] },
  ];
  // Workaround: no $ne in SQLite Op — use Op.ne
  const { Op } = require('sequelize');
  const rows = await require('../models').Schedule.findAll({
    where: { day_of_week: day },
    include: [{
      model: Drama, as: 'drama',
      where: { status: { [Op.ne]: 'completed' } },
      include: [
        { model: Channel, as: 'channel', ...(channel ? { where: { name: { [Op.like]: `%${channel}%` } } } : {}) },
        { model: Genre, as: 'genres' },
      ],
    }],
    order: [['air_time', 'ASC']],
  });

  const channels = await Channel.findAll();
  res.render('schedule', {
    title: 'Weekly Schedule',
    activePage: 'schedule',
    pageCSS: 'schedule',
    pageJS: 'schedule',
    rows, channels, day, today, DAYS,
    selectedChannel: channel || '',
  });
});

module.exports = router;
