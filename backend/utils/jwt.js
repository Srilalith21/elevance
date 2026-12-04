const jsonwebtoken = require('jsonwebtoken');

function generateToken(payload, secret, expiresIn) {
  try {
    if(!payload || !secret || !expiresIn){
      throw new Error('Missing required parameters for token generation');
    }
    const token = jsonwebtoken.sign(payload, secret, { expiresIn });
    if(!token){
      throw new Error('Token generation failed');
    }
    return token;
  } catch (error) {
    console.log(error)
    throw new Error('Token generation failed');
  }
} 
function verifyToken(token, secret) {
  try {
    if(!token){
      throw new Error('Token is required');
    }
    return jsonwebtoken.verify(token, secret);
  } catch (error) {
    throw new Error('Invalid token');
  }
}

module.exports = {
  generateToken,
  verifyToken
};