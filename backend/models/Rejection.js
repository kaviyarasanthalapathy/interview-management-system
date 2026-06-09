const mongoose = require('mongoose');

const RejectionSchema = new mongoose.Schema({
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },
    candidateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rejectedById: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    stage: {
        type: String,
        required: true,
        default: 'General'
    },
    category: {
        type: String,
        enum: [
            'SKILLS_GAP',
            'CULTURE_MISMATCH',
            'BUDGET_CONSTRAINT',
            'ROLE_MISALIGNMENT',
            'BETTER_COMPETITION',
            'PROCESS_WITHDRAWAL',
            'OTHER'
        ],
        default: 'OTHER'
    },
    reason: {
        type: String,
        required: true
    },
    internalNotes: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Rejection', RejectionSchema);
