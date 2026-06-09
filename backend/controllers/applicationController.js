const Application = require('../models/Application');
const Job = require('../models/Job');
const Interview = require('../models/Interview');
const { generateInterviewLink } = require('./interviewController');
const sendEmail = require('../utils/sendEmail');

// @desc    Get stats and applications for a company's jobs
// @route   GET /api/applications/company-stats
// @access  Private (Company)
exports.getCompanyDashboardData = async (req, res) => {
    try {
        // 1. Find all jobs posted by this company
        const jobs = await Job.find({ companyId: req.user.id });
        const jobIds = jobs.map(job => job._id);

        // 2. Find all applications for these jobs
        const applications = await Application.find({ jobId: { $in: jobIds } })
            .populate('jobId', 'title location salary')
            .populate('userId', 'name email')
            .sort({ appliedAt: -1 });

        // 3. Calculate stats
        const totalApplicants = applications.length;
        const selectedCount = applications.filter(app => app.status === 'Selected').length;

        res.json({
            stats: {
                totalApplicants,
                selectedCount
            },
            applications
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private (Company)
exports.getApplicationById = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id)
            .populate('jobId', 'title location salary company companyDescription industry website contactInfo')
            .populate('userId', 'name email');

        if (!application) {
            return res.status(404).json({ msg: 'Application not found' });
        }

        // Verify authorization (Must be company who posted the job)
        const job = await Job.findById(application.jobId);
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized to view this application' });
        }

        res.json(application);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Application not found' });
        }
        res.status(500).send('Server Error');
    }
};

