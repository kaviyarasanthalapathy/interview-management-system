const Job = require('../models/Job');

// Get All Jobs
exports.getJobs = async (req, res) => {
    try {
        const jobs = await Job.find();
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Seed Initial Jobs (Helper for dev)
exports.seedJobs = async (req, res) => {
    try {
        const jobs = [
            {
                title: 'Frontend Developer',
                company: 'TechFlow Solutions',
                description: 'Looking for a React expert to build modern UIs.',
                requiredSkills: ['React', 'JavaScript', 'Tailwind', 'CSS'],
                location: 'Remote',
                salary: '$80,000 - $110,000'
            },
            {
                title: 'Backend Engineer',
                company: 'DataStream Systems',
                description: 'Build robust APIs with Node.js and MongoDB.',
                requiredSkills: ['Node.js', 'MongoDB', 'Express', 'API Design'],
                location: 'New York, NY',
                salary: '$90,000 - $130,000'
            },
            {
                title: 'Full Stack Developer',
                company: 'InnovateAI',
                description: 'Join our team to build AI-powered job matching systems.',
                requiredSkills: ['React', 'Node.js', 'Python', 'MongoDB'],
                location: 'San Francisco, CA',
                salary: '$100,000 - $150,000'
            }
        ];

        await Job.deleteMany(); // Clear existing
        await Job.insertMany(jobs);
        res.json({ msg: 'Jobs seeded successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
