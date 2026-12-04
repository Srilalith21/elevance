const dotenv = require('dotenv');
const path = require('path');

dotenv.config({
  path: path.join(__dirname, '../.env')
});

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || null;
const JWT_SECRET = process.env.JWT_SECRET || null;

module.exports = {
  PORT,MONGO_URI,JWT_SECRET
};