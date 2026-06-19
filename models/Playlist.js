const mongoose = require('mongoose');

const playlistSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
    image: { type: String },
  },
  { timestamps: true }
);

const Playlist = mongoose.model('Playlist', playlistSchema);
module.exports = Playlist;
