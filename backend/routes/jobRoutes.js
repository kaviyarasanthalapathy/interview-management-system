const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getJobs, seedJobs } = require('../controllers/jobController');

// @route   GET api/jobs
// @desc    Get all jobs
// @access  Private
router.get('/', auth, getJobs);

// @route   POST api/jobs/seed
// @desc    Seed jobs (Dev only)
// @access  Private
router.post('/seed', auth, seedJobs);

module.exports = router;
