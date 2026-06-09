const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: [
            'Software Development',
            'Data & AI',
            'Cybersecurity',
            'Cloud & DevOps',
            'Infrastructure & Networking',
            'Testing & Quality',
            'UI/UX & Design',
            'Management & Others',
            'Emerging Tech',
            'Enterprise Systems',
            'Hardware & Embedded'
        ]
    },
    company: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    experience: {
        type: String,
        required: true
    },
    companyDescription: String,
    industry: String,
    website: String,
    contactInfo: String,
    location: {
        type: String,
        required: true
    },
    salary: {
        type: String,
        required: true
    },
    requiredSkills: {
        type: [String],
        required: true
    },
    educationLevel: {
        type: String,
        default: 'Any'
    },
    educationRequirements: [{
        degree: String,
        specialization: String,
        minPercentage: Number,
        graduationYear: Number,
        isRequired: { type: Boolean, default: true }
    }],
    jobType: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'],
        default: 'Full-time'
    },
    workMode: {
        type: String,
        required: true,
        enum: ['Remote', 'On-site', 'Hybrid'],
        default: 'On-site'
    },
    applicationDeadline: {
        type: Date
    },
    passoutYear: {
        type: Number,
        default: null
    },
    minPassingYear: {
        type: Number,
        default: null
    },
    maxPassingYear: {
        type: Number,
        default: null
    },
    minExperienceYears: {
        type: Number,
        default: 0
    },
    jobLocationEligibility: {
        type: String,
        default: 'Any'
    },
    additionalCriteria: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Active', 'Draft', 'Closed'],
        default: 'Active'
    },
    fresherRounds: {
        type: [String],
        default: ['Aptitude / Basic Technical Test', 'Technical Interview', 'HR Round']
    },
    experiencedRounds: {
        type: [String],
        default: ['Advanced Technical Round', 'Practical / Scenario-Based Round', 'Managerial / Team Fit Round', 'HR Round']
    },
    fresherInterviewFlow: [
        {
            roundNumber: Number,
            roundName: String,
            roundType: {
                type: String,
                enum: ['MCQ', 'Fill in the blanks', 'Aptitude', 'Basic Technical', 'Advanced Technical', 'Coding', 'HR', 'Technical', 'Video call', 'System Design', 'Managerial', 'Final HR', 'Offline interview', 'Offer discussion']
            },
            isAutoEvaluated: { type: Boolean, default: false },
            passCriteria: { type: String, default: '' },
            isAutoMove: { type: Boolean, default: false }
        }
    ],
    experiencedInterviewFlow: [
        {
            roundNumber: Number,
            roundName: String,
            roundType: {
                type: String,
                enum: ['MCQ', 'Fill in the blanks', 'Aptitude', 'Basic Technical', 'Advanced Technical', 'Coding', 'HR', 'Technical', 'Video call', 'System Design', 'Managerial', 'Final HR', 'Offline interview', 'Offer discussion']
            },
            isAutoEvaluated: { type: Boolean, default: false },
            passCriteria: { type: String, default: '' },
            isAutoMove: { type: Boolean, default: false }
        }
    ],
    totalVacancies: {
        type: Number,
        required: true,
        default: 1
    },
    filledVacancies: {
        type: Number,
        default: 0
    },
    hiringStatus: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE', 'CLOSED'],
        default: 'ACTIVE'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Job', JobSchema);
