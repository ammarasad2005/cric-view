'use strict';
const express = require('express');
const router  = express.Router();
const { Drama, Channel, Genre, Schedule, sequelize } = require('../models');
const { Op } = require('sequelize');

// Helper: get today's dramas with schedules
async function getTodaySchedule() {
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const today = days[new Date().getDay()];
  return Schedule.findAll({
    where: { day_of_week: today, is_repeat: false },
    include: [{ model: Drama, as: 'drama', where: { status: 'airing' }, include: [{ model: Channel, as: 'channel' }] }],
    order: [['air_time', 'ASC']],
    limit: 12,
  });
}

// Helper: get dramas airing right now
async function getCurrentlyAiring() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');
  const currentTime = `${hh}:${mm}`;
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const today = days[now.getDay()];
  return Schedule.findAll({
    where: {
      day_of_week: today,
      air_time: { [Op.lte]: currentTime },
    },
    include: [{ model: Drama, as: 'drama', where: { status: 'airing' }, include: [{ model: Channel, as: 'channel' }] }],
    order: [['air_time', 'DESC']],
    limit: 8,
  });
}

// GET /
router.get('/', async (req, res) => {
  try {
    const [todaySchedule, currentlyAiring, featured] = await Promise.all([
      getTodaySchedule(),
      getCurrentlyAiring(),
      Drama.findAll({
        where: { status: 'airing' },
        include: [
          { model: Channel, as: 'channel' },
          { model: Genre, as: 'genres' },
        ],
        order: [['rating', 'DESC']],
        limit: 8,
      }),
    ]);
    const channels = await Channel.findAll();
    res.render('index', {
      title: 'Har Drama, Ek Jagah',
      activePage: 'home',
      pageCSS: 'home',
      pageJS: 'home',
      todaySchedule,
      currentlyAiring,
      featured,
      channels,
    });
  } catch (err) {
    console.error(err);
    res.render('index', { title: 'Home', activePage: 'home', pageCSS: 'home', pageJS: 'home', todaySchedule: [], currentlyAiring: [], featured: [], channels: [] });
  }
});

// GET /about
router.get('/about', (req, res) => {
  res.render('about', { title: 'About Us', activePage: 'about' });
});

// GET /contact
router.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Us', activePage: 'contact' });
});

// GET /privacy
router.get('/privacy', (req, res) => {
  res.render('privacy', { title: 'Privacy Policy', activePage: '' });
});

// GET /terms
router.get('/terms', (req, res) => {
  res.render('terms', { title: 'Terms of Use', activePage: '' });
});

// ── JSON API ─────────────────────────────────────────────────────
// GET /api/dramas/search?q=
router.get('/api/dramas/search', async (req, res) => {
  const q = req.query.q || '';
  if (!q.trim()) return res.json([]);
  const results = await Drama.findAll({
    where: {
      [Op.or]: [
        { title: { [Op.like]: `%${q}%` } },
        { title_urdu: { [Op.like]: `%${q}%` } },
      ],
    },
    include: [{ model: Channel, as: 'channel' }],
    limit: 20,
  });
  res.json(results);
});

// GET /api/schedule?day=monday
router.get('/api/schedule', async (req, res) => {
  const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
  const day = days.includes(req.query.day) ? req.query.day : 'monday';
  const rows = await Schedule.findAll({
    where: { day_of_week: day },
    include: [{ model: Drama, as: 'drama', include: [{ model: Channel, as: 'channel' }] }],
    order: [['air_time', 'ASC']],
  });
  res.json(rows);
});

// GET /api/dramas/:id/countdown
router.get('/api/dramas/:id/countdown', async (req, res) => {
  const drama = await Drama.findByPk(req.params.id, {
    include: [{ model: Schedule, as: 'schedules' }],
  });
  if (!drama) return res.status(404).json({ error: 'Not found' });
  const schedules = drama.schedules;
  if (!schedules.length) return res.json({ nextAir: null });
  // Find next air time
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const now = new Date();
  const todayIdx = now.getDay();
  let minMs = Infinity, nextAir = null;
  for (const s of schedules) {
    const targetDayIdx = days.indexOf(s.day_of_week);
    let daysUntil = (targetDayIdx - todayIdx + 7) % 7;
    const [hh, mm] = s.air_time.split(':').map(Number);
    const candidateDate = new Date(now);
    candidateDate.setDate(now.getDate() + daysUntil);
    candidateDate.setHours(hh, mm, 0, 0);
    if (candidateDate <= now) { candidateDate.setDate(candidateDate.getDate() + 7); }
    const ms = candidateDate - now;
    if (ms < minMs) { minMs = ms; nextAir = candidateDate.toISOString(); }
  }
  res.json({ nextAir, msUntil: minMs });
});

// GET /api/user/followed
router.get('/api/user/followed', async (req, res) => {
  if (!req.session.user) return res.json([]);
  const { User: UserModel } = require('../models');
  const user = await UserModel.findByPk(req.session.user.id, {
    include: [{ model: Drama, as: 'followedDramas', include: [{ model: Channel, as: 'channel' }] }],
  });
  res.json(user ? user.followedDramas : []);
});

module.exports = router;
