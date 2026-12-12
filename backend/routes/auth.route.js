const express = require('express');
const controllers = require('../controllers/auth.controller');
const { checkSignupFields,checkLoginFields } = require('../middlewares/checkFields');
const { authenticateUser } = require('../middlewares/auth');
const router = express.Router();

router.post('/signup', checkSignupFields, controllers.signUpController);
router.post('/login', checkLoginFields, controllers.loginController);
router.post('/forgot-password', controllers.startPasswordResetController);
router.post('/verify-reset-pin', controllers.verifyPasswordResetCodeController);
router.post('/reset-password', controllers.resetPasswordController);
router.get('/me', authenticateUser, controllers.currentUserController);
router.post('/logout', controllers.logoutController);

module.exports = router;