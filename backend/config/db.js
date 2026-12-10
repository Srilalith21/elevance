const mongoose = require('mongoose');
const {MONGO_URI} = require('./env');

const connectDB = async () =>{
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  try{
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    throw error;
  }
}

module.exports = connectDB;