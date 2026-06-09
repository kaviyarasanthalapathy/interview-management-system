const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Allow guest applications if needed, but primarily for logged-in users
    },
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    resumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resume',
        required: false // Optional if they fill details manually, but recommended
    },
    applicantDetails: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String }, // Optional
        skills: [String], // Snapshot of skills at time of application
        education: { type: String }, // New field
        graduationYear: { type: String },
        experience: { type: String }, // New field
        location: { type: String },
        photo: { type: String, required: true }, // New field - path to uploaded file
        coverLetter: { type: String }
    },
    status: {
        type: String,
        enum: ['Applied', 'Under Review', 'Shortlisted', 'Interviewing', 'Selected', 'Rejected', 'Selected – Offer Released', 'Put on Hold'],
        default: 'Applied'
    },
    interviewStage: {
        type: String,
        default: 'Applied'
    },
    round2Date: { type: String },
    round2Time: { type: String },
    meetingLink: { type: String },
    round2Notes: { type: String },
    round2Status: {
        type: String,
        enum: ['Scheduled', 'In Progress', 'Completed'],
        default: 'Scheduled'
    },
    round3Date: { type: String },
    round3Time: { type: String },
    round3Location: { type: String },
    salaryOffered: { type: String },
    round3Notes: { type: String },
    round3Status: {
        type: String,
        enum: ['Scheduled', 'In Progress', 'Completed'],
        default: 'Scheduled'
    },
    finalStatus: {
        type: String,
        enum: ['Pending', 'Selected', 'Rejected'],
        default: 'Pending'
    },
    candidateType: {
        type: String,
        enum: ['Fresher', 'Experienced', 'Unknown'],
        default: 'Unknown'
    },
    interviewFlow: [
        {
            roundNumber: Number,
            roundName: String,
            roundType: String,
            isAutoEvaluated: { type: Boolean, default: false },
            passCriteria: { type: String, default: '' },
            isAutoMove: { type: Boolean, default: false },
            status: {
                type: String,
                enum: ['Locked', 'Pending', 'Scheduled', 'In Progress', 'Completed', 'Passed', 'Failed', 'Skipped'],
                default: 'Locked'
            },
            score: { type: Number, default: 0 },
            feedback: { type: String, default: '' },
            scheduledAt: { type: Date },
            scheduledTime: { type: String },
            method: { type: String, default: 'Video Call' },
            videoLink: { type: String },
            location: { type: String },
            instructions: { type: String },
            notes: { type: String }
        }
    ],
    currentRoundIndex: {
        type: Number,
        default: 0
    },
    offerLetterSent: {
        type: Boolean,
        default: false
    },
    appliedAt: {
        type: Date,
        default: Date.now
    },
    matchPercentage: {
        type: Number,
        default: 0
    },
    eligibilityStatus: {
        type: Boolean,
        default: true
    },
    rejectionReason: {
        type: String,
        default: ''
    },
    rejectedAt: {
        type: Date
    },
    rejectionRef: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Rejection'
    }
}, { timestamps: true });

module.exports = mongoose.model('Application', ApplicationSchema);
