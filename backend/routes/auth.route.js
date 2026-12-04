const express = require('express');
const controllers = require('../controllers/auth.controller');
const { checkSignupFields,checkLoginFields } = require('../middlewares/checkFields');
const router = express.Router();  

router.post('/signup', checkSignupFields, controllers.signUpController);
router.post('/login', checkLoginFields, controllers.loginController);
router.get('/logout', controllers.logoutController);

module.exports = router;