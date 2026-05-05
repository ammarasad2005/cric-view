'use strict';
const express  = require('express');
const bcrypt   = require('bcrypt');
const crypto   = require('crypto');
const { body, validationResult } = require('express-validator');
const { User, PasswordResetToken } = require('../models');
const emailService = require('../services/email.service');
const router = express.Router();

// Redirect if already logged in
function redirectIfAuth(req, res, next) {
  if (req.session && req.session.user) return res.redirect('/');
  next();
}

// ── GET /auth/login
router.get('/login', redirectIfAuth, (req, res) => {
  res.render('login', { title: 'Login', layout: 'layouts/auth', activePage: '', errors: {}, old: {}, pageCSS: 'auth' });
});

// ── POST /auth/login
router.post('/login', redirectIfAuth, [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  const errors = validationResult(req);
  const errMap = errors.array().reduce((a, e) => { a[e.path] = e.msg; return a; }, {});
  if (!errors.isEmpty()) {
    return res.render('login', { title: 'Login', activePage: '', errors: errMap, old: req.body, pageCSS: 'auth' });
  }
  const { email, password, remember_me } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user || !user.is_active || !(await bcrypt.compare(password, user.password_hash))) {
      return res.render('login', { title: 'Login', activePage: '', errors: { form: 'Galat email ya password. Dobara try karo.' }, old: req.body, pageCSS: 'auth' });
    }
    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    if (remember_me) req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
    const redirect = req.query.redirect || '/';
    res.redirect(redirect);
  } catch (err) {
    console.error(err);
    res.render('login', { title: 'Login', activePage: '', errors: { form: 'Server error. Try again.' }, old: req.body, pageCSS: 'auth' });
  }
});

// ── GET /auth/signup
router.get('/signup', redirectIfAuth, (req, res) => {
  res.render('signup', { title: 'Create Account', activePage: '', errors: {}, old: {}, pageCSS: 'auth' });
});

// ── POST /auth/signup
router.post('/signup', redirectIfAuth, [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number'),
  body('confirm_password').custom((val, { req }) => {
    if (val !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
], async (req, res) => {
  const errors = validationResult(req);
  const errMap = errors.array().reduce((a, e) => { a[e.path] = e.msg; return a; }, {});
  if (!errors.isEmpty()) {
    return res.render('signup', { title: 'Create Account', activePage: '', errors: errMap, old: req.body, pageCSS: 'auth' });
  }
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.render('signup', { title: 'Create Account', activePage: '', errors: { email: 'Yeh email pehle se registered hai.' }, old: req.body, pageCSS: 'auth' });
    }
    const password_hash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password_hash });
    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    req.session.flash = { type: 'success', message: `Welcome to DramaGhar, ${name}! 🎬` };
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('signup', { title: 'Create Account', activePage: '', errors: { form: 'Server error. Try again.' }, old: req.body, pageCSS: 'auth' });
  }
});

// ── POST /auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => { res.clearCookie('connect.sid'); res.redirect('/'); });
});

// ── GET /auth/reset-password
router.get('/reset-password', redirectIfAuth, (req, res) => {
  res.render('reset-password', { title: 'Reset Password', activePage: '', errors: {}, old: {}, token: null, done: false, pageCSS: 'auth' });
});

// ── POST /auth/reset-password (send email)
router.post('/reset-password', redirectIfAuth, [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
], async (req, res) => {
  const done = () => res.render('reset-password', { title: 'Reset Password', activePage: '', errors: {}, old: {}, token: null, done: true, pageCSS: 'auth' });
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errMap = errors.array().reduce((a, e) => { a[e.path] = e.msg; return a; }, {});
    return res.render('reset-password', { title: 'Reset Password', activePage: '', errors: errMap, old: req.body, token: null, done: false, pageCSS: 'auth' });
  }
  try {
    const user = await User.findOne({ where: { email: req.body.email } });
    if (!user) return done(); // Always show same message (prevent enumeration)
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await PasswordResetToken.create({ user_id: user.id, token_hash: tokenHash, expires_at: expiresAt });
    const resetLink = `${process.env.BASE_URL}/auth/reset-password/${rawToken}`;
    await emailService.sendPasswordReset(user.email, user.name, resetLink);
    done();
  } catch (err) {
    console.error(err);
    done();
  }
});

// ── GET /auth/reset-password/:token
router.get('/reset-password/:token', redirectIfAuth, async (req, res) => {
  const tokenHash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const record = await PasswordResetToken.findOne({ where: { token_hash: tokenHash, used: false } });
  if (!record || new Date() > record.expires_at) {
    return res.render('reset-password', { title: 'Reset Password', activePage: '', errors: { form: 'Yeh link expire ho gaya ya invalid hai.' }, old: {}, token: null, done: false, pageCSS: 'auth' });
  }
  res.render('reset-password', { title: 'Reset Password', activePage: '', errors: {}, old: {}, token: req.params.token, done: false, pageCSS: 'auth' });
});

// ── POST /auth/reset-password/:token
router.post('/reset-password/:token', redirectIfAuth, [
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Must contain uppercase')
    .matches(/[0-9]/).withMessage('Must contain number'),
  body('confirm_password').custom((val, { req }) => {
    if (val !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errMap = errors.array().reduce((a, e) => { a[e.path] = e.msg; return a; }, {});
    return res.render('reset-password', { title: 'Reset Password', activePage: '', errors: errMap, old: req.body, token: req.params.token, done: false, pageCSS: 'auth' });
  }
  const tokenHash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const record = await PasswordResetToken.findOne({ where: { token_hash: tokenHash, used: false } });
  if (!record || new Date() > record.expires_at) {
    return res.render('reset-password', { title: 'Reset Password', activePage: '', errors: { form: 'Yeh link expire ho gaya.' }, old: {}, token: null, done: false, pageCSS: 'auth' });
  }
  const password_hash = await bcrypt.hash(req.body.password, 12);
  await User.update({ password_hash }, { where: { id: record.user_id } });
  await record.update({ used: true });
  req.session.flash = { type: 'success', message: 'Password reset ho gaya! Ab login karo.' };
  res.redirect('/auth/login');
});

module.exports = router;
