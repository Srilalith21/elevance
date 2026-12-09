const express = require("express");
const mongoose = require("mongoose");
const { authenticateUser } = require("../middlewares/auth");
const Post = require("../models/post.model");
const upload = require("../utils/storage");
const router = express.Router();

router.post(
  "/create",
  authenticateUser,
  upload.single("image"),
  async (req, res) => {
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
        postedBy: req.user.userId,
        description: req.body.description,
        image: image,
      });
      await post.save();
      res.status(201).json({ message: "Post created successfully" });
    } catch (err) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: err.message });
    }
  },
);
/**
 * BUG : the user can like a post multiple times, which is not the intended behavior.
 */
router.get("/like/:postId", authenticateUser, async (req, res) => {
  try {
    const { postId } = req.params || null;
    if (postId === null) {
      return res.status(400).json({ message: "Post ID is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid Post ID" });
    }
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    let value = post.reactions.get("like");
    if (value === undefined) {
      value = 0;
    }
    post.reactions.set("like", value + 1);
    await post.save();
    res.status(200).json({ message: "Post liked successfully", data: post });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

/**
 * BUG : the user can dislike a post multiple times, which is not the intended behavior.
 */
router.get("/dislike/:postId", authenticateUser, async (req, res) => {
  try {
    const { postId } = req.params || null;
    if (postId === null) {
      return res.status(400).json({ message: "Post ID is required" });
    }
    if (!mongoose.Post.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid Post ID" });
    }
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    let value = post.reactions.get("dislike");
    if (value === undefined) {
      value = 0;
    }
    post.reactions.set("dislike", value + 1);
    await post.save();
    res.status(200).json({ message: "Post disliked successfully", data: post });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

router.delete("/:postId", authenticateUser, async (req, res) => {
  try {
    const { postId } = req.params || null;
    if (postId === null) {
      return res.status(400).json({ message: "Post ID is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid Post ID" });
    }
    const post = await Post.findById(postId);
    // Authorize
    if (post.postedBy.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this post" });
    }
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    const deletedPost = await Post.findByIdAndDelete(postId);
    res
      .status(200)
      .json({ message: "Post deleted successfully", deletedPost: deletedPost });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

router.post("/comment/:postId", authenticateUser, async (req, res) => {
  try {
    const { postId } = req.params || null;
    if (postId === null) {
      return res.status(400).json({ message: "Post ID is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid Post ID" });
    }
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    const { comment } = req.body;
    if (!comment) {
      return res.status(400).json({ message: "Comment is required" });
    }
    post.comments.push({
      comment,
      user: req.user.userId,
    });
    await post.save();
    res.status(201).json({ message: "Comment added successfully", data: post });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

router.all("/", (req, res) => {
  res.status(404).json({ message: "Not Found" });
});

module.exports = router;
