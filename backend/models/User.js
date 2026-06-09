const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    role: {
        type: String,
        enum: ['user', 'company', 'admin'],
        default: 'user'
    },
    companyDetails: {
        companyName: String,
        website: String,
        industry: String,
        description: String,
        location: String,
        contactNumber: String
    },
    adminPasskey: {
        type: String,
        select: false // Don't return this by default
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    approvalStatus: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'APPROVED' // Default for 'user' and 'admin'
    },
    rejectionReason: String,
    trusted_devices: [
        {
            device_id: { type: String, required: true },
            trusted_token_hash: { type: String, required: true },
            created_at: { type: Date, default: Date.now },
            expires_at: { type: Date, required: true },
            last_used_at: { type: Date, default: Date.now }
        }
    ]
});

// Password and Passkey hashing middleware
UserSchema.pre('save', async function () {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }

    if (this.isModified('adminPasskey')) {
        const salt = await bcrypt.genSalt(10);
        this.adminPasskey = await bcrypt.hash(this.adminPasskey, salt);
    }
});

// Match password method
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Match passkey method
UserSchema.methods.matchPasskey = async function (enteredPasskey) {
    if (!this.adminPasskey) return false;
    return await bcrypt.compare(enteredPasskey, this.adminPasskey);
};

module.exports = mongoose.model('User', UserSchema);
