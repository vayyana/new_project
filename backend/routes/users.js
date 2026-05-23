const express = require('express');
const router = express.Router();
const { getProfileByUsername } = require('../controllers/userController');

router.get('/:username', getProfileByUsername);

module.exports = router;
