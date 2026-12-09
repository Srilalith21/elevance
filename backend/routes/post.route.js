const express = require("express");
const { authenticateUser } = require("../middlewares/auth");
const Post = require("../models/post.model");
const upload = require("../utils/storage");
const router = express.Router();

router.post("/create", upload.single("image"), async (req, res) => {
  try {
    // verifications
    const { description } = req.body;
    const image = req.file ? req.file.buffer.toString("base64") : null;
    if (!description || !req.file) {
      return res
        .status(400)
        .json({ message: "Description and image are required" });
    }
    if (!image) {
      return res.status(400).json({ message: "Image is required" });
    }
    const post = new Post({
      description: req.body.description,
      image: image,
    });
    await post.save();
    res.status(201).json({ message: "Post created successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.all("/", (req, res) => {
  res.status(404).json({ message: "Not Found" });
});

module.exports = router;
