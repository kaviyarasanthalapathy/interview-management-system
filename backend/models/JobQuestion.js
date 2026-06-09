const mongoose = require('mongoose');

const JobQuestionSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    roundNumber: {
        type: Number,
        required: true
    },
    skillName: {
        type: String,
        required: true
    },
    questionText: {
        type: String,
        required: true
    },
    options: [String], // For MCQ
    correctAnswer: String, // For MCQ or Fill in the blank
    explanation: String,
    difficultyLevel: {
        type: String,
        enum: ['Basic', 'Intermediate', 'Advanced'],
        default: 'Basic'
    },
    candidateType: {
        type: String,
        enum: ['Fresher', 'Experienced'],
        required: true
    },
    questionType: {
        type: String,
        enum: ['MCQ', 'Fill in the Blank', 'Short Answer', 'Scenario Based', 'Practical'],
        default: 'Short Answer'
    },
    isCustom: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('JobQuestion', JobQuestionSchema);
