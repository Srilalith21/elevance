const jsonwebtoken = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const User = require('../models/user.model');

const loginController = (req, res) => {
  // Handle authentication logic here
  res.send('Authentication successful');
};

const signUpController = async (req,res)=>{

  try{
    const {userName,email,password,age} = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    if(!hashedPassword){
      throw new Error('Password hashing failed');
    }
    const existingUser = await User.findOne({ email });
    if(existingUser){
      return res.status(400).json({ error: 'Email already exists' });
    }
    const user = new User({
      name:userName,
      email:email,
      password: hashedPassword,
      age
    });
    const savedUser = await user.save();
    if(!savedUser){
      throw new Error('User not saved');
    }
    res.status(201).json({
      message: 'User registered successfully',
      user: savedUser
    });
  }catch(err){
    console.error('Error during signup:', err);
    res.status(500).send('Internal Server Error',err.message);
  }
}

const logoutController = (req, res) => {
  // Handle logout logic here
  res.send('Logout successful');
}

const controllers = {
  loginController,
  signUpController,
  logoutController
}

module.exports = controllers;