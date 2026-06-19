const express = require('express');
const Playlist = require('../models/Playlist');
const Song = require('../models/Song');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  const { name, description, image, songIds = [] } = req.body;

  const playlist = await Playlist.create({
    name,
    description,
    image,
    songs: songIds,
    owner: req.user._id,
  });

  
  req.user.playlists.push(playlist._id);
  await req.user.save();

  res.status(201).json(playlist);
});

router.get('/', protect, async (req, res) => {
  const playlists = await Playlist.find({ owner: req.user._id }).populate('songs');
  res.json(playlists);
});

router.put('/:id', protect, async (req, res) => {
  const playlist = await Playlist.findById(req.params.id);
  if (!playlist || playlist.owner.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: 'Playlist not found' });
  }

  playlist.name = req.body.name || playlist.name;
  playlist.description = req.body.description || playlist.description;
  playlist.image = req.body.image || playlist.image;
  if (req.body.songIds) playlist.songs = req.body.songIds;

  const updatedPlaylist = await playlist.save();
  res.json(updatedPlaylist);
});

router.delete('/:id', protect, async (req, res) => {
  const playlist = await Playlist.findById(req.params.id);
  if (!playlist || playlist.owner.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: 'Playlist not found' });
  }

  await playlist.remove();
  req.user.playlists = req.user.playlists.filter(
    (id) => id.toString() !== req.params.id
  );
  await req.user.save();

  res.json({ message: 'Playlist removed' });
});

module.exports = router;
