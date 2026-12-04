const mongoose = require("mongoose");

const playlistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        songs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Song"
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Playlist", playlistSchema);
