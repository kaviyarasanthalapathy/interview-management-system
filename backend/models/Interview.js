const mongoose = require('mongoose');

const InterviewSchema = new mongoose.Schema({
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },
    token: {
        type: String,
        required: function () { return this.interviewType === 'Assessment'; },
        index: {
            unique: true,
            sparse: true,
            partialFilterExpression: { token: { $type: "string" } }
        }
    },
    interviewType: {
        type: String,
        enum: ['Assessment', 'Scheduled'],
        default: 'Assessment'
    },
    round: {
        type: String,
        required: true
    },
    questions: [{
        question: String,
        skill: String,
        type: { type: String, default: 'text' }, // 'text' or 'mcq'
        options: [String], // for MCQs
        correctAnswer: String, // for MCQs (backend only, ideally not sent to frontend but we might need it for simple grading)
        explanation: String
    }],
    answers: [{
        question: String,
        answer: String
    }],
    scheduledAt: {
        type: Date
    },
    method: {
        type: String,
        default: 'Video Call'
    },
    videoLink: {
        type: String
    },
    notes: {
        type: String
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Expired', 'Scheduled', 'Cancelled'],
        default: 'Pending'
    },
    result: {
        type: String,
        enum: ['Pending', 'Passed', 'Failed'],
        default: 'Pending'
    },
    score: {
        type: Number,
        default: 0
    },
    startedAt: {
        type: Date
    },
    completedAt: {
        type: Date
    },
    expiresAt: {
        type: Date,
        required: function () { return this.interviewType === 'Assessment'; }
    },
    proctoringLogs: [{
        eventType: String, // 'Tab Switch', 'Copy Paste', 'Multiple Faces Detected', 'Camera Disabled', 'Different Face Detected', etc.
        timestamp: { type: Date, default: Date.now },
        description: String
    }],
    integrityScore: {
        type: Number,
        default: 100
    },
    hasMalpractice: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Interview', InterviewSchema);
