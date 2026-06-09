const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isCompany } = require('../middleware/roleMiddleware');
const {
    generateQuestions,
    getJobQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion
} = require('../controllers/jobQuestionController');

// @route   POST api/job-questions/generate/:jobId
// @desc    Generate questions for a job based on skills
// @access  Private (Company)
router.post('/generate/:jobId', auth, isCompany, generateQuestions);

// @route   GET api/job-questions/job/:jobId
// @desc    Get all questions for a specific job
// @access  Private
router.get('/job/:jobId', auth, getJobQuestions);

// @route   POST api/job-questions
// @desc    Create a custom question
// @access  Private (Company)
router.post('/', auth, isCompany, createQuestion);

// @route   PUT api/job-questions/:id
// @desc    Update a question
// @access  Private (Company)
router.put('/:id', auth, isCompany, updateQuestion);

// @route   DELETE api/job-questions/:id
// @desc    Delete a question
// @access  Private (Company)
router.delete('/:id', auth, isCompany, deleteQuestion);

module.exports = router;
