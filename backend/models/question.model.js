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
    },
    vote:{
      type: Number,
      default: 0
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
    },
    vote:{
      type: Number,
      default: 0
    },
    voters: {
      type: Map,
      of: String,
      default: {},
    }
  },{timestamps: true}
)

module.exports = mongoose.model('Question', questionSchema);