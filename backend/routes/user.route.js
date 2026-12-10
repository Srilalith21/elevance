const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middlewares/auth');
const controllers = require('../controllers/auth.controller');

router.get('/me', authenticateUser, controllers.currentUserController);

module.exports = router;