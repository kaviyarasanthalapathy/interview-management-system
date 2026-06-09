const express = require('express');
const router = express.Router();
const { getRoadmapByRole } = require('../controllers/roadmapController');

router.get('/:role', getRoadmapByRole);

module.exports = router;
