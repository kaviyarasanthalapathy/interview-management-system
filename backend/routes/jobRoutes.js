const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getJobs, seedJobs, createJob, getCompanyJobs, updateJob, deleteJob, getJobById, toggleHiringStatus, toggleJobActiveStatus } = require('../controllers/jobController');
const { isCompany, isCompanyOrAdmin } = require('../middleware/roleMiddleware');

// @route   GET api/jobs
// @desc    Get all active jobs (for candidates)
// @access  Private
router.get('/', auth, getJobs);

// @route   GET api/jobs/my-jobs
// @desc    Get company's own jobs
// @access  Private (Company only)
router.get('/my-jobs', auth, isCompany, getCompanyJobs);

// @route   POST api/jobs
// @desc    Create a job
// @access  Private (Company only)
router.post('/', auth, isCompany, createJob);

// @route   GET api/jobs/:id
// @desc    Get a single job by ID
// @access  Private
router.get('/:id', auth, getJobById);

// @route   PUT api/jobs/:id
// @desc    Update a job (Company owner OR Admin)
// @access  Private (Company or Admin)
router.put('/:id', auth, isCompanyOrAdmin, updateJob);

// @route   PATCH api/jobs/:id/hiring-status
// @desc    Toggle hiring status (Start/Stop)
// @access  Private (Company only)
router.patch('/:id/hiring-status', auth, isCompany, toggleHiringStatus);

// @route   PATCH api/jobs/:id/toggle-status
// @desc    Toggle job visibility (isActive)
// @access  Private (Company/Admin)
router.patch('/:id/toggle-status', auth, toggleJobActiveStatus);

// @route   DELETE api/jobs/:id
// @desc    Delete a job (Company owner OR Admin)
// @access  Private (Company or Admin)
router.delete('/:id', auth, isCompanyOrAdmin, deleteJob);

// @route   POST api/jobs/seed
// @desc    Seed jobs (Dev only)
// @access  Private
router.post('/seed', auth, seedJobs);

module.exports = router;
