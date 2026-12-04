const express = require("express");
const mongoose = require("mongoose");

const Playlist = require("../models/Playlist");
const Song = require("../models/Song");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

const populateSongs = {
    path: "songs",
    match: { isPublished: true }
};

// VALIDATE PLAYLIST ID
router.param("id", (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid playlist ID"
        });
    }

    next();
});

// GET ALL USER PLAYLISTS
router.get("/", async (req, res) => {
    try {
        const playlists = await Playlist.find({
            user: req.user._id
        })
            .populate(populateSongs)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: playlists
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load playlists"
        });
    }
});

// CREATE PLAYLIST
router.post("/", async (req, res) => {
    try {
        const name = req.body?.name;

        if (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Playlist name must contain 2 to 50 characters"
            });
        }

        const playlist = await Playlist.create({
            user: req.user._id,
            name: name.trim(),
            songs: []
        });

        res.status(201).json({
            success: true,
            message: "Playlist created",
            data: playlist
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to create playlist"
        });
    }
});

// ADD SONG TO PLAYLIST
router.post("/:id/songs", async (req, res) => {
    try {
        const songId = req.body?.songId;

        if (!mongoose.isValidObjectId(songId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const song = await Song.findOne({
            _id: songId,
            isPublished: true
        });

        if (!song) {
            return res.status(404).json({
                success: false,
                message: "Song not found"
            });
        }

        const playlist = await Playlist.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $addToSet: { songs: songId }
            },
            {
                returnDocument: "after"
            }
        ).populate(populateSongs);

        if (!playlist) {
            return res.status(404).json({
                success: false,
                message: "Playlist not found"
            });
        }

        res.json({
            success: true,
            message: "Song added to playlist",
            data: playlist
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to add song"
        });
    }
});

// REMOVE SONG FROM PLAYLIST
router.delete("/:id/songs/:songId", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.songId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const playlist = await Playlist.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $pull: { songs: req.params.songId }
            },
            {
                returnDocument: "after"
            }
        ).populate(populateSongs);

        if (!playlist) {
            return res.status(404).json({
                success: false,
                message: "Playlist not found"
            });
        }

        res.json({
            success: true,
            message: "Song removed",
            data: playlist
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to remove song"
        });
    }
});

// DELETE PLAYLIST
router.delete("/:id", async (req, res) => {
    try {
        const playlist = await Playlist.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!playlist) {
            return res.status(404).json({
                success: false,
                message: "Playlist not found"
            });
        }

        res.json({
            success: true,
            message: "Playlist deleted"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to delete playlist"
        });
    }
});

module.exports = router;
