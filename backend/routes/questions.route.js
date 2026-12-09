const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { authenticateUser } = require('../middlewares/auth');
const Question = require('../models/question.model');

router.get('/:questionId', authenticateUser, async (req, res) => {
  try{
    const questionId = req.params?.questionId;

    if(!mongoose.Types.ObjectId.isValid(questionId)){
      throw new Error('Question ID is required');
    }
    
    const questionExists = await Question.findById(questionId);

    if(!questionExists){
      throw new Error('Question not found');
    }

    const question = await Question.findById(questionId).populate('askedBy', 'name email').populate('answers.answeredBy', 'username email');

    // const questionData = question

    res.status(200).json({message:'Question fetched successfully!', data: question});

  }catch(err){
    res.status(400).json({message:err.message});
  }
})

router.post('/create', authenticateUser, async (req, res) => {
  try{
    const requiredFields = ['questionTitle','questionDescription',"questionTags"];

    Object.keys(req.body).forEach((key)=>{
      if(!requiredFields.includes(key)){
        throw new Error(`Invalid field: ${key}`);
      }
    });

    const data = {
      "askedBy": req.user.userId,
      "questionTitle": req.body.questionTitle,
      "questionDescription": req.body?.questionDescription,
      "questionTags": req.body?.questionTags || []
    }
    
    const question = new Question(data);
    const savedQuestion = await question.save();

    res.status(200).json({message:'Question created successfully!', data: savedQuestion});

  }catch(err){
    res.status(400).json({message:err.message});
  }
});

router.delete('/:questionId',authenticateUser, async (req, res) => {
  try{
    const questionId = req.params?.questionId;

    if(!mongoose.Types.ObjectId.isValid(questionId)){
      throw new Error('Question ID is required');
    }
    
    const questionExists = await Question.findById(questionId);

    if(!questionExists){
      throw new Error('Question not found');
    }

    if(questionExists.askedBy.toString() !== req.user.userId){
      throw new Error('You are not authorized to delete this question');
    }

    await Question.findByIdAndDelete(questionId);

    res.status(200).json({message:'Question deleted successfully!'});

  }catch(err){
    res.status(400).json({message:err.message});
  }
})

router.patch('/:questionId', authenticateUser, async (req, res) => {
  try{
    const questionId = req.params?.questionId;

    if(!mongoose.Types.ObjectId.isValid(questionId)){
      throw new Error('Question ID is required');
    }
    
    const questionExists = await Question.findById(questionId);

    if(!questionExists){
      throw new Error('Question not found');
    }

    if(questionExists.askedBy.toString() !== req.user.userId){
      throw new Error('You are not authorized to update this question');
    }

    const updatedData = {
      "questionTitle": req.body?.questionTitle || questionExists.questionTitle,
      "questionDescription": req.body?.questionDescription || questionExists.questionDescription,
      "questionTags": req.body?.questionTags || questionExists.questionTags
    }

    const updatedQuestion = await Question.findByIdAndUpdate(questionId, updatedData, {new: true});

    res.status(200).json({message:'Question updated successfully!', data: updatedQuestion});

  }catch(err){
    res.status(400).json({message:err.message});
  }
});

router.get('/:questionId/:vote',authenticateUser, async (req, res) => {
  try{
    const questionId = req.params?.questionId;
    const voteType = req.params?.vote;

    if(!mongoose.Types.ObjectId.isValid(questionId) || !voteType){
      throw new Error('Question ID and Vote type are required');
    }

    const questionExists = await Question.findById(questionId);

    if(!questionExists){
      throw new Error('Question not found');
    }

    if(voteType === 'upvote'){
      questionExists.vote += 1;
    }else if(voteType === 'downvote'){
      questionExists.vote -= 1;
    }else{
      throw new Error('Invalid vote type');
    }

    await questionExists.save();

    res.status(200).json({message:'Vote updated successfully!', data: questionExists});

  }catch(err){
    res.status(400).json({message:err.message});
  }
})

router.use("/",(req,res)=>{
  res.status(404).json({message:"Route not found"});
})

module.exports = router;