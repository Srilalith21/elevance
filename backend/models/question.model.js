const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
    answeredBy:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    answerDescription:{
      type: String,
      required: true
    }
  },{timestamps: true}
);

const questionSchema = new mongoose.Schema({
    askedBy:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    questionTitle:{
      type: String,
      required: true
    },
    questionDescription:{
      type: String,
      required: true
    },
    answers:[answerSchema],
    questionTags:{
      type: [String]
    }
  },{timestamps: true}
)

module.exports = mongoose.model('Question', questionSchema);