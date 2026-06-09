const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Allow guest uploads
    },
    fileName: {
        type: String,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    contentType: String,
    size: Number,
    ipAddress: String, // Track guest uploads
    analysisResults: {
        extractedText: String,
        name: String,
        email: String,
        phone: String,
        skills: [String],
        normalizedSkills: [String],
        education: [mongoose.Schema.Types.Mixed],
        highestDegree: String,
        highestEducationLevel: String,
        passoutYear: String,
        experience: String,
        overallScore: Number,
        summary: String,
        roleSuggestions: [mongoose.Schema.Types.Mixed]
    },
    matchingHistory: [{
        analyzedAt: {
            type: Date,
            default: Date.now
        },
        jobMatches: [{
            title: String,
            company: String,
            location: String,
            salary: String,
            matchPercentage: Number,
            matchingSkills: [String],
            missingSkills: [String],
            learningResources: [{
                skill: String,
                url: String
            }]
        }]
    }],
    status: {
        type: String,
        enum: ['Uploaded', 'Analyzed', 'Failed', 'Processing'],
        default: 'Uploaded'
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Resume', ResumeSchema);
