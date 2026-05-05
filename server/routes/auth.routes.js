const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const NotificationPreferences = require('../models/NotificationPreferences');
const ResetToken = require('../models/ResetToken');

const router = express.Router();

const generateTokens = (user) => {
  const payload = {
    id: user._id,
    name: user.name,
    role: user.role,
    followedTeams: user.followedTeams
  };

  const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
  
  return { accessToken, refreshToken, payload };
};

const setAuthCookies = (res, accessToken, refreshToken, payload) => {
  res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.cookie('user_info', JSON.stringify(payload), { secure: true, sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000 });
};

// Signup
router.post('/signup', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Invalid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[\W_]/).withMessage('Password must contain a special character')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, password } = req.body;
    
    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    
    const user = await User.create({ name, email: email.toLowerCase(), passwordHash });
    await NotificationPreferences.create({ user: user._id });

    const { accessToken, refreshToken, payload } = generateTokens(user);
    setAuthCookies(res, accessToken, refreshToken, payload);

    res.status(201).json({ message: 'User created successfully', user: payload });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    user.lastLogin = Date.now();
    await user.save();

    const { accessToken, refreshToken, payload } = generateTokens(user);
    setAuthCookies(res, accessToken, refreshToken, payload);

    res.json({ message: 'Login successful', user: payload });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.clearCookie('user_info');
  res.json({ message: 'Logged out' });
});

// Refresh
router.post('/refresh', async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: 'No refresh token' });

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) return res.status(401).json({ error: 'Invalid user' });

    const payload = {
      id: user._id,
      name: user.name,
      role: user.role,
      followedTeams: user.followedTeams
    };
    
    const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
    res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 15 * 60 * 1000 });
    
    res.json({ message: 'Token refreshed' });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      
      await ResetToken.create({
        user: user._id,
        tokenHash,
        expiresAt: Date.now() + 15 * 60 * 1000
      });
      
      // TODO: send email via Nodemailer
      console.log(`Reset token for ${email}: ${rawToken}`); 
    }
    
    // Always return same response
    res.json({ message: 'If an account exists with that email, a reset link has been sent.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Reset Password
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const resetRecord = await ResetToken.findOne({ 
      tokenHash, 
      used: false, 
      expiresAt: { $gt: Date.now() } 
    });
    
    if (!resetRecord) return res.status(400).json({ error: 'Invalid or expired token' });
    
    const user = await User.findById(resetRecord.user);
    if (!user) return res.status(400).json({ error: 'Invalid user' });

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();
    
    resetRecord.used = true;
    await resetRecord.save();
    
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
