const express = require("express");
const router = express.Router();

const cloudinary = require("../config/cloudinary");
const upload = require("../middleware/upload");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const uploadToCloudinary = (file, folder, resourceType) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    stream.end(file.buffer);
  });
};

router.post(
  "/",
  protect,
  adminOnly,
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      if (!req.files?.audio || !req.files?.cover) {
        return res.status(400).json({
          success: false,
          message: "Both audio and cover image are required.",
        });
      }

      const audioResult = await uploadToCloudinary(
        req.files.audio[0],
        "TuneSphere/audio",
        "video"
      );

      const coverResult = await uploadToCloudinary(
        req.files.cover[0],
        "TuneSphere/covers",
        "image"
      );

      res.status(200).json({
        success: true,
        message: "Files uploaded successfully.",
        audioUrl: audioResult.secure_url,
        coverImage: coverResult.secure_url,
      });
    } catch (error) {
      console.error("Upload error:", error);

      res.status(500).json({
        success: false,
        message: "File upload failed.",
      });
    }
  }
);

module.exports = router;
