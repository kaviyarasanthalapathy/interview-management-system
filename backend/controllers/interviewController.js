const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const User = require('../models/User');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const questionBank = require('../data/questionBank');

// --- Helper Functions ---

/**
 * Generates a formal Interview Letter HTML template
 */
const generateInterviewLetter = ({
    candidateName,
    jobTitle,
    companyName,
    round,
    type,
    date,
    time,
    location,
    hrName,
    website
}) => {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f7f9; }
                .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e8ed; }
                .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 40px 30px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; letter-spacing: 1px; text-transform: uppercase; }
                .content { padding: 40px 30px; }
                .content p { margin-bottom: 20px; color: #475569; }
                .details-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 25px; margin: 25px 0; }
                .detail-row { display: flex; margin-bottom: 12px; border-bottom: 1px dashed #e2e8f0; padding-bottom: 8px; }
                .detail-row:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
                .detail-label { font-weight: 800; width: 150px; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
                .detail-value { font-weight: 600; color: #1e293b; font-size: 14px; flex: 1; }
                .footer { background: #f1f5f9; padding: 25px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
                .closing { margin-top: 30px; padding-top: 20px; border-top: 1px solid #f1f5f9; }
                .hr-name { font-weight: bold; color: #1e293b; font-size: 16px; margin-bottom: 4px; }
                .company-name { color: #64748b; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Interview Call Letter</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>${candidateName}</strong>,</p>
                    <p>We are pleased to invite you for the <strong>${round}</strong> round of interviews for the position of <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. Based on your previous performance, we believe you have the potential to be a great fit for our team.</p>
                    
                    <div class="details-box">
                        <div class="detail-row"><div class="detail-label">Round</div><div class="detail-value">${round}</div></div>
                        <div class="detail-row"><div class="detail-label">Interview Type</div><div class="detail-value">${type}</div></div>
                        <div class="detail-row"><div class="detail-label">Date</div><div class="detail-value">${date}</div></div>
                        <div class="detail-row"><div class="detail-label">Time</div><div class="detail-value">${time}</div></div>
                        <div class="detail-row"><div class="detail-label">Location/Link</div><div class="detail-value">${location}</div></div>
                    </div>

                    <p>Kindly confirm your availability for the above-mentioned schedule. If you have any queries regarding the interview process or venue, please do not hesitate to reach out to us.</p>
                    
                    <div class="closing">
                        <p>Best Regards,</p>
                        <div class="hr-name">${hrName}</div>
                        <div class="company-name">${companyName}</div>
                        ${website ? `<div style="margin-top: 10px;"><a href="${website}" style="color: #3b82f6; text-decoration: none; font-size: 12px;">${website.replace(/^https?:\/\//, '')}</a></div>` : ''}
                    </div>
                </div>
                <div class="footer">
                    &copy; 2026 ${companyName}. This is an automated notification.
                </div>
            </div>
        </body>
        </html>
    `;
};

// @desc    Generate interview link for a candidate
exports.generateInterviewLink = async (applicationId) => {
    try {
        console.log(`[DEBUG] Generating Interview Link for App: ${applicationId}`);
        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) {
            console.log(`[DEBUG] Application not found in generateInterviewLink: ${applicationId}`);
            throw new Error('Application not found');
        }

        // Get skills from resume if available, otherwise from job
        let skills = [];
        if (application.resumeId) {
            const resume = await Resume.findById(application.resumeId);
            if (resume && resume.analysisResults && resume.analysisResults.skills) {
                skills = resume.analysisResults.skills;
            }
        }

        if (skills.length === 0 && application.jobId && application.jobId.requiredSkills) {
            skills = application.jobId.requiredSkills;
        }

        // Fallback to general if no skills found
        if (skills.length === 0) skills = ['General'];

        // Select random questions based on skills
        let selectedQuestions = [];
        const numQuestions = 10; // Requested: 10 one-mark objective questions

        // Try to distribute questions across skills
        let skillIndex = 0;
        let attempts = 0;
        while (selectedQuestions.length < numQuestions && attempts < 100) {
            const skill = skills[skillIndex % skills.length];
            // Normalize skill lookup (case-insensitive or partial match could be added here, currently exact)
            const bank = questionBank[skill] || questionBank['General'];

            if (bank) {
                const randomQuestion = bank[Math.floor(Math.random() * bank.length)];

                // Avoid duplicates
                if (!selectedQuestions.some(q => q.question === randomQuestion.question)) {
                    selectedQuestions.push({
                        question: randomQuestion.question,
                        options: randomQuestion.options,
                        correctAnswer: randomQuestion.answer,
                        explanation: randomQuestion.explanation,
                        skill: skill,
                        type: 'mcq'
                    });
                }
            }
            skillIndex++;
            attempts++;
        }

        // Fill with General questions if needed
        let generalAttempts = 0;
        while (selectedQuestions.length < numQuestions && generalAttempts < 50) {
            const bank = questionBank['General'];
            const randomQuestion = bank[Math.floor(Math.random() * bank.length)];
            if (!selectedQuestions.some(q => q.question === randomQuestion.question)) {
                selectedQuestions.push({
                    question: randomQuestion.question,
                    options: randomQuestion.options,
                    correctAnswer: randomQuestion.answer,
                    explanation: randomQuestion.explanation,
                    skill: 'General',
                    type: 'mcq'
                });
            }
            generalAttempts++;
        }

        // Generate secure token
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

        const interview = new Interview({
            applicationId,
            token,
            round: 'Round 1',
            questions: selectedQuestions,
            expiresAt
        });

        await interview.save();

        const interviewLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/technical-interview/${token}`;
        return { interviewLink, expiresAt };
    } catch (err) {
        console.error('Error generating interview link:', err.message);
        throw err;
    }
};

// @desc    Verify interview token and return data
// @route   GET /api/interviews/verify/:token
// @access  Public
exports.verifyInterviewToken = async (req, res) => {
    try {
        const interview = await Interview.findOne({ token: req.params.token })
            .populate({
                path: 'applicationId',
                populate: { path: 'jobId', select: 'title company' }
            });

        if (!interview) {
            return res.status(404).json({ msg: 'Interview link not found' });
        }

        if (interview.status !== 'Pending') {
            return res.status(400).json({ msg: 'Interview has already been completed or expired' });
        }

        if (interview.expiresAt < new Date()) {
            interview.status = 'Expired';
            await interview.save();
            return res.status(400).json({ msg: 'Interview link has expired' });
        }

        // Update application stage to 'Round 1 In Progress'
        const application = await Application.findById(interview.applicationId._id);
        if (application && application.interviewStage === 'Round 1 Assigned') {
            application.interviewStage = 'Round 1 In Progress';
            application.status = 'Interviewing';
            await application.save();
        }

        res.json({
            id: interview._id,
            jobTitle: interview.applicationId.jobId.title,
            company: interview.applicationId.jobId.company,
            // Send questions with options but WITHOUT correctAnswer
            questions: interview.questions.map(q => ({
                question: q.question,
                skill: q.skill,
                options: q.options,
                type: q.type
            })),
            expiresAt: interview.expiresAt,
            round: interview.round
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Submit interview answers
// @route   POST /api/interviews/submit/:token
// @access  Public
exports.submitInterview = async (req, res) => {
    try {
        const { answers } = req.body; // Expecting [{ question: "...", answer: "..." }]
        const interview = await Interview.findOne({ token: req.params.token })
            .populate('applicationId');

        if (!interview) {
            return res.status(404).json({ msg: 'Interview not found' });
        }

        if (interview.status !== 'Pending') {
            return res.status(400).json({ msg: 'Interview already submitted' });
        }

        // Calculate Score
        let correctCount = 0;
        const totalQuestions = interview.questions.length;

        interview.questions.forEach(q => {
            const submittedAnswer = answers.find(a => a.question === q.question);
            if (submittedAnswer && submittedAnswer.answer === q.correctAnswer) {
                correctCount++;
            }
        });

        const score = correctCount; // 1 mark per question

        interview.answers = answers;
        interview.status = 'Completed';
        interview.score = score;
        interview.completedAt = new Date();

        // Evaluation Logic: >= 8 Passed, < 8 Failed
        const isPassed = score >= 8;
        interview.result = isPassed ? 'Passed' : 'Failed';
        await interview.save();

        // Update Application status and Flow
        const application = await Application.findById(interview.applicationId._id);
        if (application) {
            // Find current round in flow
            const flowIndex = application.interviewFlow.findIndex(r => r.roundNumber === 1);
            if (flowIndex !== -1) {
                application.interviewFlow[flowIndex].score = score;
                application.interviewFlow[flowIndex].status = isPassed ? 'Passed' : 'Failed';
                application.interviewFlow[flowIndex].feedback = `Technical Assessment Score: ${score}/10`;
            }

            if (isPassed) {
                application.status = 'Interviewing';
                application.interviewStage = application.interviewFlow[1]?.roundName || 'Technical Round';

                // Unlock next round
                if (application.interviewFlow[1]) {
                    application.interviewFlow[1].status = 'Pending';
                }
                application.currentRoundIndex = 1;
            } else {
                application.status = 'Rejected';
                application.rejectionReason = `Technical Assessment Score: ${score}/10 (Required: 8/10)`;
                application.rejectedAt = new Date();
            }
            await application.save();
        }

        res.json({
            msg: 'Interview submitted and evaluated successfully',
            score,
            result: interview.result,
            status: application ? application.status : 'Completed'
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
// @desc    Schedule an HR interview
// @route   POST /api/interviews/schedule
// @access  Private (Company)
exports.scheduleInterview = async (req, res) => {
    try {
        const { applicationId, round, scheduledAt, videoLink } = req.body;

        const application = await Application.findById(applicationId)
            .populate('jobId')
            .populate('userId', 'name email');

        if (!application) {
            return res.status(404).json({ msg: 'Application not found' });
        }

        // Verify authorization
        const job = await Job.findById(application.jobId);
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized to schedule this interview' });
        }

        const interview = new Interview({
            applicationId,
            interviewType: 'Scheduled',
            round,
            scheduledAt,
            videoLink,
            status: 'Scheduled'
        });

        await interview.save();

        // Update application stage if needed
        application.status = 'Interviewing';
        application.interviewStage = round;
        await application.save();

        // Send Email Notification
        const dateStr = new Date(scheduledAt).toLocaleString();
        const emailSubject = `Interview Scheduled: ${round} - ${job.title}`;
        const emailContent = `
Dear ${application.applicantDetails.name},

Your ${round} for the position of ${job.title} at ${job.company} has been scheduled.

Scheduled Date & Time: ${dateStr}
Video Call Link: ${videoLink}

Please ensure you are available at the scheduled time.

Best regards,
The ${job.company} Recruitment Team
        `;

        const companyEmailContent = `
An interview has been scheduled for ${application.applicantDetails.name} for the position of ${job.title}.

Round: ${round}
Date & Time: ${dateStr}
Video Call Link: ${videoLink}
        `;

        const sendEmail = require('../utils/sendEmail');
        await sendEmail(application.applicantDetails.email, emailSubject, emailContent);
        await sendEmail(req.user.email, `Confirmed: Interview Scheduled for ${application.applicantDetails.name}`, companyEmailContent);

        res.json({ msg: 'Interview scheduled successfully', interview });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all scheduled interviews for a company
// @route   GET /api/interviews/scheduled
// @access  Private (Company)
exports.getScheduledInterviews = async (req, res) => {
    try {
        const jobs = await Job.find({ companyId: req.user.id });
        const jobIds = jobs.map(job => job._id);

        const applications = await Application.find({ jobId: { $in: jobIds } });
        const appIds = applications.map(app => app._id);

        const interviews = await Interview.find({
            applicationId: { $in: appIds },
            interviewType: 'Scheduled'
        })
            .populate({
                path: 'applicationId',
                populate: { path: 'jobId', select: 'title company' }
            })
            .sort({ scheduledAt: 1 });

        res.json(interviews);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get interview status (completed rounds) for an application
// @route   GET /api/interviews/status/:applicationId
// @access  Private (Company)
exports.getInterviewStatus = async (req, res) => {
    try {
        // Return all interviews (completed + scheduled) for the application
        const allInterviews = await Interview.find({
            applicationId: req.params.applicationId
        }).sort({ createdAt: -1 });

        // Only completed rounds count for gate-keeping (Round 1 pass check)
        const completedRounds = allInterviews
            .filter(i => i.status === 'Completed')
            .map(i => i.round);

        res.json({
            completedRounds,
            interviews: allInterviews // Return all including Scheduled HR interviews
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Schedule Round 2 – HR Interview (Video Call) with rescheduling support
// @route   POST /api/interviews/schedule-hr
// @access  Private (Company)
exports.scheduleHRInterview = async (req, res) => {
    try {
        const { applicationId, round2Date, round2Time, meetingLink, notes } = req.body;

        if (!applicationId || !round2Date || !round2Time || !meetingLink) {
            return res.status(400).json({ msg: 'Application ID, date, time, and meeting link are required.' });
        }

        const application = await Application.findById(applicationId)
            .populate('jobId')
            .populate('userId', 'name email');

        if (!application) {
            return res.status(404).json({ msg: 'Application not found.' });
        }

        // Authorization: only the company that posted this job can schedule
        const job = application.jobId;
        if (!job) return res.status(404).json({ msg: 'Job not found.' });
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized to schedule interview for this application.' });
        }

        // Strict check: Round 1 must be PASSED (interviewStage must be 'Round 2')
        const isRound2 = ['Round 2', 'Round 2 Scheduled', 'Round 2 \u2013 HR Interview Scheduled'].includes(application.interviewStage);
        if (!isRound2) {
            return res.status(403).json({
                msg: 'Cannot schedule Round 2. Candidate has not been moved to Round 2 stage yet.'
            });
        }

        const round1Interview = await Interview.findOne({
            applicationId: application._id,
            round: 'Round 1',
            result: 'Passed'
        });

        if (!round1Interview) {
            return res.status(403).json({
                msg: 'Cannot schedule HR Interview. Candidate has not passed Round 1 (Technical Assessment).'
            });
        }

        // Combine date and time into a single Date object (timezone-aware)
        // round2Date format: YYYY-MM-DD, round2Time format: HH:mm
        const scheduledAt = new Date(`${round2Date}T${round2Time}:00`);
        if (isNaN(scheduledAt.getTime())) {
            return res.status(400).json({ msg: 'Invalid date or time format.' });
        }

        // Upsert: update existing Round 2 interview if present, otherwise create new one
        let hrInterview = await Interview.findOne({
            applicationId: application._id,
            round: 'Round 2',
            status: { $in: ['Scheduled', 'Pending'] }
        });

        const isRescheduling = !!hrInterview;

        if (isRescheduling) {
            // Update existing interview
            hrInterview.scheduledAt = scheduledAt;
            hrInterview.videoLink = meetingLink;
            hrInterview.notes = notes || '';
            hrInterview.status = 'Scheduled';
            await hrInterview.save();
        } else {
            // Create new interview document
            hrInterview = new Interview({
                applicationId: application._id,
                interviewType: 'Scheduled',
                round: 'Round 2',
                method: 'Video Call',
                scheduledAt,
                videoLink: meetingLink,
                notes: notes || '',
                status: 'Scheduled'
            });
            await hrInterview.save();
        }

        // Update application stage and store scheduling info
        application.status = 'Interviewing';
        application.interviewStage = 'Round 2 Scheduled';
        application.round2Date = round2Date;
        application.round2Time = round2Time;
        application.meetingLink = meetingLink;
        application.round2Notes = notes || '';
        application.round2Status = 'Scheduled'; // Reset status on (re)schedule
        await application.save();

        // Send notification email to candidate
        const sendEmail = require('../utils/sendEmail');

        // Format date/time for email display
        const dateDisplay = scheduledAt.toLocaleDateString('en-IN', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        const timeDisplay = scheduledAt.toLocaleTimeString('en-IN', {
            hour: '2-digit', minute: '2-digit', hour12: true
        });

        const emailAction = isRescheduling ? 'Rescheduled' : 'Scheduled';
        const candidateEmailSubject = `Round 2 HR Interview ${emailAction} – ${job.title} at ${job.company}`;
        const candidateEmailContent = `
Dear ${application.applicantDetails.name},

${isRescheduling
                ? `Your Round 2 HR Interview for the position of ${job.title} at ${job.company} has been RESCHEDULED.`
                : `Congratulations on clearing the Technical Assessment (Round 1)!\n\nWe are pleased to inform you that your HR Interview (Round 2) has been scheduled for the position of ${job.title} at ${job.company}.`
            }

────────────────────────────────
  INTERVIEW DETAILS
────────────────────────────────
  Round        : Round 2 – HR Interview
  Company      : ${job.company}
  Position     : ${job.title}
  Method       : Video Call
  Date         : ${dateDisplay}
  Time         : ${timeDisplay}
  Meeting Link : ${meetingLink}
${notes ? `  Notes        : ${notes}` : ''}
────────────────────────────────

Instructions:
  • Join the meeting 5 minutes before the scheduled time.
  • Ensure a stable internet connection and working camera/microphone.
  • Keep your identity documents ready if requested.
  • The meeting link above is unique to your interview session.

We look forward to speaking with you!

Best regards,
${job.company} Recruitment Team
        `.trim();

        let emailSent = true;
        try {
            await sendEmail(application.applicantDetails.email, candidateEmailSubject, candidateEmailContent);
            console.log(`[Round 2 Schedule] Email sent to candidate: ${application.applicantDetails.email}`);
        } catch (emailErr) {
            console.error('[Round 2 Schedule] Email failed:', emailErr.message);
            emailSent = false;
        }

        res.json({
            msg: isRescheduling
                ? 'Round 2 Interview rescheduled successfully.'
                : 'Round 2 Interview scheduled successfully. Email sent to candidate.',
            emailSent,
            interview: hrInterview
        });
    } catch (err) {
        console.error('[scheduleHRInterview] Error:', err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// @desc    Get all passed Round 1 interviews for a company
// @route   GET /api/interviews/passed
// @access  Private (Company)
exports.getPassedInterviews = async (req, res) => {
    try {
        const jobs = await Job.find({ companyId: req.user.id });
        const jobIds = jobs.map(job => job._id);

        const applications = await Application.find({ jobId: { $in: jobIds } });
        const appIds = applications.map(app => app._id);

        const interviews = await Interview.find({
            applicationId: { $in: appIds },
            round: 'Round 1',
            result: 'Passed'
        })
            .populate({
                path: 'applicationId',
                populate: { path: 'jobId', select: 'title company' }
            })
            .sort({ completedAt: -1 });

        res.json(interviews);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Schedule Round 3 – Offline Interview
// @route   POST /api/interviews/schedule-r3
// @access  Private (Company)
exports.scheduleRound3 = async (req, res) => {
    try {
        const { applicationId, round3Date, round3Time, round3Location, salaryOffered, notes } = req.body;

        console.log(`[Round 3] Starting schedule for App: ${applicationId}`);

        if (!applicationId || !round3Date || !round3Time || !round3Location) {
            return res.status(400).json({ msg: 'Application ID, date, time, and location are required.' });
        }

        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) {
            console.error(`[Round 3] Application not found: ${applicationId}`);
            return res.status(404).json({ msg: 'Application not found.' });
        }

        // Authorization check
        const job = application.jobId;
        if (!job) {
            console.error(`[Round 3] Job not found for application: ${applicationId}`);
            return res.status(404).json({ msg: 'Job not found.' });
        }
        if (job.companyId.toString() !== req.user.id) {
            console.error(`[Round 3] Unauthorized attempt by user: ${req.user.id}`);
            return res.status(401).json({ msg: 'Not authorized.' });
        }

        // Validate Round 2 is completed
        if (application.round2Status !== 'Completed') {
            console.error(`[Round 3] Round 2 not completed for application: ${applicationId}`);
            return res.status(400).json({ msg: 'Round 2 must be marked as Completed before scheduling Round 3.' });
        }

        // Combine date and time and validate
        const scheduledAt = new Date(`${round3Date}T${round3Time}:00`);
        if (isNaN(scheduledAt.getTime())) {
            console.error(`[Round 3] Invalid date/time: ${round3Date} ${round3Time}`);
            return res.status(400).json({ msg: 'Invalid date or time format.' });
        }

        const dateStr = scheduledAt.toLocaleDateString('en-IN', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        // Check for existing Round 3 interview (Rescheduling support)
        let r3Interview = await Interview.findOne({
            applicationId: application._id,
            round: 'Round 3'
        });

        const isRescheduling = !!r3Interview;

        if (!isRescheduling && !salaryOffered) {
            return res.status(400).json({ msg: 'Salary offered is required for initial scheduling.' });
        }

        if (isRescheduling) {
            console.log(`[Round 3] Rescheduling existing interview: ${r3Interview._id}`);
            r3Interview.scheduledAt = scheduledAt;
            r3Interview.method = 'Offline';
            r3Interview.notes = notes || '';
            r3Interview.status = 'Scheduled';
            await r3Interview.save();
        } else {
            console.log(`[Round 3] Creating new interview record`);
            // Create a new Interview record for Round 3
            r3Interview = new Interview({
                applicationId,
                interviewType: 'Scheduled',
                round: 'Round 3',
                method: 'Offline',
                scheduledAt,
                status: 'Scheduled',
                notes: notes || ''
            });
            await r3Interview.save();
        }

        // Update application
        application.status = 'Interviewing';
        application.interviewStage = 'Round 3 Scheduled';
        application.round3Date = round3Date;
        application.round3Time = round3Time;
        application.round3Location = round3Location;
        // Only update salary if provided (it should be provided for initial scheduling)
        if (salaryOffered) {
            application.salaryOffered = salaryOffered;
        }
        application.round3Notes = notes || '';
        await application.save();

        console.log(`[Round 3] Application updated successfully. Preparing email...`);

        // Create formal HTML Interview Letter
        const htmlContent = generateInterviewLetter({
            candidateName: application.applicantDetails.name,
            jobTitle: job.title,
            companyName: job.company,
            round: 'Round 3 (Offline Selection)',
            type: round3Location.toLowerCase().includes('http') ? 'Video/Online' : 'In-Person / Office Visit',
            date: dateStr,
            time: round3Time,
            location: round3Location,
            hrName: req.user.name || 'Hiring Manager',
            website: job.website
        });

        const subject = `OFFICIAL INTERVIEW LETTER: ${job.title} – ${job.company}`;

        const textContent = `
Dear ${application.applicantDetails.name},

You have been scheduled for Round 3 (Final Selection) for the position of ${job.title} at ${job.company}.

INTERVIEW DETAILS:
------------------
Position: ${job.title}
Date: ${dateStr}
Time: ${round3Time}
Location: ${round3Location}

Best regards,
${job.company} HR Team
        `.trim();

        try {
            if (!application.applicantDetails.email) {
                throw new Error('Applicant email missing.');
            }
            await sendEmail(application.applicantDetails.email, subject, textContent, htmlContent);
            console.log(`[Round 3 Schedule] Formal letter successfully sent to: ${application.applicantDetails.email}`);
        } catch (emailErr) {
            console.error('[Round 3 Schedule] Email delivery failed:', emailErr.message);
            // If email fails, return 400 so the user knows it didn't complete fully
            return res.status(400).json({
                msg: 'Interview details saved, but failed to send invitation email. Please check your email configuration.',
                error: emailErr.message
            });
        }

        res.json({
            msg: isRescheduling ? 'Round 3 interview rescheduled.' : 'Round 3 scheduled successfully.',
            emailSent: true,
            isRescheduling
        });
    } catch (err) {
        console.error(`[Round 3] Server Error:`, err.message);
        if (err.code === 11000) {
            return res.status(500).json({ msg: 'Database Error: A scheduling conflict occurred. Please try again.' });
        }
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};


// @desc    Reject Application after Round 2
// @route   POST /api/interviews/reject-r2
// @access  Private (Company)
exports.rejectRound2 = async (req, res) => {
    try {
        const { applicationId, rejectionReason } = req.body;

        if (!applicationId || !rejectionReason) {
            return res.status(400).json({ msg: 'Application ID and rejection reason are required.' });
        }

        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) return res.status(404).json({ msg: 'Application not found.' });

        // Authorization check
        const job = application.jobId;
        if (!job) return res.status(404).json({ msg: 'Job not found.' });
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized.' });
        }

        // Validate Round 2 is completed
        if (application.round2Status !== 'Completed') {
            return res.status(400).json({ msg: 'Round 2 must be marked as Completed before rejecting.' });
        }

        // Update application
        application.status = 'Rejected';
        application.rejectionReason = rejectionReason;
        application.rejectedAt = Date.now();
        await application.save();

        // Send Email
        const sendEmail = require('../utils/sendEmail');
        const subject = `Application Status Update: ${job.title} at ${job.company}`;
        const content = `
Dear ${application.applicantDetails.name},

Thank you for your interest in the ${job.title} position at ${job.company} and for participating in Round 2.

We regret to inform you that we will not be moving forward with your application at this time.

Reason: ${rejectionReason}

We wish you all the best in your future endeavors.

Best regards,
${job.company} Team
        `.trim();

        try {
            await sendEmail(application.applicantDetails.email, subject, content);
            console.log(`[Round 2 Reject] Email sent to: ${application.applicantDetails.email}`);
        } catch (emailErr) {
            console.error('[Round 2 Reject] Email failed:', emailErr.message);
            return res.status(400).json({
                msg: 'Failed to send rejection email. Please check your email configuration.',
                error: emailErr.message
            });
        }

        res.json({ msg: 'Application rejected and email sent successfully.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Mark Round 2 Interview as Completed
// @route   POST /api/interviews/complete-r2
// @access  Private (Company)
exports.completeRound2Interview = async (req, res) => {
    try {
        const { applicationId } = req.body;

        const application = await Application.findById(applicationId);
        if (!application) return res.status(404).json({ msg: 'Application not found.' });

        // Authorization check
        const job = await Job.findById(application.jobId);
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized.' });
        }

        // Update application status
        application.round2Status = 'Completed';
        await application.save();

        // Also update the Interview record to keep them in sync
        const interview = await Interview.findOneAndUpdate(
            { applicationId, round: 'Round 2', status: 'Scheduled' },
            { status: 'Completed' },
            { new: true }
        );

        res.json({ msg: 'Round 2 Interview marked as Completed.', application, interview });
    } catch (err) {
        console.error(err.message);
    }
};

// @desc    Mark Round 3 Interview as Completed
// @route   POST /api/interviews/complete-r3
// @access  Private (Company)
exports.completeRound3Interview = async (req, res) => {
    try {
        const { applicationId } = req.body;

        const application = await Application.findById(applicationId);
        if (!application) return res.status(404).json({ msg: 'Application not found.' });

        // Authorization check
        const job = await Job.findById(application.jobId);
        if (!job) return res.status(404).json({ msg: 'Job not found.' });
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized.' });
        }

        // Update round3Status
        application.round3Status = 'Completed';
        await application.save();

        // Also update the Interview record to keep them in sync
        const interview = await Interview.findOneAndUpdate(
            { applicationId, round: 'Round 3', status: 'Scheduled' },
            { status: 'Completed' },
            { new: true }
        );

        res.json({ msg: 'Round 3 Interview marked as Completed.', application, interview });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

/**
 * Generates a formal Offer Letter HTML template
 */
const generateOfferLetter = ({
    candidateName,
    companyName,
    jobRole,
    offeredSalary,
    workLocation,
    joiningDate,
    reportingManager,
    website
}) => {
    const today = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f7f9; }
                .container { max-width: 650px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e8ed; }
                .header { background: linear-gradient(135deg, #065f46 0%, #10b981 100%); color: white; padding: 45px 35px; text-align: center; }
                .header h1 { margin: 0 0 6px 0; font-size: 26px; letter-spacing: 1.5px; text-transform: uppercase; }
                .header p { margin: 0; font-size: 13px; opacity: 0.85; }
                .content { padding: 40px 35px; }
                .content p { margin-bottom: 18px; color: #475569; font-size: 15px; }
                .details-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 25px; margin: 28px 0; }
                .detail-row { display: flex; margin-bottom: 14px; border-bottom: 1px dashed #d1fae5; padding-bottom: 10px; }
                .detail-row:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
                .detail-label { font-weight: 800; width: 170px; color: #065f46; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; flex-shrink: 0; }
                .detail-value { font-weight: 600; color: #1e293b; font-size: 14px; flex: 1; }
                .closing-box { background: #f8fafc; border-left: 4px solid #10b981; padding: 20px 24px; border-radius: 0 8px 8px 0; margin-top: 30px; }
                .footer { background: #f1f5f9; padding: 22px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
                .congrats { color: #065f46; font-size: 17px; font-weight: 800; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Offer Letter</h1>
                    <p>Congratulations on your selection!</p>
                </div>
                <div class="content">
                    <p>Date: <strong>${today}</strong></p>
                    <p>Dear <strong class="congrats">${candidateName}</strong>,</p>
                    <p>We are delighted to extend this <strong>Official Offer of Employment</strong> to you for the position of <strong>${jobRole}</strong> at <strong>${companyName}</strong>.</p>
                    <p>After a thorough evaluation of your skills and performance across all interview rounds, we believe you are an excellent fit for our team. We are excited about the value you will bring to our organization.</p>

                    <div class="details-box">
                        <div class="detail-row"><div class="detail-label">Company</div><div class="detail-value">${companyName}</div></div>
                        <div class="detail-row"><div class="detail-label">Candidate Name</div><div class="detail-value">${candidateName}</div></div>
                        <div class="detail-row"><div class="detail-label">Job Role</div><div class="detail-value">${jobRole}</div></div>
                        <div class="detail-row"><div class="detail-label">Offered Salary</div><div class="detail-value">${offeredSalary}</div></div>
                        <div class="detail-row"><div class="detail-label">Work Location</div><div class="detail-value">${workLocation}</div></div>
                        ${joiningDate ? `<div class="detail-row"><div class="detail-label">Joining Date</div><div class="detail-value">${joiningDate}</div></div>` : ''}
                        ${reportingManager ? `<div class="detail-row"><div class="detail-label">Reporting Manager</div><div class="detail-value">${reportingManager}</div></div>` : ''}
                    </div>

                    <p>Please review the above details carefully. You are kindly requested to confirm your acceptance of this offer within <strong>3 business days</strong> of receiving this letter.</p>

                    <p>If you have any questions or require any clarification, please do not hesitate to reach out to our HR team. We look forward to welcoming you aboard!</p>

                    <div class="closing-box">
                        <p style="margin:0; color:#065f46; font-weight:700;">Warm Regards,</p>
                        <p style="margin:4px 0 0 0; color:#1e293b; font-size:16px; font-weight:800;">${companyName} – Recruitment Team</p>
                        ${website ? `<p style="margin:6px 0 0 0;"><a href="${website}" style="color:#10b981; font-size:12px;">${website.replace(/^https?:\/\//, '')}</a></p>` : ''}
                    </div>
                </div>
                <div class="footer">
                    &copy; 2026 ${companyName}. This is an official offer letter generated by our recruitment system.
                </div>
            </div>
        </body>
        </html>
    `;
};

// @desc    Select candidate after Round 3 – send Offer Letter
// @route   POST /api/interviews/select-r3
// @access  Private (Company)
exports.selectRound3 = async (req, res) => {
    try {
        const { applicationId } = req.body;

        if (!applicationId) {
            return res.status(400).json({ msg: 'Application ID is required.' });
        }

        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) return res.status(404).json({ msg: 'Application not found.' });

        const job = application.jobId;
        if (!job) return res.status(404).json({ msg: 'Job not found.' });
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized.' });
        }

        // Guard: Round 3 must be completed
        if (application.round3Status !== 'Completed') {
            return res.status(400).json({ msg: 'Round 3 must be marked as Completed before selecting the candidate.' });
        }

        // Guard: decision must not already be made
        if (application.finalStatus !== 'Pending') {
            return res.status(400).json({ msg: 'A final decision has already been made for this application.' });
        }

        // Update application
        application.status = 'Selected – Offer Released';
        application.finalStatus = 'Selected';
        application.offerLetterSent = true;
        await application.save();

        // --- UPDATE VACANCY COUNT ---
        job.filledVacancies = (job.filledVacancies || 0) + 1;
        if (job.filledVacancies >= job.totalVacancies) {
            job.hiringStatus = 'CLOSED';
            job.status = 'Closed';
            console.log(`[Vacancy Control] Job ${job._id} is now CLOSED as all ${job.totalVacancies} vacancies are filled.`);
        }
        await job.save();
        // ----------------------------

        // Build and send Offer Letter email
        const htmlContent = generateOfferLetter({
            candidateName: application.applicantDetails.name,
            companyName: job.company,
            jobRole: job.title,
            offeredSalary: application.salaryOffered || job.salary || 'As Discussed',
            workLocation: application.round3Location || job.location || 'As Discussed',
            joiningDate: null,
            reportingManager: null,
            website: job.website
        });

        const subject = `🎉 Offer Letter – ${job.title} at ${job.company}`;
        const textContent = `
Dear ${application.applicantDetails.name},

Congratulations! We are thrilled to offer you the position of ${job.title} at ${job.company}.

OFFER DETAILS:
──────────────────────────────
  Company       : ${job.company}
  Job Role      : ${job.title}
  Offered Salary: ${application.salaryOffered || job.salary || 'As Discussed'}
  Work Location : ${application.round3Location || job.location || 'As Discussed'}
──────────────────────────────

Please confirm your acceptance within 3 business days.

We look forward to welcoming you to the team!

Best regards,
${job.company} – Recruitment Team
        `.trim();

        try {
            await sendEmail(application.applicantDetails.email, subject, textContent, htmlContent);
            console.log(`[Select R3] Offer letter sent to: ${application.applicantDetails.email}`);
        } catch (emailErr) {
            console.error('[Select R3] Email failed:', emailErr.message);
        }

        res.json({ msg: 'Candidate selected and offer letter sent successfully.', application });
    } catch (err) {
        console.error('[selectRound3] Error:', err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// @desc    Reject candidate after Round 3
// @route   POST /api/interviews/reject-r3
// @access  Private (Company)
exports.rejectRound3 = async (req, res) => {
    try {
        const { applicationId, rejectionReason } = req.body;

        if (!applicationId || !rejectionReason) {
            return res.status(400).json({ msg: 'Application ID and rejection reason are required.' });
        }

        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) return res.status(404).json({ msg: 'Application not found.' });

        const job = application.jobId;
        if (!job) return res.status(404).json({ msg: 'Job not found.' });
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized.' });
        }

        // Guard: Round 3 must be completed
        if (application.round3Status !== 'Completed') {
            return res.status(400).json({ msg: 'Round 3 must be marked as Completed before rejecting the candidate.' });
        }

        // Guard: decision must not already be made
        if (application.finalStatus !== 'Pending') {
            return res.status(400).json({ msg: 'A final decision has already been made for this application.' });
        }

        // Update application
        application.status = 'Rejected';
        application.finalStatus = 'Rejected';
        application.rejectionReason = rejectionReason;
        application.rejectedAt = new Date();
        await application.save();

        // Send rejection email
        const subject = `Application Update – ${job.title} at ${job.company}`;
        const textContent = `
Dear ${application.applicantDetails.name},

Thank you for your time and effort throughout the interview process for the position of ${job.title} at ${job.company}.

After thorough deliberation, we regret to inform you that we will not be proceeding with your application at this time.

Reason: ${rejectionReason}

We truly appreciate the dedication you showed during all three rounds of our selection process. We encourage you to apply for future openings that match your profile.

We wish you all the very best in your professional journey.

Best regards,
${job.company} – Recruitment Team
        `.trim();

        try {
            await sendEmail(application.applicantDetails.email, subject, textContent);
            console.log(`[Reject R3] Rejection email sent to: ${application.applicantDetails.email}`);
        } catch (emailErr) {
            console.error('[Reject R3] Email failed:', emailErr.message);
        }

        res.json({ msg: 'Application rejected and email sent successfully.', application });
    } catch (err) {
        console.error('[rejectRound3] Error:', err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// --- Face Verification & Monitoring ---
const CameraVerification = require('../models/CameraVerification');

exports.verifyFace = async (req, res) => {
    try {
        const { capturedImage } = req.body;
        const interview = await Interview.findOne({ token: req.params.token })
            .populate({
                path: 'applicationId',
                populate: [
                    { path: 'userId', select: 'name email' },
                    { path: 'jobId', select: 'title company companyId' }
                ]
            });

        if (!interview) {
            return res.status(404).json({ msg: 'Interview link not found' });
        }

        const application = interview.applicationId;
        const job = application.jobId;

        // Skip Camera verification for Round 4 / HR rounds automatically
        if (interview.round === 'Round 4' || application.interviewStage === 'HR Interview') {
            return res.json({ msg: 'Identity Verified', verified: true, faceMatchScore: 100 });
        }

        // Mock verification logic
        let faceMatchScore = 95;
        let verified = true;
        let malpracticeFlag = false;
        let malpracticeReason = "";

        // Example checking (in a real system we would use AWS Rekognition or face-api logic here)
        if (!capturedImage) {
            faceMatchScore = 0;
            verified = false;
            malpracticeFlag = true;
            malpracticeReason = "No face detected";
        }

        // Simulating the result matching: For testing purposes, we assume a verified response if we have an image
        const verification = new CameraVerification({
            candidateId: application.userId ? application.userId._id : application._id, // Fallback if guest app
            jobId: job._id,
            interviewId: interview._id,
            roundNumber: interview.round,
            faceMatchScore,
            verificationStatus: verified ? 'Verified' : 'Failed',
            malpracticeFlag,
            malpracticeReason,
            capturedImage
        });

        await verification.save();

        if (malpracticeFlag) {
            // Alert company logic
            const companyUser = await User.findById(job.companyId);
            if (companyUser) {
                const sendEmail = require('../utils/sendEmail');
                const subject = `Malpractice Alert: ${application.applicantDetails.name}`;
                const content = `Potential malpractice detected.\n\nThe face detected during the interview does not match the candidate's application photo.\n\nDetails:\nCandidate Name: ${application.applicantDetails.name}\nJob Role: ${job.title}\nRound: ${interview.round}\nTimestamp: ${new Date().toLocaleString()}\nReason: ${malpracticeReason}`;

                await sendEmail(companyUser.email, subject, content);
            }
            return res.status(400).json({ msg: 'Face Mismatch Detected', verified: false, faceMatchScore });
        }

        res.json({ msg: 'Identity Verified', verified: true, faceMatchScore });
    } catch (err) {
        console.error('Verify face error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.monitorInterview = async (req, res) => {
    try {
        const { capturedImage, reason } = req.body; // e.g., 'No face detected', 'Multiple faces detected', 'Face mismatch'
        const interview = await Interview.findOne({ token: req.params.token })
            .populate({
                path: 'applicationId',
                populate: [
                    { path: 'userId', select: 'name email' },
                    { path: 'jobId', select: 'title company companyId' }
                ]
            });

        if (!interview) return res.status(404).json({ msg: 'Interview link not found' });

        const application = interview.applicationId;
        const job = application.jobId;

        const verification = new CameraVerification({
            candidateId: application.userId ? application.userId._id : application._id,
            jobId: job._id,
            interviewId: interview._id,
            roundNumber: interview.round,
            faceMatchScore: reason ? 0 : 90,
            verificationStatus: reason ? 'Failed' : 'Verified',
            malpracticeFlag: !!reason,
            malpracticeReason: reason || '',
            capturedImage
        });

        await verification.save();

        if (reason) {
            // Log in the interview main history
            interview.proctoringLogs.push({
                eventType: reason,
                timestamp: new Date(),
                description: `Camera monitoring flagged: ${reason}`
            });
            // Update score
            interview.integrityScore = Math.max(0, interview.integrityScore - 15);
            interview.hasMalpractice = true;
            await interview.save();

            // Send Alert to Company
            const companyUser = await User.findById(job.companyId);
            if (companyUser) {
                const sendEmail = require('../utils/sendEmail');
                const subject = `Malpractice Alert: ${application.applicantDetails.name} (${reason})`;
                const content = `Potential malpractice detected during continuous monitoring.\n\nEvent: ${reason}\n\nCandidate Name: ${application.applicantDetails.name}\nJob Role: ${job.title}\nRound: ${interview.round}\nTimestamp: ${new Date().toLocaleString()}`;
                await sendEmail(companyUser.email, subject, content);
            }
        }

        res.json({ msg: 'Monitored successfully logged' });
    } catch (err) {
        console.error('Monitoring error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.logProctoringEvent = async (req, res) => {
    try {
        const { eventType, description } = req.body;
        const interview = await Interview.findOne({ token: req.params.token })
            .populate({
                path: 'applicationId',
                populate: [
                    { path: 'userId', select: 'name email' },
                    { path: 'jobId', select: 'title company companyId' }
                ]
            });

        if (!interview) return res.status(404).json({ msg: 'Interview link not found' });
        if (interview.round === 'Round 4') return res.json({ msg: 'HR Round, ignoring proactive checks' });

        interview.proctoringLogs.push({
            eventType,
            timestamp: new Date(),
            description: description || eventType
        });

        // Calculate severity
        if (eventType === 'Tab Switch') {
            interview.integrityScore = Math.max(0, interview.integrityScore - 5);
            // Count tab switches
            const tabSwitches = interview.proctoringLogs.filter(log => log.eventType === 'Tab Switch').length;
            if (tabSwitches >= 3) {
                interview.hasMalpractice = true;
            }
        } else if (eventType === 'Copy Paste') {
            interview.integrityScore = Math.max(0, interview.integrityScore - 10);
            interview.hasMalpractice = true;
        } else {
            interview.integrityScore = Math.max(0, interview.integrityScore - 5);
        }

        await interview.save();

        if (interview.hasMalpractice) {
            const application = interview.applicationId;
            const job = application.jobId;
            const companyUser = await User.findById(job.companyId);
            if (companyUser) {
                const sendEmail = require('../utils/sendEmail');
                const subject = `AI Proctor Alert: Suspected Malpractice for ${application.applicantDetails.name}`;
                const content = `An AI Proctor alert was generated for your interview session.\n\nCandidate Name: ${application.applicantDetails.name}\nJob Role: ${job.title}\nRound: ${interview.round}\nEvent: ${eventType}\nDescription: ${description}\n\nReview the dashboard for a full detailed history.`;
                await sendEmail(companyUser.email, subject, content).catch(e => console.error(e));
            }
            return res.status(400).json({ msg: 'Malpractice threshold reached' }); // Can be handled on frontend
        }

        res.json({ msg: 'Logged successfully', integrityScore: interview.integrityScore });
    } catch (err) {
        console.error('Proctoring log error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};

/**
 * @desc Get all malpractice alerts for candidates applied to company jobs
 */
exports.getMalpracticeAlerts = async (req, res) => {
    try {
        // Fetch jobs for the company
        const jobs = await Job.find({ companyId: req.user.id });
        const jobIds = jobs.map(j => j._id);

        // Fetch applications for those jobs
        const applications = await Application.find({ jobId: { $in: jobIds } });
        const appIds = applications.map(a => a._id);

        // Fetch interviews with proctoring logs for these applications
        const interviews = await Interview.find({
            applicationId: { $in: appIds },
            proctoringLogs: { $exists: true, $not: { $size: 0 } }
        }).populate({
            path: 'applicationId',
            populate: [
                { path: 'userId', select: 'name email' },
                { path: 'jobId', select: 'title' }
            ]
        }).sort({ updatedAt: -1 });

        // Flatten or format alerts for consumption
        const alerts = [];
        interviews.forEach(interview => {
            interview.proctoringLogs.slice().reverse().forEach(log => {
                alerts.push({
                    _id: interview._id + "_" + log.timestamp.getTime(),
                    candidateName: interview.applicationId.applicantDetails?.name || interview.applicationId.userId?.name || 'Candidate',
                    jobTitle: interview.applicationId.jobId?.title || 'Unknown Position',
                    round: interview.round,
                    eventType: log.eventType,
                    timestamp: log.timestamp,
                    description: log.description,
                    integrityScore: interview.integrityScore,
                    hasMalpractice: interview.hasMalpractice,
                    applicationId: interview.applicationId._id
                });
            });
        });

        res.json(alerts);
    } catch (err) {
        console.error('Get alerts error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};

/**
 * @desc    Schedule any specific round in the interview flow
 * @route   POST /api/interviews/schedule-round
 */
exports.scheduleInterviewRound = async (req, res) => {
    try {
        const { applicationId, roundNumber, scheduledAt, scheduledTime, method, videoLink, location, instructions, notes } = req.body;

        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) return res.status(404).json({ msg: 'Application not found' });

        // Auth Check
        const job = application.jobId;
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const flowIndex = application.interviewFlow.findIndex(r => r.roundNumber === parseInt(roundNumber));
        if (flowIndex === -1) return res.status(400).json({ msg: 'Invalid round number' });

        const round = application.interviewFlow[flowIndex];

        // Strict Check: Must be Pending (Unlocked) or already Scheduled (Rescheduling)
        if (round.status !== 'Pending' && round.status !== 'Scheduled') {
            return res.status(400).json({ msg: `Cannot schedule this round. Status is ${round.status}. Previous rounds must be passed first.` });
        }

        // Update Flow
        round.status = 'Scheduled';
        round.scheduledAt = scheduledAt;
        round.scheduledTime = scheduledTime;
        round.method = method || 'Video Call';
        round.videoLink = videoLink;
        round.location = location;
        round.instructions = instructions;
        round.notes = notes;

        application.interviewStage = `${round.roundName} Scheduled`;
        // Always update status to Interviewing when any round is scheduled
        if (application.status === 'Applied' || application.status === 'Under Review') {
            application.status = 'Interviewing';
        }
        await application.save();

        // Create/Update Interview Document
        let interview = await Interview.findOne({ applicationId, round: `Round ${roundNumber}` });
        if (interview) {
            interview.scheduledAt = scheduledAt;
            interview.videoLink = videoLink;
            interview.method = method || 'Video Call';
            interview.status = 'Scheduled';
            await interview.save();
        } else {
            interview = new Interview({
                applicationId,
                interviewType: 'Scheduled',
                round: `Round ${roundNumber}`,
                scheduledAt,
                videoLink,
                method: method || 'Video Call',
                status: 'Scheduled'
            });
            await interview.save();
        }

        // Send Email
        const emailContent = generateInterviewLetter({
            candidateName: application.applicantDetails.name,
            jobTitle: job.title,
            companyName: job.company,
            round: round.roundName,
            type: round.roundType,
            date: new Date(scheduledAt).toLocaleDateString(),
            time: scheduledTime,
            location: location || videoLink || 'Online',
            hrName: req.user.name || 'HR Team',
            website: job.website
        });

        await sendEmail(application.applicantDetails.email, `Interview Scheduled: ${round.roundName} - ${job.company}`, `Your ${round.roundName} is scheduled.`, emailContent);

        res.json({ msg: `${round.roundName} scheduled successfully`, application });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

/**
 * @desc    Evaluate any completed round (Pass/Fail)
 * @route   POST /api/interviews/evaluate-round
 */
exports.evaluateInterviewRound = async (req, res) => {
    try {
        const { applicationId, roundNumber, result, feedback } = req.body;

        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) return res.status(404).json({ msg: 'Application not found' });

        // Auth Check
        const job = application.jobId;
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const flowIndex = application.interviewFlow.findIndex(r => r.roundNumber === parseInt(roundNumber));
        if (flowIndex === -1) return res.status(400).json({ msg: 'Invalid round number' });

        const round = application.interviewFlow[flowIndex];

        // Update Round Status
        round.status = result === 'Passed' ? 'Passed' : 'Failed';
        round.feedback = feedback;

        if (result === 'Passed') {
            // Unlock next round if exists
            if (application.interviewFlow[flowIndex + 1]) {
                application.interviewFlow[flowIndex + 1].status = 'Pending';
                application.interviewStage = `Passed ${round.roundName}`;
                application.currentRoundIndex = flowIndex + 1;
            } else {
                // Last round passed
                application.status = 'Selected';
                application.interviewStage = 'All Rounds Completed';
            }
        } else {
            application.status = 'Rejected';
            application.rejectionReason = feedback || `${round.roundName} evaluation failed.`;
            application.rejectedAt = new Date();
        }

        await application.save();

        // Also update Interview Doc status
        await Interview.findOneAndUpdate(
            { applicationId, round: `Round ${roundNumber}` },
            { result: result === 'Passed' ? 'Passed' : 'Failed', status: 'Completed' }
        );

        res.json({ msg: `Round ${roundNumber} evaluated as ${result}`, application });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
