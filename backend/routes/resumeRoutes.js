const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { uploadResume, getUserResumes, analyzeResume, getResumeDetails, downloadResume } = require('../controllers/resumeController');

// @route   POST api/resumes/upload
// @desc    Upload resume
// @access  Public (Optional Auth)
router.post('/upload', optionalAuth, uploadResume);

// @route   POST api/resumes/analyze/:id
// @desc    Analyze already uploaded resume
// @access  Public (Optional Auth)
router.post('/analyze/:id', optionalAuth, analyzeResume);

// @route   GET api/resumes/user
// @desc    Get user's resumes
// @access  Private
router.get('/user', auth, getUserResumes);

// @route   GET api/resumes/:id
// @desc    Get resume details with matching history
// @access  Public (Optional Auth)
router.get('/:id', optionalAuth, getResumeDetails);

// @route   GET api/resumes/download/:id
// @desc    Download/View resume file
// @access  Public
router.get('/download/:id', downloadResume);

module.exports = router;
