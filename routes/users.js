const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('likedSongs recentlyPlayed playlists')
    .select('-password');
  res.json(user);
});

router.put('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.name = req.body.name || user.name;
  user.avatar = req.body.avatar || user.avatar;
  user.searchHistory = req.body.searchHistory || user.searchHistory;

  const updatedUser = await user.save();
  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    avatar: updatedUser.avatar,
    likedSongs: updatedUser.likedSongs,
    recentlyPlayed: updatedUser.recentlyPlayed,
    playlists: updatedUser.playlists,
    searchHistory: updatedUser.searchHistory,
  });
});

module.exports = router;
