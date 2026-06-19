const express = require('express');
const axios = require('axios');
const Song = require('../models/Song');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/trending', protect, async (req, res) => {
  const trending = await Song.find({ isTrending: true }).limit(12);
  res.json(trending);
});

router.get('/recommended', protect, async (req, res) => {
  const recommended = await Song.find({ isRecommended: true }).limit(12);
  res.json(recommended);
});

router.get('/search', protect, async (req, res) => {
  const { q } = req.query;
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!q) {
    return res.status(400).json({ message: 'Search query is required' });
  }

  const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
    params: {
      key: apiKey,
      q,
      part: 'snippet',
      type: 'video',
      maxResults: 12,
    },
  });

  const songs = response.data.items.map((item) => ({
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    cover: item.snippet.thumbnails.high.url,
    youtubeId: item.id.videoId,
  }));

  if (req.body.saveHistory !== false) {
    const user = req.user;
    user.searchHistory = [q, ...new Set([q, ...user.searchHistory])].slice(0, 10);
    await user.save();
  }

  res.json(songs);
});

router.post('/like/:id', protect, async (req, res) => {
  const song = await Song.findById(req.params.id);
  if (!song) {
    return res.status(404).json({ message: 'Song not found' });
  }

  const user = req.user;
  if (!user.likedSongs.includes(song._id)) {
    user.likedSongs.push(song._id);
    await user.save();
  }

  res.json({ message: 'Song liked' });
});

router.get('/liked', protect, async (req, res) => {
  const user = await req.user.populate('likedSongs');
  res.json(user.likedSongs);
});

router.get('/recent', protect, async (req, res) => {
  const user = await req.user.populate('recentlyPlayed');
  res.json(user.recentlyPlayed.slice(-12));
});

module.exports = router;