// @desc    Update application status
// @route   PUT /api/applications/status/:id
// @access  Private (Company)
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { status, interviewStage, rejectionReason } = req.body;

        const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interviewing', 'Selected', 'Rejected', 'Selected \u2013 Offer Released'];
        const validStages = ['None', 'Round 1', 'Round 1 Assigned', 'Round 1 In Progress', 'Round 2', 'Round 2 Scheduled', 'Round 2 – HR Interview Scheduled', 'Round 3', 'Round 3 Scheduled', 'Round 3 – Offline Interview', 'Technical Interview', 'HR Interview', 'Final Interview'];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({ msg: 'Invalid status' });
        }

        if (status === 'Rejected' && !rejectionReason) {
            return res.status(400).json({ msg: 'Rejection reason is required' });
        }

        let foundApplication = await Application.findById(req.params.id);

        if (!foundApplication) {
            return res.status(404).json({ msg: 'Application not found' });
        }

        // Verify that the job belongs to the company updating the status
        const job = await Job.findById(foundApplication.jobId);
        if (!job) {
            return res.status(404).json({ msg: 'Job not found' });
        }

        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized to update this application' });
        }

        // Prevent rejection if already selected
        if (status === 'Rejected' && (foundApplication.status === 'Selected' || foundApplication.status === 'Selected – Offer Released')) {
            return res.status(400).json({ msg: 'Cannot reject a candidate who has already been selected and sent an offer.' });
        }

        // Sync round index if interviewStage is provided
        if (interviewStage && foundApplication.interviewFlow) {
            const roundIndex = foundApplication.interviewFlow.findIndex(r => r.roundName === interviewStage);
            if (roundIndex !== -1) {
                foundApplication.currentRoundIndex = roundIndex;
            }
        }

        const oldStage = foundApplication.interviewStage;
        const oldStatus = foundApplication.status;

        if (status) {
            foundApplication.status = status;
            if (status === 'Rejected') {
                foundApplication.rejectionReason = rejectionReason;
                foundApplication.rejectedAt = new Date();
            }
        }
        if (interviewStage) foundApplication.interviewStage = interviewStage;

        await foundApplication.save();

        // Trigger Technical Interview if stage is changed to 'Round 1 Assigned'
        if ((interviewStage === 'Round 1 Assigned' && oldStage !== 'Round 1 Assigned') || (status === 'Interviewing' && oldStatus !== 'Interviewing' && interviewStage === 'Round 1 Assigned')) {
            try {
                const { interviewLink, expiresAt } = await generateInterviewLink(foundApplication._id);

                const emailSubject = `Technical Interview Invitation - ${job.title}`;
                const emailContent = `
Dear ${foundApplication.applicantDetails.name},

Congratulations! You have been moved to the Technical Interview round for the position of ${job.title} at ${job.company}.

Please complete your technical assessment by clicking the link below. The link is secure and unique to your application.

Interview Link: ${interviewLink}

This link will expire on ${expiresAt.toLocaleString()}.

Best regards,
The ${job.company} Recruitment Team
                `;

                const targetEmail = foundApplication.applicantDetails.email;

                await sendEmail(targetEmail, emailSubject, emailContent);
            } catch (error) {
                console.error('Failed to send interview link:', error.message);
            }
        }

        // Trigger Notification if status is changed to 'Selected'
        if (status === 'Selected' && oldStatus !== 'Selected') {
            try {
                const emailSubject = `Selection Notification - ${job.title}`;
                const emailContent = `
Dear ${foundApplication.applicantDetails.name},

Congratulations! We are pleased to inform you that you have been selected for the position of ${job.title} at ${job.company}.

Our hiring team will reach out to you shortly with the offer details and next steps for your onboarding.

Best regards,
The ${job.company} Recruitment Team
                `;

                await sendEmail(foundApplication.applicantDetails.email, emailSubject, emailContent);
            } catch (error) {
                console.error('Failed to send selection email:', error.message);
            }
        }

        // Trigger Notification if status is changed to 'Rejected'
        if (status === 'Rejected' && oldStatus !== 'Rejected') {
            try {
                const emailSubject = `Application Update - ${job.title}`;
                const emailContent = `
Dear ${foundApplication.applicantDetails.name},

Thank you for your interest in the position of ${job.title} at ${job.company}.

After careful consideration of your application and background, we regret to inform you that we will not be moving forward with your application at this time.

Reason: ${rejectionReason}

We appreciate the time and effort you put into your application and wish you the best in your professional endeavors.

Best regards,
The ${job.company} Recruitment Team
                `;

                await sendEmail(foundApplication.applicantDetails.email, emailSubject, emailContent);
                console.log(`Rejection notification sent to ${foundApplication.applicantDetails.email}`);
            } catch (error) {
                console.error('Failed to send rejection email:', error.message);
            }
        }

        res.json(foundApplication);
    } catch (err) {
        console.error(`[DEBUG] Error in updateApplicationStatus:`, err);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// @desc    Get single application by ID for Candidate (includes interviews)
// @access  Private (Candidate)
exports.getApplicationForCandidate = async (req, res) => {
    try {
        const application = await Application.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).populate('jobId', 'title company location salary description requirements');

        if (!application) {
            return res.status(404).json({ msg: 'Application not found' });
        }

        // ── Auto-correct stale application status ───────────────────────────
        // If the interviewFlow has any active/progressed rounds, the status
        // should be 'Interviewing' — not 'Applied'. Fix it on-the-fly for
        // existing records that were created before this logic existed.
        const hasActiveFlow = application.interviewFlow?.some(r =>
            ['Scheduled', 'In Progress', 'Passed', 'Completed', 'Failed'].includes(r.status)
        );
        if (hasActiveFlow && (application.status === 'Applied' || application.status === 'Under Review')) {
            application.status = 'Interviewing';
            await application.save();
            console.log('[getApplicationForCandidate] Auto-corrected status to Interviewing for', application._id);
        }

        // Fetch interview details — select ALL fields the candidate UI needs
        const interviews = await Interview.find({ applicationId: application._id })
            .select('interviewType round scheduledAt scheduledTime videoLink notes status token expiresAt score method integrityScore hasMalpractice createdAt')
            .sort({ createdAt: 1 });

        res.json({
            application,
            interviews
        });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Application not found' });
        }
        res.status(500).send('Server Error');
    }
};// I'm skipping this for a second to find the 'apply' function properly in applicationController.js or a separate file.
