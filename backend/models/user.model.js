const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcrypt')

const userSchema = new mongoose.Schema({
  name:{
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: (email)=>{
      if(!validator.isEmail(email)){
        throw new Error('Invalid email format');
      }
    }
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    default: 0,
    validate: (age)=>{
      if(age < 0){
        throw new Error('Age must be a positive number');
      }
    }
  },
  followers: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  following: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  questions:{
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Question',
    default: []
  },
  coinPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  lastLoginBonusAt: {
    type: Date,
    default: null
  },
  passwordResetCodeHash: {
    type: String,
    default: null
  },
  passwordResetExpiresAt: {
    type: Date,
    default: null
  },
  passwordResetAttempts: {
    type: Number,
    default: 0
  },
  passwordResetTokenHash: {
    type: String,
    default: null
  },
  passwordResetTokenExpiresAt: {
    type: Date,
    default: null
  },
  subscriptionPlan: {
    type: String,
    enum: ['free', 'base', 'standard', 'pro'],
    default: 'free'
  },
  subscriptionStatus: {
    type: String,
    enum: ['inactive', 'active'],
    default: 'inactive'
  },
  subscriptionStartedAt: {
    type: Date,
    default: null
  }
},{timestamps: true});


userSchema.methods.bcryptPassword = (password)=>{
  const user = this;
  const hassedPassword = bcrypt.hash(password,100);
  return hassedPassword;
}

userSchema.methods.comparePassword = async function(password){
  const user = this;
  const isMatch = await bcrypt.compare(password,user.password);
  return isMatch;
}


const User = mongoose.model('User', userSchema);
module.exports = User;