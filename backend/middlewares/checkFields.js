function checkSignupFields(req,res,next) {
  try{
    const FIELDS = ['userName', 'email', 'password', 'age'];
    for (const field of FIELDS) {
      if (!req.body[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
  }catch(error){
    return res.status(400).json({ error: error.message });
  }
  next();
}

function checkLoginFields(req,res,next) {
  try{
    const FIELDS = ['email', 'password'];
    for (const field of FIELDS) {
      if (!req?.body[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    req.loginData = [req.body.email, req.body.password];
  }catch(error){
    return res.status(400).json({ error: error.message });
  }
  next();
}

module.exports = { checkSignupFields, checkLoginFields };