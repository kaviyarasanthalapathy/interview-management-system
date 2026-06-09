const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Application = require('../models/Application');
const applicationController = require('../controllers/applicationController');
const auth = require('../middleware/auth');
const { isCompany } = require('../middleware/roleMiddleware');
const optionalAuth = require('../middleware/optionalAuth');
const upload = require('../middleware/upload');

// @route   POST /api/applications/apply
// @desc    Submit a job application
// @access  Public/Private
router.post('/apply', optionalAuth, (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            return res.status(400).json({ msg: err });
        }

        try {
            console.log('--- New Application Submission ---');
            console.log('Incoming Body:', req.body);
            console.log('File:', req.file ? req.file.filename : 'No File');

            if (!req.file) {
                return res.status(400).json({ msg: 'Please upload a profile photo' });
            }

            let { jobId, resumeId } = req.body;

            // Clean and validate IDs
            if (jobId && (jobId === 'null' || jobId === 'undefined')) jobId = undefined;
            if (resumeId && (resumeId === 'null' || resumeId === 'undefined')) resumeId = undefined;

            const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

            if (jobId && !isValidId(jobId)) {
                return res.status(400).json({ msg: 'Invalid Job ID format' });
            }
            if (resumeId && !isValidId(resumeId)) {
                return res.status(400).json({ msg: 'Invalid Resume ID format' });
            }

            // --- SMART APPLY & STATUS VALIDATION ---
            const Job = require('../models/Job');
            const { calculateMatch } = require('../utils/skillMatcher');

            const targetJob = await Job.findById(jobId);
            if (!targetJob) {
                return res.status(404).json({ msg: 'Job not found' });
            }
            if (targetJob.status !== 'Active') {
                return res.status(400).json({ msg: `Applications are no longer being accepted for this position (Status: ${targetJob.status})` });
            }
            if (targetJob.isActive === false) {
                return res.status(400).json({ msg: 'This job is currently hidden and not accepting applications.' });
            }

            // --- VACANCY & HIRING STATUS CHECK ---
            if (targetJob.hiringStatus === 'INACTIVE') {
                return res.status(400).json({ msg: 'Hiring is currently stopped for this position.' });
            }
            if (targetJob.hiringStatus === 'CLOSED') {
                return res.status(400).json({ msg: 'Hiring is closed as all vacancies are filled.' });
            }
            // -------------------------------------

            let matchPercentage = 0;
            if (resumeId) {
                const Resume = require('../models/Resume');
                const resume = await Resume.findById(resumeId);
                if (resume) {
                    // Use normalized skills if available
                    const userSkills = resume.analysisResults?.normalizedSkills || resume.analysisResults?.skills || [];
                    const matchResult = calculateMatch(userSkills, targetJob.requiredSkills || []);
                    matchPercentage = matchResult.matchPercentage;

                    console.log(`[Apply] Match Percentage: ${matchPercentage}%`);
                    if (matchPercentage < 50) {
                        return res.status(400).json({
                            msg: `Your profile does not meet the minimum skill requirement (50%) for this role. Your current match is ${matchPercentage}%.`,
                            matchPercentage
                        });
                    }
                }
            } else if (req.body.skills) {
                const manualSkills = Array.isArray(req.body.skills) ? req.body.skills : JSON.parse(req.body.skills);
                const matchResult = calculateMatch(manualSkills, targetJob.requiredSkills || []);
                matchPercentage = matchResult.matchPercentage;

                if (matchPercentage < 50) {
                    return res.status(400).json({
                        msg: `Your profile does not meet the minimum skill requirement (50%) for this role. Your current match is ${matchPercentage}%.`,
                        matchPercentage
                    });
                }
            }

            let applicantDetails;
            if (req.body.applicantDetails) {
                applicantDetails = JSON.parse(req.body.applicantDetails);
            } else {
                applicantDetails = {
                    name: req.body.name,
                    email: req.body.email,
                    phone: req.body.phone,
                    education: req.body.education,
                    graduationYear: req.body.graduationYear,
                    experience: req.body.experience,
                    location: req.body.location,
                    skills: req.body.skills ? (Array.isArray(req.body.skills) ? req.body.skills : JSON.parse(req.body.skills)) : [],
                    coverLetter: req.body.coverLetter
                };
            }

            // --- ROBUST SERVER-SIDE ELIGIBILITY VALIDATION ---
            const Resume = require('../models/Resume');
            const userResume = resumeId ? await Resume.findById(resumeId) : null;
            const resAnalysis = userResume?.analysisResults || {};

            // 1. Education Level (Hierarchy Check)
            if (targetJob.educationLevel && targetJob.educationLevel !== 'Any') {
                const levels = ['Primary', 'Secondary', 'Diploma', 'Undergraduate', 'Postgraduate', 'Doctorate'];
                const userLevel = resAnalysis.highestEducationLevel || (applicantDetails.education?.toLowerCase().includes('master') ? 'Postgraduate' : 'Undergraduate');

                const userIdx = levels.indexOf(userLevel);
                const jobIdx = levels.indexOf(targetJob.educationLevel);

                if (userIdx < jobIdx && jobIdx !== -1) {
                    return res.status(400).json({ msg: `Eligibility Failed: Requires ${targetJob.educationLevel} qualification (Detected: ${userLevel}).` });
                }
            }

            // 2. Passing Year
            if (targetJob.minPassingYear || targetJob.maxPassingYear || targetJob.passoutYear) {
                const minYear = targetJob.minPassingYear || targetJob.passoutYear;
                const maxYear = targetJob.maxPassingYear;
                const userYear = parseInt(applicantDetails.graduationYear || resAnalysis.passoutYear, 10);

                if (isNaN(userYear) || userYear === 0) {
                    return res.status(400).json({ msg: `Eligibility Failed: A valid graduation year is required.` });
                }
                if (minYear && userYear < minYear) {
                    return res.status(400).json({ msg: `Eligibility Failed: Graduation year must be ${minYear} or later.` });
                }
                if (maxYear && userYear > maxYear) {
                    return res.status(400).json({ msg: `Eligibility Failed: Graduation year must be ${maxYear} or earlier.` });
                }
            }

            // 3. Experience
            if (targetJob.minExperienceYears > 0) {
                const userExp = parseInt(applicantDetails.experience || resAnalysis.experience) || 0;
                if (userExp < targetJob.minExperienceYears) {
                    return res.status(400).json({ msg: `Eligibility Failed: Requires at least ${targetJob.minExperienceYears} years of experience.` });
                }
            }

            // --- ROBUST INTERVIEW FLOW INITIALIZATION ---
            let interviewFlow = [];
            const expNum = parseInt(applicantDetails.experience) || 0;
            const candidateType = expNum > 1 ? 'Experienced' : 'Fresher';

            if (candidateType === 'Fresher') {
                interviewFlow = [
                    { roundNumber: 1, roundName: 'Advanced Technical Round', roundType: 'Assessment', isAutoEvaluated: true, status: 'Pending' },
                    { roundNumber: 2, roundName: 'Practical / Scenario Round', roundType: 'Technical', status: 'Locked' },
                    { roundNumber: 3, roundName: 'Managerial / Team Fit Round', roundType: 'Managerial', status: 'Locked' },
                    { roundNumber: 4, roundName: 'HR Round', roundType: 'HR', status: 'Locked' }
                ];
            } else {
                interviewFlow = [
                    { roundNumber: 1, roundName: 'Technical Screening', roundType: 'Assessment', isAutoEvaluated: true, status: 'Pending' },
                    { roundNumber: 2, roundName: 'Advanced Problem Solving', roundType: 'Technical', status: 'Locked' },
                    { roundNumber: 3, roundName: 'Project / Experience Discussion', roundType: 'Technical', status: 'Locked' },
                    { roundNumber: 4, roundName: 'Managerial / Team Fit Round', roundType: 'Managerial', status: 'Locked' },
                    { roundNumber: 5, roundName: 'HR Round', roundType: 'HR', status: 'Locked' }
                ];
            }
            // ---------------------------------

            applicantDetails.photo = `/uploads/${req.file.filename}`;
            const userId = req.user ? req.user.id : null;

            if (!jobId) {
                return res.status(400).json({ msg: 'Job ID is required' });
            }

            if (userId) {
                const existingApplication = await Application.findOne({ userId, jobId });
                if (existingApplication) {
                    return res.status(400).json({ msg: 'You have already applied for this job.' });
                }
            }
            if (!applicantDetails.name) {
                return res.status(400).json({ msg: 'Name is required' });
            }
            if (!applicantDetails.email) {
                return res.status(400).json({ msg: 'Email is required' });
            }
            if (!applicantDetails.education) {
                return res.status(400).json({ msg: 'Education is required' });
            }

            const application = new Application({
                userId,
                jobId,
                resumeId: resumeId || undefined,
                applicantDetails,
                matchPercentage,
                eligibilityStatus: true,
                status: 'Applied',
                candidateType,
                interviewFlow
            });

            await application.save();
            res.status(201).json({ msg: 'Application submitted successfully', application });
        } catch (err) {
            console.error('Application Submission Error:', err);
            res.status(500).json({ msg: 'Server Error', error: err.message || err });
        }
    });
});

// @route   GET /api/applications/my-applications
// @desc    Get all applications for the logged-in user (Candidate)
// @access  Private
router.get('/my-applications', auth, async (req, res) => {
    try {
        const applications = await Application.find({ userId: req.user.id })
            .populate('jobId', 'title company location salary')
            .sort({ appliedAt: -1 });
        res.json(applications);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/applications/company-stats
// @desc    Get stats and applications for a company's jobs
// @access  Private (Company)
router.get('/company-stats', auth, isCompany, applicationController.getCompanyDashboardData);

// @route   GET /api/applications/:id
// @desc    Get single application by ID
// @access  Private (Company)
router.get('/:id', auth, isCompany, applicationController.getApplicationById);

// @route   GET /api/applications/candidate/:id
// @desc    Get single application by ID for Candidate
// @access  Private (Candidate)
router.get('/candidate/:id', auth, applicationController.getApplicationForCandidate);

// @route   PUT /api/applications/status/:id
// @desc    Update application status
// @access  Private (Company)
router.put('/status/:id', auth, isCompany, applicationController.updateApplicationStatus);

module.exports = router;
