const mongoose = require('mongoose');

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600 // Increased to 10 minutes (600s) to allow for cooldowns
    },
    attempts: {
        type: Number,
        default: 0
    },
    resendCount: {
        type: Number,
        default: 0
    },
    lastResendAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('OTP', OTPSchema);
