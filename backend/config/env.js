const dotenv = require('dotenv');
const path = require('path');

dotenv.config({
  path: path.join(__dirname, '../.env')
});

const PORT = process.env.PORT || 4000;

module.exports = {
  PORT
};