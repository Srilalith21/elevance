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
  }
},{timestamps: true});

const User = mongoose.model('User', userSchema);

userSchema.methods.bcryptPassword = (password)=>{
  const user = this;
  const hassedPassword = bcrypt.hash(password,100);
  if(!hassedPassword){
    throw new Error('Password hashing failed');
  } 
  return hassedPassword;
}


module.exports = User;