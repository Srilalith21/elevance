const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

const backendEnvPath = path.join(__dirname, '../.env');
const rootEnvPath = path.join(__dirname, '../../.env');
dotenv.config({
  path: fs.existsSync(backendEnvPath) ? backendEnvPath : rootEnvPath
});

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || null;
const JWT_SECRET = process.env.JWT_SECRET || null;

module.exports = {
  PORT,MONGO_URI,JWT_SECRET
};