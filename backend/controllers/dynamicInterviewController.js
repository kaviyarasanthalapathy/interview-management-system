const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Job = require('../models/Job');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const questionBank = require('../data/questionBank');

/**
 * Helper to generate questions based on round type and candidate profile
 */
const generateQuestionsForRound = async (application, roundData) => {
    const { applicantDetails, jobId } = application;
    const roundName = roundData.roundName || "";
    const roundType = roundData.roundType || "";

    let category = "General";
    let count = 5;

    // 1. Identify Round Category and count
    const nameLower = roundName.toLowerCase();

    if (nameLower.includes("advanced technical") || nameLower.includes("technical screening")) {
        category = "Technical";
        count = 10;
    } else if (nameLower.includes("practical") || nameLower.includes("scenario") || nameLower.includes("problem solving")) {
        category = "Scenario";
        count = 7;
    } else if (nameLower.includes("managerial") || nameLower.includes("team fit")) {
        category = "Managerial";
        count = 5;
    } else if (nameLower.includes("hr")) {
        category = "HR";
        count = 5;
    } else if (roundType === "Technical" || roundType === "Advanced Technical") {
        category = "Technical";
        count = 10;
    }

    let selectedQuestions = [];

    // 2. Technical Round Logic (Skill-based)
    if (category === "Technical") {
        // Collect all potential skills: from candidate resume and job requirements
        const candidateSkills = applicantDetails.skills || [];
        const jobSkills = jobId.requiredSkills || [];
        const allSkills = [...new Set([...candidateSkills, ...jobSkills])];

        const targetSkills = allSkills.length > 0 ? allSkills : ["General"];

        let skillIndex = 0;
        let attempts = 0;
        while (selectedQuestions.length < count && attempts < 150) {
            const skill = targetSkills[skillIndex % targetSkills.length];
            const bank = questionBank[skill] || questionBank["General"];

            if (bank) {
                const q = bank[Math.floor(Math.random() * bank.length)];
                // Avoid duplicates
                if (!selectedQuestions.some(existing => existing.question === q.question)) {
                    selectedQuestions.push({
                        question: q.question,
                        options: q.options,
                        correctAnswer: q.answer,
                        explanation: q.explanation,
                        skill: skill,
                        type: "mcq"
                    });
                }
            }
            skillIndex++;
            attempts++;
        }
    } else {
        // 3. Other Rounds (Category-based)
        const bank = questionBank[category] || questionBank["General"];
        let attempts = 0;
        while (selectedQuestions.length < count && attempts < 100) {
            const q = bank[Math.floor(Math.random() * bank.length)];
            if (!selectedQuestions.some(existing => existing.question === q.question)) {
                selectedQuestions.push({
                    question: q.question,
                    options: q.options,
                    correctAnswer: q.answer,
                    explanation: q.explanation,
                    skill: category,
                    type: "mcq"
                });
            }
            attempts++;
        }
    }

    // Fill with General if still short
    if (selectedQuestions.length < count) {
        const bank = questionBank["General"];
        let attempts = 0;
        while (selectedQuestions.length < count && attempts < 50) {
            const q = bank[Math.floor(Math.random() * bank.length)];
            if (!selectedQuestions.some(existing => existing.question === q.question)) {
                selectedQuestions.push({
                    question: q.question,
                    options: q.options,
                    correctAnswer: q.answer,
                    explanation: q.explanation,
                    skill: "General",
                    type: "mcq"
                });
            }
            attempts++;
        }
    }

    return selectedQuestions;
};

