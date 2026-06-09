const mongoose = require('mongoose');

const SystemSettingsSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        default: 'global'
    },
    minSkillMatchPercent: {
        type: Number,
        default: 50
    },
    allowGuestApplications: {
        type: Boolean,
        default: false
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('SystemSettings', SystemSettingsSchema);
