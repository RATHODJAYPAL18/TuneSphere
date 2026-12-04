const mongoose = require("mongoose");

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    artist: {
      type: String,
      required: true,
      trim: true
    },

    album: {
      type: String,
      default: "Single"
    },

    coverImage: {
      type: String,
      default: ""
    },

    audioUrl: {
      type: String,
      required: true
    },

    duration: {
      type: Number,
      default: 0
    },

    genre: {
      type: String,
      default: "Other"
    },

    categories: {
      type: [String],
      enum: [
        "Love Songs",
        "Religious / Devotional",
        "Breakup / Sad Songs",
        "Rap / Hip-Hop",
        "Workout / Motivation",
        "Chill / Lo-fi",
        "Party / Dance",
        "Romantic Classics"
      ],
      default: []
    },

    language: {
      type: String,
      enum: [
        "Hindi",
        "Gujarati",
        "English",
        "Punjabi",
        "Sanskrit"
      ]
    },

    isPublished: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Song", songSchema);