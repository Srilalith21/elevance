const {verifyToken} = require('../utils/jwt');
const {JWT_SECRET} = require('../config/env');

function authenticateUser(req,res,next){
  try{
    const token = req?.cookies?.token || null;
  if(!token){
    return res.status(401).json({message:'Unauthorized: No token provided'});
  }
  try{
    const decoded = verifyToken(token, JWT_SECRET);
    req.user = decoded;
    next();
  }catch(err){
    return res.status(401).json({message:'Unauthorized: Invalid token'});
  }
  }catch(err){
    let code = 401;
    const e = err.message
    if(e.includes('Unauthorized')){
      code = 401;
    }
    if(e.includes('Not Found')){
      code = 404;
    }
    if(e.includes('Bad Request')){
      code = 400;
    }
    return res.status(code).json({message:e});
  }
}


module.exports = {
  authenticateUser
};