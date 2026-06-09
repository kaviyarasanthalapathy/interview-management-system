const JobQuestion = require('../models/JobQuestion');
const Job = require('../models/Job');
const questionBank = require('../data/questionBank');

// Generate questions for a job based on skills
exports.generateQuestions = async (req, res) => {
    try {
        const { jobId } = req.params;
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        const skills = job.requiredSkills;
        const candidateType = job.experience === 'Fresher' ? 'Fresher' : 'Experienced';

        // Define rounds based on job schema or defaults
        // Fresher: 1 (Aptitude/Basic MCQ), 2 (Technical), 3 (Advanced/Scenario)
        // Experienced: 1 (Advanced Technical), 2 (Scenario/Practical), 3 (Project/Architecture)

        let questionsToCreate = [];

        skills.forEach(skill => {
            const skillName = skill.charAt(0).toUpperCase() + skill.slice(1).toLowerCase();
            const bank = questionBank[skillName] || questionBank['General'] || [];

            if (bank.length > 0) {
                // Round 1 Logic
                const r1Questions = bank.slice(0, 3).map(q => ({
                    jobId,
                    roundNumber: 1,
                    skillName: skill,
                    questionText: q.question,
                    options: q.options || [],
                    correctAnswer: q.answer,
                    explanation: q.explanation,
                    difficultyLevel: candidateType === 'Fresher' ? 'Basic' : 'Intermediate',
                    candidateType,
                    questionType: 'MCQ'
                }));
                questionsToCreate.push(...r1Questions);

                // Round 2 Logic
                const r2Questions = bank.slice(3, 6).map(q => ({
                    jobId,
                    roundNumber: 2,
                    skillName: skill,
                    questionText: q.question,
                    options: q.options || [],
                    correctAnswer: q.answer,
                    explanation: q.explanation,
                    difficultyLevel: candidateType === 'Fresher' ? 'Intermediate' : 'Advanced',
                    candidateType,
                    questionType: candidateType === 'Fresher' ? 'Short Answer' : 'Scenario Based'
                }));
                questionsToCreate.push(...r2Questions);

                // Round 3 Logic
                const r3Questions = bank.slice(6, 8).map(q => ({
                    jobId,
                    roundNumber: 3,
                    skillName: skill,
                    questionText: `Advanced ${skill} Discussion: ${q.question}`,
                    options: q.options || [],
                    correctAnswer: q.answer,
                    explanation: q.explanation,
                    difficultyLevel: 'Advanced',
                    candidateType,
                    questionType: 'Scenario Based'
                }));
                questionsToCreate.push(...r3Questions);
            }
        });

        // Clear existing generated questions for this job to avoid duplicates on re-generation
        await JobQuestion.deleteMany({ jobId, isCustom: false });

        const createdQuestions = await JobQuestion.insertMany(questionsToCreate);
        res.json(createdQuestions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get all questions for a specific job
exports.getJobQuestions = async (req, res) => {
    try {
        const questions = await JobQuestion.find({ jobId: req.params.jobId }).sort({ roundNumber: 1 });
        res.json(questions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Add/Create a custom question
exports.createQuestion = async (req, res) => {
    try {
        const { jobId, roundNumber, skillName, questionText, questionType, options, correctAnswer, candidateType, difficultyLevel } = req.body;
        const newQuestion = new JobQuestion({
            jobId, roundNumber, skillName, questionText, questionType, options, correctAnswer, candidateType, difficultyLevel,
            isCustom: true
        });
        await newQuestion.save();
        res.json(newQuestion);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Update a question
exports.updateQuestion = async (req, res) => {
    try {
        const question = await JobQuestion.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(question);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Delete a question
exports.deleteQuestion = async (req, res) => {
    try {
        await JobQuestion.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Question deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
