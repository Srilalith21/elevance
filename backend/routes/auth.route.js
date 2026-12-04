const express = require('express');
const controllers = require('../controllers/auth.controller');
const { checkSignupFields } = require('../middlewares/checkFields');
const router = express.Router();

router.post('/signup', checkSignupFields, controllers.signUpController);
router.post('/login', controllers.loginController);
router.post('/logout', controllers.logoutController);

module.exports = router;