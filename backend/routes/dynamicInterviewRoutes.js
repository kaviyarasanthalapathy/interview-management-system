const express = require('express');
const router = express.Router();
const dynamicInterviewController = require('../controllers/dynamicInterviewController');
const auth = require('../middleware/auth');
const { isCompany } = require('../middleware/roleMiddleware');

// @route   POST /api/dynamic-interviews/schedule
// @desc    Schedule/Start a specific round by index
router.post('/schedule', auth, isCompany, dynamicInterviewController.scheduleRound);

// @route   POST /api/dynamic-interviews/complete-hr
// @desc    Mark HR round as completed
router.post('/complete-hr', auth, isCompany, dynamicInterviewController.completeHrRound);

// @route   POST /api/dynamic-interviews/final-decision
// @desc    Final selection or rejection 
router.post('/final-decision', auth, isCompany, dynamicInterviewController.finalDecision);

// @route   GET /api/dynamic-interviews/verify/:token
// @desc    Verify AI interview token and get questions
router.get('/verify/:token', dynamicInterviewController.verifyToken);

// @route   POST /api/dynamic-interviews/start/:token
// @desc    Start AI interview
router.post('/start/:token', dynamicInterviewController.startInterview);

// @route   POST /api/dynamic-interviews/submit/:token
// @desc    Submit AI interview answers
router.post('/submit/:token', dynamicInterviewController.submitInterview);

module.exports = router;
