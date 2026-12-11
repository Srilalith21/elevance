const express = require("express");
const mongoose = require("mongoose");
const { authenticateUser } = require("../middlewares/auth");
const Post = require("../models/post.model");
const upload = require("../utils/storage");
const { awardCoins } = require("../utils/coins");
const router = express.Router();

async function updateReaction(req, res, reaction) {
  try {
    const { postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid Post ID" });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    if (!post.reactions) {
      post.reactions = new Map([
        ["like", 0],
        ["dislike", 0],
      ]);
    }

    const userId = req.user.userId.toString();
    if (!post.userReactions) {
      post.userReactions = new Map();
    }
    const currentReaction = post.userReactions.get(userId) || null;
    const nextReaction = currentReaction === reaction ? null : reaction;

    if (currentReaction) {
      const currentCount = post.reactions.get(currentReaction) || 0;
      post.reactions.set(currentReaction, Math.max(0, currentCount - 1));
    }
    if (nextReaction) {
      const nextCount = post.reactions.get(nextReaction) || 0;
      post.reactions.set(nextReaction, nextCount + 1);
      post.userReactions.set(userId, nextReaction);
    } else {
      post.userReactions.delete(userId);
    }

    await post.save();
    return res.status(200).json({
      message: nextReaction ? "Reaction saved" : "Reaction removed",
      data: {
        reactions: Object.fromEntries(post.reactions),
        userReaction: nextReaction,
      },
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
}

router.post(
  "/create",
  authenticateUser,
  upload.single("image"),
  async (req, res) => {
    try {
      const { description } = req.body;
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({ message: "Description is required" });
      }
      if (req.file && !req.file.mimetype.startsWith("image/")) {
        return res.status(400).json({ message: "Uploaded file must be an image" });
      }

      const image = req.file
        ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
        : null;
      const post = new Post({
        postedBy: req.user.userId,
        description: description.trim(),
        image: image || null,
      });
      await post.save();
      const coinPoints = await awardCoins(req.user.userId, 10);
      res.status(201).json({
        message: "Post created successfully",
        data: post,
        coinPoints,
      });
    } catch (err) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: err.message });
    }
  },
);

router.post("/:postId/reaction", authenticateUser, async (req, res) => {
  const reaction = req.body?.reaction;
  if (!["like", "dislike"].includes(reaction)) {
    return res
      .status(400)
      .json({ message: 'Reaction must be either "like" or "dislike"' });
  }
  return updateReaction(req, res, reaction);
});

router.get("/like/:postId", authenticateUser, async (req, res) => {
  return updateReaction(req, res, "like");
});

router.get("/dislike/:postId", authenticateUser, async (req, res) => {
  return updateReaction(req, res, "dislike");
});

router.post("/:postId/share", authenticateUser, async (req, res) => {
  try {
    const { postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid Post ID" });
    }

    const post = await Post.findByIdAndUpdate(
      postId,
      { $inc: { shares: 1 } },
      { new: true },
    );
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    return res.status(200).json({ message: "Post shared", data: { shares: post.shares } });
  } catch (err) {
    return res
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
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    if (
      !post.postedBy ||
      post.postedBy.toString() !== req.user.userId.toString()
    ) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this post" });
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
    const comment =
      typeof req.body?.comment === "string" ? req.body.comment.trim() : "";
    if (!comment) {
      return res.status(400).json({ message: "Comment is required" });
    }
    post.comments.push({
      comment,
      user: req.user.userId,
    });
    await post.save();
    res.status(201).json({
      message: "Comment added successfully",
      data: {
        comment: post.comments[post.comments.length - 1],
        commentsCount: post.comments.length,
      },
    });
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
