const express = require('express');
const router = express.Router();
const {
    verifyInterviewToken,
    submitInterview,
    scheduleInterview,
    scheduleHRInterview,
    getScheduledInterviews,
    getInterviewStatus,
    getPassedInterviews,
    scheduleRound3,
    rejectRound2,
    completeRound2Interview,
    completeRound3Interview,
    selectRound3,
    rejectRound3,
    scheduleInterviewRound,
    evaluateInterviewRound
} = require('../controllers/interviewController');
const auth = require('../middleware/auth');

// @route   GET /api/interviews/status/:applicationId
// @desc    Get interview status for an application
// @access  Private (Company)
router.get('/status/:applicationId', auth, getInterviewStatus);

// @route   GET /api/interviews/verify/:token
// @desc    Verify interview token
// @access  Public
router.get('/verify/:token', verifyInterviewToken);

// @route   POST /api/interviews/verify-face/:token
router.post('/verify-face/:token', require('../controllers/interviewController').verifyFace);

// @route   GET /api/interviews/alerts
// @desc    Get malpractice alerts for company
router.get('/alerts', auth, require('../controllers/interviewController').getMalpracticeAlerts);

// @route   POST /api/interviews/monitor/:token
router.post('/monitor/:token', require('../controllers/interviewController').monitorInterview);

// @route   POST /api/interviews/log-proctoring/:token
router.post('/log-proctoring/:token', require('../controllers/interviewController').logProctoringEvent);

// @route   POST /api/interviews/submit/:token
// @desc    Submit interview answers
// @access  Public
router.post('/submit/:token', submitInterview);

// @route   POST /api/interviews/schedule
// @desc    Schedule an HR interview (generic)
// @access  Private (Company)
router.post('/schedule', auth, scheduleInterview);

// @route   POST /api/interviews/schedule-hr
// @desc    Schedule Round 2 – HR Interview (Video Call) with Round 1 validation
// @access  Private (Company)
router.post('/schedule-hr', auth, scheduleHRInterview);

// @route   GET /api/interviews/scheduled
// @desc    Get all scheduled interviews for a company
// @access  Private (Company)
router.get('/scheduled', auth, getScheduledInterviews);

// @route   GET /api/interviews/passed
// @desc    Get all passed Round 1 interviews for a company
// @access  Private (Company)
router.get('/passed', auth, getPassedInterviews);

// @route   POST /api/interviews/schedule-r3
// @access  Private (Company)
router.post('/schedule-r3', auth, scheduleRound3);

// @route   POST /api/interviews/reject-r2
// @access  Private (Company)
router.post('/reject-r2', auth, rejectRound2);

// @route   POST /api/interviews/complete-r2
// @access  Private (Company)
router.post('/complete-r2', auth, completeRound2Interview);

// @route   POST /api/interviews/complete-r3
// @desc    Mark Round 3 Interview as Completed
// @access  Private (Company)
router.post('/complete-r3', auth, completeRound3Interview);

// @route   POST /api/interviews/select-r3
// @desc    Select candidate after Round 3 – send Offer Letter
// @access  Private (Company)
router.post('/select-r3', auth, selectRound3);

// @route   POST /api/interviews/schedule-round
// @access  Private (Company)
router.post('/schedule-round', auth, scheduleInterviewRound);

// @route   POST /api/interviews/evaluate-round
// @access  Private (Company)
router.post('/evaluate-round', auth, evaluateInterviewRound);

// @route   POST /api/interviews/reject-r3
// @desc    Reject candidate after Round 3
// @access  Private (Company)
router.post('/reject-r3', auth, rejectRound3);

module.exports = router;