// @desc Schedule a round
exports.scheduleRound = async (req, res) => {
    try {
        const { applicationId, roundIndex, scheduledDate, scheduledTime, validUntil, meetingLink, notes } = req.body;
        const application = await Application.findById(applicationId).populate('jobId');
        if (!application) return res.status(404).json({ msg: 'Application not found' });

        const job = application.jobId;
        const roundData = application.interviewFlow[roundIndex];
        if (!roundData) return res.status(400).json({ msg: 'Invalid round index' });

        const isHR = roundData.roundName?.toLowerCase().includes("hr") ||
            roundData.roundType?.toLowerCase().includes("hr");

        // 1. Validation
        if (isHR && !meetingLink) {
            return res.status(400).json({ msg: 'Meeting link is required for HR Round' });
        }

        // Identify if it's an AI Assessment or Scheduled Interview
        // HR round is NEVER AI in this requirement
        const isAI = !isHR;

        let expiresAt = new Date();
        if (validUntil) {
            expiresAt = new Date(`${scheduledDate}T${validUntil}:00`);
        } else {
            // Default 48 hours for AI rounds
            expiresAt.setHours(expiresAt.getHours() + 48);
        }

        const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}:00`);

        let interview = await Interview.findOne({
            applicationId: application._id,
            round: roundData.roundName
        });

        if (!interview) {
            interview = new Interview({
                applicationId: application._id,
                round: roundData.roundName,
                interviewType: isAI ? 'Assessment' : 'Scheduled'
            });
        }

        interview.scheduledAt = scheduledAt;

        if (isAI) {
            interview.token = crypto.randomBytes(32).toString('hex');
            interview.expiresAt = expiresAt;
            // Generate initial questions
            interview.questions = await generateQuestionsForRound(application, roundData);
            interview.videoLink = ''; // No link for AI
        } else {
            interview.videoLink = meetingLink;
            interview.method = 'Video Call';
            interview.token = undefined; // No token for HR
        }

        interview.status = 'Scheduled';
        interview.notes = notes;
        await interview.save();

        // Update application
        application.interviewFlow[roundIndex].status = 'Scheduled';
        application.interviewFlow[roundIndex].scheduledAt = scheduledAt;
        application.interviewFlow[roundIndex].scheduledTime = scheduledTime;
        application.interviewFlow[roundIndex].videoLink = isHR ? meetingLink : '';
        application.interviewFlow[roundIndex].notes = notes;

        application.status = 'Interviewing';
        application.interviewStage = `${roundData.roundName} Scheduled`;
        await application.save();

        // Send Email
        const dateStr = scheduledAt.toLocaleDateString();
        const linkStr = isAI
            ? `${process.env.FRONTEND_URL || 'http://localhost:5173'}/technical-interview/${interview.token}`
            : meetingLink;

        const emailContent = `
Dear ${application.applicantDetails.name},

Your ${roundData.roundName} for ${job.title} at ${job.company} has been scheduled.

Date: ${dateStr}
Time: ${scheduledTime}
Type: ${isAI ? 'AI Assessment (Proctored)' : 'HR Video Call'}
${isAI ? 'Assessment Link' : 'Meeting Link'}: ${linkStr}

${isAI ? 'Instructions: This is an AI-monitored assessment. Please ensure your camera and microphone are working.' : 'Instructions: Please join the meeting link on time.'}

Best regards,
${notes ? `Note from Recruiter: ${notes}\n\n` : ''}${job.company} Hiring Team
`.trim();

        try {
            await sendEmail(application.applicantDetails.email, `Interview Scheduled: ${roundData.roundName}`, emailContent);
        } catch (emailErr) {
            console.error("Email Sending Failed during scheduling:", emailErr.message);
            // We don't block the response if email fails
        }

        res.json({ msg: 'Round scheduled successfully', interview });
    } catch (err) {
        console.error("Schedule Round Error:", err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.verifyToken = async (req, res) => {
    try {
        const interview = await Interview.findOne({ token: req.params.token }).populate({
            path: 'applicationId',
            populate: { path: 'jobId' }
        });
        if (!interview) return res.status(404).json({ msg: 'Invalid token' });
        if (interview.status !== 'Scheduled' && interview.status !== 'Pending') {
            return res.status(400).json({ msg: 'Interview is no longer active' });
        }
        if (interview.expiresAt && interview.expiresAt < new Date()) {
            return res.status(400).json({ msg: 'Interview link expired' });
        }

        res.json({
            id: interview._id,
            jobTitle: interview.applicationId.jobId.title,
            company: interview.applicationId.jobId.company,
            round: interview.round,
            questions: interview.questions.map(q => ({
                question: q.question,
                options: q.options,
                type: q.type,
                skill: q.skill
            }))
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.startInterview = async (req, res) => {
    try {
        const interview = await Interview.findOne({ token: req.params.token }).populate({
            path: 'applicationId',
            populate: { path: 'jobId' }
        });
        if (!interview) return res.status(404).json({ msg: 'Interview not found' });

        if (interview.status === 'Completed') {
            return res.status(400).json({ msg: 'Interview already completed' });
        }

        // Generate questions ONLY when starting if not already present or if we want fresh ones
        if (!interview.questions || interview.questions.length === 0) {
            const application = interview.applicationId;
            const roundData = application.interviewFlow.find(r => r.roundName === interview.round);
            if (roundData) {
                interview.questions = await generateQuestionsForRound(application, roundData);
            }
        }

        if (!interview.startedAt) {
            interview.startedAt = new Date();
            interview.status = 'In Progress'; // Mark as active
            await interview.save();
        }

        res.json({ msg: 'Interview started', startedAt: interview.startedAt, questionsCount: interview.questions.length });
    } catch (err) {
        console.error("Start Interview Error:", err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.submitInterview = async (req, res) => {
    try {
        const { answers } = req.body;
        const interview = await Interview.findOne({ token: req.params.token }).populate('applicationId');
        if (!interview) return res.status(404).json({ msg: 'Not found' });

        let correct = 0;
        interview.questions.forEach(q => {
            const userAns = answers.find(a => a.question === q.question);
            if (userAns && userAns.answer === q.correctAnswer) correct++;
        });

        const scorePercent = (correct / interview.questions.length) * 100;
        const passed = scorePercent >= 80;

        interview.answers = answers;
        interview.score = scorePercent;
        interview.result = passed ? 'Passed' : 'Failed';
        interview.status = 'Completed';
        interview.completedAt = new Date();
        await interview.save();

        const app = await Application.findById(interview.applicationId._id);
        const roundIndex = app.interviewFlow.findIndex(r => r.roundName === interview.round);
        if (roundIndex === -1) return res.status(400).json({ msg: 'Round not found in flow' });

        app.interviewFlow[roundIndex].status = passed ? 'Completed' : 'Failed';
        app.interviewFlow[roundIndex].score = scorePercent;

        if (passed) {
            app.currentRoundIndex = roundIndex + 1;
            app.status = 'Interviewing';
            const nextRound = app.interviewFlow[roundIndex + 1];
            if (nextRound) {
                app.interviewStage = nextRound.roundName || `Round ${roundIndex + 2}`;
            }
        } else {
            app.status = 'Rejected';
            app.rejectionReason = `Failed AI Evaluation in ${app.interviewFlow[roundIndex].roundName} with ${scorePercent}%`;
            app.rejectedAt = new Date();
        }
        await app.save();

        res.json({ msg: 'Submitted successfully', score: scorePercent, passed });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.completeHrRound = async (req, res) => {
    try {
        const { applicationId } = req.body;
        const app = await Application.findById(applicationId);

        const hrIndex = app.interviewFlow.length - 1;
        app.interviewFlow[hrIndex].status = 'Completed';
        await app.save();

        res.json({ msg: 'HR round marked as completed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.finalDecision = async (req, res) => {
    try {
        const { applicationId, decision, rejectionReason, salary, location } = req.body;
        const app = await Application.findById(applicationId).populate('jobId');

        if (decision === 'Selected') {
            app.status = 'Selected';
            app.finalStatus = 'Selected';

            const content = `Dear ${app.applicantDetails.name},
Congratulations! You have been selected for ${app.jobId.title} at ${app.jobId.company}.
Salary: ${salary}
Location: ${location}`;
            await sendEmail(app.applicantDetails.email, 'Offer Letter', content);
        } else {
            app.status = 'Rejected';
            app.finalStatus = 'Rejected';
            app.rejectionReason = rejectionReason;

            const content = `Dear ${app.applicantDetails.name},
Your application has not been selected for the role.
Reason: ${rejectionReason}`;
            await sendEmail(app.applicantDetails.email, 'Application Status', content);
        }
        await app.save();
        res.json({ msg: 'Final decision recorded' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server Error' });
    }
};
