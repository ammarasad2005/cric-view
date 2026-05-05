'use strict';
const express = require('express');
const isAuthenticated = require('../../middleware/auth.middleware');
const isAdmin = require('../../middleware/role.middleware');
const { Drama, Channel, Genre, Schedule, User, UserFollow } = require('../../models');
const { Op } = require('sequelize');
const router = express.Router();

router.use(isAuthenticated, isAdmin);

// GET /admin
router.get('/', async (req, res) => {
  const [dramaCount, userCount, followCount, channelCount] = await Promise.all([
    Drama.count(),
    User.count(),
    UserFollow.count(),
    Channel.count(),
  ]);
  const recentDramas = await Drama.findAll({ include: [{ model: Channel, as: 'channel' }], order: [['created_at', 'DESC']], limit: 5 });
  const recentUsers  = await User.findAll({ order: [['created_at', 'DESC']], limit: 5 });
  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    activePage: 'admin',
    layout: 'layouts/admin',
    pageCSS: 'admin',
    dramaCount, userCount, followCount, channelCount, recentDramas, recentUsers,
  });
});

// ── DRAMAS ───────────────────────────────────────────────────────
router.get('/dramas', async (req, res) => {
  const { q } = req.query;
  const where = q ? { title: { [Op.like]: `%${q}%` } } : {};
  const dramas   = await Drama.findAll({ where, include: [{ model: Channel, as: 'channel' }, { model: Genre, as: 'genres' }], order: [['created_at','DESC']] });
  const channels = await Channel.findAll();
  const genres   = await Genre.findAll();
  res.render('admin/dramas', { title: 'Manage Dramas', activePage: 'admin', layout: 'layouts/admin', pageCSS: 'admin', dramas, channels, genres, q: q||'' });
});

router.post('/dramas', async (req, res) => {
  const { title, title_urdu, description, poster_url, channel_id, status, rating, start_date, genres, schedules } = req.body;
  const drama = await Drama.create({ title, title_urdu, description, poster_url, channel_id, status, rating: parseFloat(rating)||0, start_date });
  if (genres) {
    const ids = Array.isArray(genres) ? genres : [genres];
    await drama.addGenres(ids.map(Number));
  }
  if (schedules) {
    const rows = Array.isArray(schedules) ? schedules : [schedules];
    for (const s of rows) {
      if (s.day && s.time) await Schedule.create({ drama_id: drama.id, day_of_week: s.day, air_time: s.time });
    }
  }
  req.session.flash = { type: 'success', message: 'Drama add ho gaya!' };
  res.redirect('/admin/dramas');
});

router.get('/dramas/:id/edit', async (req, res) => {
  const drama    = await Drama.findByPk(req.params.id, { include: [{ model: Channel, as: 'channel' }, { model: Genre, as: 'genres' }, { model: Schedule, as: 'schedules' }] });
  const channels = await Channel.findAll();
  const genres   = await Genre.findAll();
  if (!drama) return res.redirect('/admin/dramas');
  res.render('admin/drama-edit', { title: 'Edit Drama', activePage: 'admin', layout: 'layouts/admin', pageCSS: 'admin', drama, channels, genres });
});

router.post('/dramas/:id', async (req, res) => {
  const { title, title_urdu, description, poster_url, channel_id, status, rating, start_date, genres, _method } = req.body;
  if (_method === 'DELETE') {
    await Drama.destroy({ where: { id: req.params.id } });
    req.session.flash = { type: 'success', message: 'Drama delete ho gaya!' };
    return res.redirect('/admin/dramas');
  }
  await Drama.update({ title, title_urdu, description, poster_url, channel_id, status, rating: parseFloat(rating)||0, start_date }, { where: { id: req.params.id } });
  const drama = await Drama.findByPk(req.params.id);
  if (genres && drama) {
    const ids = Array.isArray(genres) ? genres : [genres];
    await drama.setGenres(ids.map(Number));
  }
  req.session.flash = { type: 'success', message: 'Drama update ho gaya!' };
  res.redirect('/admin/dramas');
});

// ── USERS ─────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  const { q } = req.query;
  const where = q ? { [Op.or]: [{ name: { [Op.like]: `%${q}%` } }, { email: { [Op.like]: `%${q}%` } }] } : {};
  const users = await User.findAll({ where, order: [['created_at','DESC']] });
  res.render('admin/users', { title: 'Manage Users', activePage: 'admin', layout: 'layouts/admin', pageCSS: 'admin', users, q: q||'' });
});

router.post('/users/:id/toggle', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (user) await user.update({ is_active: !user.is_active });
  res.json({ success: true, is_active: user ? user.is_active : false });
});

router.post('/users/:id/role', async (req, res) => {
  const { role } = req.body;
  if (!['user','admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  await User.update({ role }, { where: { id: req.params.id } });
  res.json({ success: true });
});

// ── CHANNELS ──────────────────────────────────────────────────────
router.get('/channels', async (req, res) => {
  const channels = await Channel.findAll();
  res.render('admin/channels', { title: 'Manage Channels', activePage: 'admin', layout: 'layouts/admin', pageCSS: 'admin', channels });
});

router.post('/channels', async (req, res) => {
  const { name, accent_color, website_url } = req.body;
  await Channel.create({ name, accent_color: accent_color||'#e8267a', website_url });
  req.session.flash = { type: 'success', message: 'Channel add ho gaya!' };
  res.redirect('/admin/channels');
});

router.post('/channels/:id', async (req, res) => {
  const { name, accent_color, website_url, _method } = req.body;
  if (_method === 'DELETE') {
    await Channel.destroy({ where: { id: req.params.id } });
    req.session.flash = { type: 'success', message: 'Channel delete ho gaya.' };
    return res.redirect('/admin/channels');
  }
  await Channel.update({ name, accent_color, website_url }, { where: { id: req.params.id } });
  req.session.flash = { type: 'success', message: 'Channel update ho gaya!' };
  res.redirect('/admin/channels');
});

module.exports = router;
