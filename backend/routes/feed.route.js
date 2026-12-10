const express = require("express");
const Post = require("../models/post.model");
const { authenticateUser } = require("../middlewares/auth");

const router = express.Router();

router.get("/:page", authenticateUser, async (req, res) => {
  try {
    const page = parseInt(req.params.page) || 1;

    if (page < 1) {
      return res
        .status(400)
        .json({ message: "Page number must be greater than 0" });
    }
    // add paginations

    let limit = 10;

    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .populate("postedBy", "name")
      .populate("comments.user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const feed = posts.map((post) => {
      const postData = post.toObject({ flattenMaps: true });
      postData.userReaction =
        post.userReactions?.get(req.user.userId.toString()) || null;
      delete postData.userReactions;
      return postData;
    });

    res.status(200).json(feed);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

module.exports = router;
