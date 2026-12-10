const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  comment: {
    type: String,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const postSchema = new mongoose.Schema(
  {
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    description: {
      type: String,
      required: true,
    },
    image: {
      type: String, // BASE64 encoded image string
    },
    comments: [
      {
        type: commentSchema,
        default: [],
      },
    ],
    reactions: {
      type: Map,
      of: Number,
      default: {
        like: 0,
        dislike: 0,
      },
    },
    userReactions: {
      type: Map,
      of: String,
      default: {},
    },
    shares: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

const Post = mongoose.model("Post", postSchema);

module.exports = Post;
