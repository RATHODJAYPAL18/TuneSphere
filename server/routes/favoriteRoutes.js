const express = require("express");
const mongoose = require("mongoose");

const Favorite = require("../models/Favorite");
const Song = require("../models/Song");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// ALL FAVORITE ROUTES REQUIRE LOGIN
router.use(protect);

// GET USER FAVORITES
router.get("/", async (req, res) => {
    try {
        const favorites = await Favorite.find({
            user: req.user._id
        })
            .populate({
                path: "song",
                match: { isPublished: true }
            })
            .sort({ createdAt: -1 });

        const songs = favorites
            .filter(item => item.song)
            .map(item => item.song);

        res.status(200).json({
            success: true,
            count: songs.length,
            data: songs
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve favorites"
        });
    }
});

// ADD FAVORITE
router.post("/:songId", async (req, res) => {
    try {
        const { songId } = req.params;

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

        await Favorite.updateOne(
            {
                user: req.user._id,
                song: songId
            },
            {
                $setOnInsert: {
                    user: req.user._id,
                    song: songId
                }
            },
            {
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Song added to favorites"
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(200).json({
                success: true,
                message: "Song already in favorites"
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to add favorite"
        });
    }
});

// REMOVE FAVORITE
router.delete("/:songId", async (req, res) => {
    try {
        const { songId } = req.params;

        if (!mongoose.isValidObjectId(songId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        await Favorite.deleteOne({
            user: req.user._id,
            song: songId
        });

        res.status(200).json({
            success: true,
            message: "Song removed from favorites"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to remove favorite"
        });
    }
});

module.exports = router;
