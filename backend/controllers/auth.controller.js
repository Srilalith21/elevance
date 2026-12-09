const jsonwebtoken = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { generateToken, verifyToken } = require('../utils/jwt');
const { JWT_SECRET } = require('../config/env');

const User = require('../models/user.model');

const loginController = async (req, res) => {
  try {
    const [email, password] = req.loginData;

    const user = await User.findOne({ email });

    if(!user){
      throw new Error('Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if(!isMatch){
      throw new Error('Invalid email or password');
    }
    const token = generateToken({ userId: user._id }, JWT_SECRET, '1h');

    res.cookie('token', token, { httpOnly: true }); // 1 hour
    res.status(200).json({ message: 'Login successful'});

  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' ,errorMessage: error.message });
  }
};

const signUpController = async (req,res)=>{
  try{
    const {userName,email,password,age} = req.body;

    const existingUser = await User.findOne({ email });
    if(existingUser){
      return res.status(400).json({ error: 'Email already exists' });
    }

    const hashedPassword =  bcrypt.hashSync(password, 10);
    if(!hashedPassword){
      throw new Error('Password hashing failed');
    }
    
    const user = new User({
      name:userName,
      email:email,
      password: hashedPassword,
      age:age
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
  try {
    res.clearCookie('token');
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Error during logout:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
}

const controllers = {
  loginController,
  signUpController,
  logoutController
}

module.exports = controllers;