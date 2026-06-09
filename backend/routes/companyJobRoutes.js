const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isCompany } = require('../middleware/roleMiddleware');
const {
    toggleJobVisibility,
    startHiring,
    stopHiring,
    getApplicationCount
} = require('../controllers/companyJobController');

// All company job routes require auth + company role
router.use(auth, isCompany);

// @route   PATCH api/company/jobs/:id/toggle-visibility
// @desc    Toggle job visibility
// @access  Private (Company)
router.patch('/:id/toggle-visibility', toggleJobVisibility);

// @route   PATCH api/company/jobs/:id/start-hiring
// @desc    Start hiring (Set ACTIVE)
// @access  Private (Company)
router.patch('/:id/start-hiring', startHiring);

// @route   PATCH api/company/jobs/:id/stop-hiring
// @desc    Stop hiring (Set INACTIVE)
// @access  Private (Company)
router.patch('/:id/stop-hiring', stopHiring);

// @route   GET api/company/jobs/:id/application-count
// @desc    Get count of applications for a job
// @access  Private (Company)
router.get('/:id/application-count', getApplicationCount);

module.exports = router;
