const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema({
    roleName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Software Development', 'Data', 'AI', 'Cloud', 'DevOps', 'Security', 'Testing', 'Design', 'Management', 'Infrastructure']
    },
    requiredSkills: {
        type: [String],
        required: true,
        default: []
    },
    optionalSkills: {
        type: [String],
        default: []
    },
    description: {
        type: String,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Role', RoleSchema);
