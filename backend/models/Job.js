const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    company: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    location: String,
    salary: String,
    requiredSkills: {
        type: [String],
        required: true
    },
    matchingScore: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('Job', JobSchema);
