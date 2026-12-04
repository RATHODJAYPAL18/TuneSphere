const express = require("express");
const router = express.Router();

// IMPORT MODELS
const Song = require("../models/Song");
const User = require("../models/User");
const Playlist = require("../models/Playlist");

// AUTHENTICATION MIDDLEWARE
const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");


// ESCAPE SPECIAL CHARACTERS FOR SAFE REGEX SEARCHING

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// GET - ALL PUBLISHED SONGS, SEARCH AND FILTERING

router.get("/", async (req, res) => {
  try {

    const { search, category, language } = req.query;

    const filter = { isPublished: true };

    // Search by song title or artist
    if (typeof search === "string" && search.trim()) {

      const keyword = escapeRegex(search.trim());

      filter.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { artist: { $regex: keyword, $options: "i" } }
      ];
    }

    // Filter by category
    if (typeof category === "string" && category.trim()) {
      filter.categories = category.trim();
    }

    // Filter by language
    if (typeof language === "string" && language.trim()) {
      filter.language = language.trim();
    }

    const songs = await Song.find(filter).sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: songs.length,
      data: songs
    });

  } catch (error) {

    console.error("Fetch songs error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch songs"
    });

  }
});


// GET - ADMIN CATALOGUE AND DASHBOARD STATISTICS

router.get("/admin", protect, adminOnly, async (req, res) => {
  try {

    const [songs, totalUsers, totalPlaylists] =
      await Promise.all([
        Song.find().sort({ createdAt: -1 }),
        User.countDocuments(),
        Playlist.countDocuments()
      ]);

    const publishedSongs = songs.filter(
      song => song.isPublished === true
    ).length;

    const unpublishedSongs =
      songs.length - publishedSongs;

    res.status(200).json({
      success: true,

      stats: {
        totalSongs: songs.length,
        publishedSongs,
        unpublishedSongs,
        totalUsers,
        totalPlaylists
      },

      data: songs
    });

  } catch (error) {

    console.error("Admin catalogue error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard"
    });

  }
});


// POST - ADD A NEW SONG

router.post("/", protect, adminOnly, async (req, res) => {
  try {

    const {
      title,
      artist,
      album,
      coverImage,
      audioUrl,
      duration,
      genre,
      categories,
      language
    } = req.body;

    const newSong = await Song.create({
      title,
      artist,
      album,
      coverImage,
      audioUrl,
      duration,
      genre,
      categories,
      language
    });

    res.status(201).json({
      success: true,
      message: "Song added successfully",
      data: newSong
    });

  } catch (error) {

    res.status(400).json({
      success: false,
      message: error.message
    });

  }
});


// PUT - UPDATE AN EXISTING SONG

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {

    const allowedFields = [
      "title",
      "artist",
      "album",
      "coverImage",
      "audioUrl",
      "duration",
      "genre",
      "categories",
      "language",
      "isPublished"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const updatedSong = await Song.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!updatedSong) {
      return res.status(404).json({
        success: false,
        message: "Song not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Song updated successfully",
      data: updatedSong
    });

  } catch (error) {

    res.status(400).json({
      success: false,
      message: error.message
    });

  }
});


// DELETE - REMOVE A SONG

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {

    const deletedSong = await Song.findByIdAndDelete(
      req.params.id
    );

    if (!deletedSong) {
      return res.status(404).json({
        success: false,
        message: "Song not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Song deleted successfully"
    });

  } catch (error) {

    res.status(400).json({
      success: false,
      message: error.message
    });

  }
});


// EXPORT ROUTER

module.exports = router;