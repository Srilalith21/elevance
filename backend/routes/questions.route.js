const express = require("express");
const mongoose = require("mongoose");
const { authenticateUser } = require("../middlewares/auth");
const Question = require("../models/question.model");
const { awardCoins } = require("../utils/coins");

const router = express.Router();

const serializeQuestion = (question, userId) => {
  const data = question.toObject({ flattenMaps: true });
  data.userVote = question.voters?.get(userId.toString()) || null;
  delete data.voters;
  return data;
};

async function updateVote(req, res, voteType) {
  try {
    const { questionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }
    if (!["upvote", "downvote"].includes(voteType)) {
      return res.status(400).json({ message: "Invalid vote type" });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    const userId = req.user.userId.toString();
    if (!question.voters) {
      question.voters = new Map();
    }
    const currentVote = question.voters.get(userId) || null;
    const nextVote = currentVote === voteType ? null : voteType;

    if (currentVote) {
      question.vote += currentVote === "upvote" ? -1 : 1;
    }
    if (nextVote) {
      question.vote += nextVote === "upvote" ? 1 : -1;
      question.voters.set(userId, nextVote);
    } else {
      question.voters.delete(userId);
    }

    await question.save();
    await question.populate("askedBy", "name");
    await question.populate("answers.answeredBy", "name");
    return res.status(200).json({
      message: "Vote updated successfully",
      data: serializeQuestion(question, req.user.userId),
    });
  } catch (error) {
    console.error("Unable to update question vote:", error);
    return res.status(500).json({ message: "Unable to update vote" });
  }
}

router.get("/", authenticateUser, async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const requestedLimit = Number.parseInt(req.query.limit, 10) || 20;
    if (page < 1 || requestedLimit < 1) {
      return res.status(400).json({ message: "Page and limit must be positive" });
    }
    const limit = Math.min(requestedLimit, 50);
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const filter = {};

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      filter.$or = [
        { questionTitle: searchRegex },
        { questionDescription: searchRegex },
        { questionTags: searchRegex },
      ];
    }
    if (req.query.filter === "unanswered") {
      filter.answers = { $size: 0 };
    }

    const sort = req.query.sort === "votes" ? { vote: -1, createdAt: -1 } : { createdAt: -1 };
    const [questions, total] = await Promise.all([
      Question.find(filter)
        .populate("askedBy", "name")
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      Question.countDocuments(filter),
    ]);

    res.status(200).json({
      data: questions.map((question) =>
        serializeQuestion(question, req.user.userId),
      ),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Unable to load questions:", error);
    res.status(500).json({ message: "Unable to load questions" });
  }
});

router.post("/create", authenticateUser, async (req, res) => {
  try {
    const body = req.body || {};
    const allowedFields = ["questionTitle", "questionDescription", "questionTags"];
    const invalidField = Object.keys(body).find(
      (field) => !allowedFields.includes(field),
    );
    if (invalidField) {
      return res.status(400).json({ message: `Invalid field: ${invalidField}` });
    }

    const questionTitle =
      typeof body.questionTitle === "string"
        ? body.questionTitle.trim()
        : "";
    const questionDescription =
      typeof body.questionDescription === "string"
        ? body.questionDescription.trim()
        : "";
    const questionTags = body.questionTags ?? [];

    if (!questionTitle || !questionDescription) {
      return res
        .status(400)
        .json({ message: "Question title and description are required" });
    }
    if (
      !Array.isArray(questionTags) ||
      questionTags.some((tag) => typeof tag !== "string")
    ) {
      return res.status(400).json({ message: "Question tags must be an array of strings" });
    }

    const question = await Question.create({
      askedBy: req.user.userId,
      questionTitle,
      questionDescription,
      questionTags: [...new Set(questionTags.map((tag) => tag.trim()).filter(Boolean))],
    });
    const coinPoints = await awardCoins(req.user.userId, 2);
    await question.populate("askedBy", "name");

    res.status(201).json({
      message: "Question created successfully",
      data: serializeQuestion(question, req.user.userId),
      coinPoints,
    });
  } catch (error) {
    console.error("Unable to create question:", error);
    res.status(500).json({ message: "Unable to create question" });
  }
});

router.post("/:questionId/vote", authenticateUser, async (req, res) => {
  return updateVote(req, res, req.body?.vote);
});

router.get("/:questionId", authenticateUser, async (req, res) => {
  try {
    const { questionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const question = await Question.findById(questionId)
      .populate("askedBy", "name")
      .populate("answers.answeredBy", "name");
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.status(200).json({
      message: "Question fetched successfully",
      data: serializeQuestion(question, req.user.userId),
    });
  } catch (error) {
    console.error("Unable to load question:", error);
    res.status(500).json({ message: "Unable to load question" });
  }
});

router.delete("/:questionId", authenticateUser, async (req, res) => {
  try {
    const { questionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }
    if (question.askedBy.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ message: "You cannot delete this question" });
    }

    await question.deleteOne();
    res.status(200).json({ message: "Question deleted successfully" });
  } catch (error) {
    console.error("Unable to delete question:", error);
    res.status(500).json({ message: "Unable to delete question" });
  }
});

router.patch("/:questionId", authenticateUser, async (req, res) => {
  try {
    const body = req.body || {};
    const { questionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }
    if (question.askedBy.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ message: "You cannot update this question" });
    }

    const allowedFields = ["questionTitle", "questionDescription", "questionTags"];
    const invalidField = Object.keys(body).find(
      (field) => !allowedFields.includes(field),
    );
    if (invalidField) {
      return res.status(400).json({ message: `Invalid field: ${invalidField}` });
    }
    if (
      body.questionTags !== undefined &&
      (!Array.isArray(body.questionTags) ||
        body.questionTags.some((tag) => typeof tag !== "string"))
    ) {
      return res.status(400).json({ message: "Question tags must be an array of strings" });
    }

    if (typeof body.questionTitle === "string") {
      if (!body.questionTitle.trim()) {
        return res.status(400).json({ message: "Question title cannot be empty" });
      }
      question.questionTitle = body.questionTitle.trim();
    }
    if (typeof body.questionDescription === "string") {
      if (!body.questionDescription.trim()) {
        return res.status(400).json({ message: "Question details cannot be empty" });
      }
      question.questionDescription = body.questionDescription.trim();
    }
    if (body.questionTags) {
      question.questionTags = [
        ...new Set(body.questionTags.map((tag) => tag.trim()).filter(Boolean)),
      ];
    }
    await question.save();
    await question.populate("askedBy", "name");
    await question.populate("answers.answeredBy", "name");

    res.status(200).json({
      message: "Question updated successfully",
      data: serializeQuestion(question, req.user.userId),
    });
  } catch (error) {
    console.error("Unable to update question:", error);
    res.status(500).json({ message: "Unable to update question" });
  }
});

router.get("/:questionId/:vote", authenticateUser, async (req, res) => {
  return updateVote(req, res, req.params.vote);
});

router.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

module.exports = router;
