const mongoose = require('mongoose');

const songSchema = mongoose.Schema(
  {
    title: { type: String, required: true },
    artist: { type: String, required: true },
    cover: { type: String },
    youtubeId: { type: String, required: true },
    duration: { type: String },
    genre: { type: String },
    isTrending: { type: Boolean, default: false },
    isRecommended: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Song = mongoose.model('Song', songSchema);
module.exports = Song;
