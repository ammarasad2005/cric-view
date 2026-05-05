const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const User = require('../models/User');

const router = express.Router();

// GET /api/user/profile
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/user/teams
router.put('/teams', requireAuth, async (req, res) => {
  try {
    const { teamId, gender, action } = req.body;
    
    if (!teamId || !gender || !['follow', 'unfollow'].includes(action)) {
      return res.status(400).json({ error: 'Invalid request parameters' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (action === 'follow') {
      // Check if already followed
      const alreadyFollowed = user.followedTeams.some(t => t.teamId.toString() === teamId);
      if (!alreadyFollowed) {
        user.followedTeams.push({ teamId, gender });
      }
    } else if (action === 'unfollow') {
      user.followedTeams = user.followedTeams.filter(t => t.teamId.toString() !== teamId);
    }

    await user.save();

    res.json({ message: `Successfully ${action}ed team`, followedTeams: user.followedTeams });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
