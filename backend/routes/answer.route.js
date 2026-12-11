const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Question = require('../models/question.model');
const { authenticateUser } = require('../middlewares/auth');
const { awardCoins } = require('../utils/coins');

router.get('/',authenticateUser ,(req, res) => {
  res.status(200).json({message:'Answer route is working!'});
})

router.post('/:questionId', authenticateUser, async (req, res) => {
  try{
    const questionId = req.params?.questionId;
    const answer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';

    if(!mongoose.Types.ObjectId.isValid(questionId) || !answer){
      return res.status(400).json({message:'Question ID and Answer are required'});
    }

    const question = await Question.findById(questionId);

    if(!question){
      return res.status(404).json({message:'Question not found'});
    }

    // Create a new answer object
    const newAnswer = {
      answeredBy: req.user.userId,
      answerDescription: answer
    };

    // Add the new answer to the question's answers array
    question.answers.push(newAnswer);
    await question.save();
    const coinPoints = await awardCoins(req.user.userId, 3);
    await question.populate('askedBy', 'name');
    await question.populate('answers.answeredBy', 'name');

    const data = question.toObject({ flattenMaps: true });
    data.userVote = question.voters?.get(req.user.userId.toString()) || null;
    delete data.voters;

    res.status(201).json({message:'Answer added successfully!', data, coinPoints});

  }catch(err){
    console.error('Unable to submit answer:', err);
    res.status(500).json({message:'Unable to submit answer'});
  }
});

module.exports = router;