function checkSignupFields(req,res,next) {
  try{
    const FIELDS = ['userName', 'email', 'password', 'age'];
    for (const field of FIELDS) {
      if (!req.body[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
  }catch(error){
    res.status(400).json({ error: error.message });
  }
  next();
}

module.exports = { checkSignupFields };