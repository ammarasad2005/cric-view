'use strict';
const express = require('express');
const { Drama, Channel, Genre, Schedule, User, UserFollow } = require('../models');
const isAuthenticated = require('../middleware/auth.middleware');
const router = express.Router();

// All user routes require auth
router.use(isAuthenticated);

// GET /user/my-list
router.get('/my-list', async (req, res) => {
  const user = await User.findByPk(req.session.user.id, {
    include: [{
      model: Drama,
      as: 'followedDramas',
      include: [
        { model: Channel,  as: 'channel' },
        { model: Schedule, as: 'schedules' },
        { model: Genre,    as: 'genres' },
      ],
      through: { attributes: ['notify_minutes_before'] },
    }],
  });
  res.render('my-list', {
    title: 'My Drama List',
    activePage: 'mylist',
    pageCSS: 'my-list',
    pageJS: 'my-list',
    followed: user ? user.followedDramas : [],
  });
});

// POST /user/follow/:dramaId
router.post('/follow/:dramaId', async (req, res) => {
  const { dramaId } = req.params;
  const userId = req.session.user.id;
  const existing = await UserFollow.findOne({ where: { user_id: userId, drama_id: dramaId } });
  if (!existing) {
    await UserFollow.create({ user_id: userId, drama_id: dramaId });
    return res.json({ followed: true, message: 'Drama your list mein add ho gaya!' });
  }
  return res.json({ followed: true, message: 'Already following.' });
});

// DELETE /user/follow/:dramaId
router.delete('/follow/:dramaId', async (req, res) => {
  await UserFollow.destroy({ where: { user_id: req.session.user.id, drama_id: req.params.dramaId } });
  res.json({ followed: false, message: 'Unfollowed.' });
});

// PATCH /user/notify/:dramaId
router.patch('/notify/:dramaId', async (req, res) => {
  const mins = parseInt(req.body.minutes) || 30;
  await UserFollow.update(
    { notify_minutes_before: mins },
    { where: { user_id: req.session.user.id, drama_id: req.params.dramaId } }
  );
  res.json({ success: true });
});

// GET /user/profile
router.get('/profile', async (req, res) => {
  const user = await User.findByPk(req.session.user.id);
  res.render('profile', { title: 'My Profile', activePage: '', pageCSS: 'auth', errors: {}, profileUser: user });
});

// POST /user/profile
router.post('/profile', async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim().length < 2) {
    const user = await User.findByPk(req.session.user.id);
    return res.render('profile', { title: 'My Profile', activePage: '', pageCSS: 'auth', errors: { name: 'Name too short' }, profileUser: user });
  }
  await User.update({ name: name.trim() }, { where: { id: req.session.user.id } });
  req.session.user.name = name.trim();
  req.session.flash = { type: 'success', message: 'Profile updated!' };
  res.redirect('/user/profile');
});

module.exports = router;
