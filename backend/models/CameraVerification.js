const mongoose = require('mongoose');

const CameraVerificationSchema = new mongoose.Schema({
    candidateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    interviewId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interview',
        required: true
    },
    roundNumber: {
        type: String,
        required: true
    },
    faceMatchScore: {
        type: Number,
        default: 0
    },
    verificationStatus: {
        type: String,
        enum: ['Pending', 'Verified', 'Failed'],
        default: 'Pending'
    },
    malpracticeFlag: {
        type: Boolean,
        default: false
    },
    malpracticeReason: {
        type: String
    },
    capturedImage: {
        type: String // base64 or path
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('CameraVerification', CameraVerificationSchema);
