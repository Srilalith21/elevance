const express = require('express');
const router = express.Router();


router.post('/create', (req, res) => {
  res.send('Create post route is working!');
});

router.all('/', (req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

module.exports = router;