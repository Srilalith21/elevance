const express = require('express');
const router = express.Router();
const Question = require('../models/question.model');
const { authenticateUser } = require('../middlewares/auth');

router.get('/',authenticateUser ,(req, res) => {
  res.status(200).json({message:'Answer route is working!'});
})

router.post('/:questionId', authenticateUser, async (req, res) => {
  try{
    const questionId = req.params?.questionId;
    const answer = req.body?.answer;

    if(!questionId || !answer){
      throw new Error('Question ID and Answer are required');
    }

    const question = await Question.findById(questionId);

    if(!question){
      throw new Error('Question not found');
    }

    // Create a new answer object
    const newAnswer = {
      answeredBy: req.user.userId,
      answerDescription: answer
    };

    // Add the new answer to the question's answers array
    question.answers.push(newAnswer);
    await question.save();

    res.status(200).json({message:'Answer added successfully!', data: question});

  }catch(err){
    res.status(400).json({message:err.message});
  }
});

module.exports = router;