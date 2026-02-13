require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(async () => {
    const Job = require('./models/Job');
    const jobCount = await Job.countDocuments();
    if (jobCount === 0) {
        console.log('Seeding initial jobs...');
        const jobs = [
            {
                title: 'Frontend Developer',
                company: 'TechFlow Solutions',
                description: 'Looking for a React expert to build modern UIs.',
                requiredSkills: ['React', 'JavaScript', 'Tailwind', 'CSS', 'HTML', 'TypeScript'],
                location: 'Remote',
                salary: '$80,000 - $110,000'
            },
            {
                title: 'Backend Engineer',
                company: 'DataStream Systems',
                description: 'Build robust APIs with Node.js and MongoDB.',
                requiredSkills: ['Node.js', 'MongoDB', 'Express', 'API Design', 'Redis', 'Docker'],
                location: 'New York, NY',
                salary: '$90,000 - $130,000'
            },
            {
                title: 'Full Stack Developer',
                company: 'InnovateAI',
                description: 'Join our team to build AI-powered job matching systems.',
                requiredSkills: ['React', 'Node.js', 'Python', 'MongoDB', 'AWS', 'Next.js'],
                location: 'San Francisco, CA',
                salary: '$100,000 - $150,000'
            },
            {
                title: 'DevOps Engineer',
                company: 'CloudNative Inc',
                description: 'Manage our infrastructure and CI/CD pipelines.',
                requiredSkills: ['AWS', 'Kubernetes', 'Docker', 'Terraform', 'CI/CD', 'Jenkins'],
                location: 'Austin, TX',
                salary: '$110,000 - $160,000'
            },
            {
                title: 'UI/UX Designer',
                company: 'Creative Labs',
                description: 'Design beautiful and intuitive user experiences.',
                requiredSkills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping', 'CSS', 'Design Systems'],
                location: 'Remote',
                salary: '$75,000 - $120,000'
            },
            {
                title: 'Data Scientist',
                company: 'Insight Analytics',
                description: 'Extract insights from large datasets using ML.',
                requiredSkills: ['Python', 'SQL', 'Pandas', 'Scikit-Learn', 'Machine Learning', 'Tableau'],
                location: 'Seattle, WA',
                salary: '$120,000 - $180,000'
            }
        ];
        await Job.insertMany(jobs);
        console.log('Jobs seeded successfully');
    }
});

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/resumes', require('./routes/resumeRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));

// Serve Static Files (Uploaded Resumes)
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
    res.send('API Running');
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
