require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(async () => {
    // ── Auto-create Super Admin on first launch ──
    const setupSuperAdmin = require('./scripts/setupAdmin');
    await setupSuperAdmin();

    try {
        const Job = require('./models/Job');
        const jobCount = await Job.countDocuments();
        if (jobCount === 0) {
            console.log('Seeding initial jobs...');
            // Find an admin user to associate seeded jobs
            const User = require('./models/User');
            const adminUser = await User.findOne({ role: 'admin' });
            const companyId = adminUser ? adminUser._id : new mongoose.Types.ObjectId();

            const jobs = [
                {
                    companyId,
                    title: 'Frontend Developer',
                    category: 'Software Development',
                    company: 'TechFlow Solutions',
                    description: 'Looking for a React expert to build modern UIs.',
                    requiredSkills: ['React', 'JavaScript', 'Tailwind', 'CSS', 'HTML', 'TypeScript'],
                    location: 'Remote',
                    salary: '$80,000 - $110,000',
                    experience: '2+ years',
                    isActive: true,
                    hiringStatus: 'ACTIVE'
                },
                {
                    companyId,
                    title: 'Backend Engineer',
                    category: 'Software Development',
                    company: 'DataStream Systems',
                    description: 'Build robust APIs with Node.js and MongoDB.',
                    requiredSkills: ['Node.js', 'MongoDB', 'Express', 'API Design', 'Redis', 'Docker'],
                    location: 'New York, NY',
                    salary: '$90,000 - $130,000',
                    experience: '3+ years',
                    isActive: true,
                    hiringStatus: 'ACTIVE'
                },
                {
                    companyId,
                    title: 'Full Stack Developer',
                    category: 'Software Development',
                    company: 'InnovateAI',
                    description: 'Join our team to build AI-powered job matching systems.',
                    requiredSkills: ['React', 'Node.js', 'Python', 'MongoDB', 'AWS', 'Next.js'],
                    location: 'San Francisco, CA',
                    salary: '$100,000 - $150,000',
                    experience: '4+ years',
                    isActive: true,
                    hiringStatus: 'ACTIVE'
                }
            ];
            await Job.insertMany(jobs);
            console.log('Jobs seeded successfully');
        }
    } catch (err) {
        console.error('Seeding Error:', err.message);
    }
});

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
    preflightContinue: false,
    optionsSuccessStatus: 204
}));

// Global Body Logger for Debugging
app.use((req, res, next) => {
    const authHeader = req.header('Authorization');
    if (req.method !== 'GET') {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
        if (req.body) {
            console.log('Body Keys:', Object.keys(req.body));
        }
    }
    if (authHeader) {
        console.log(`[AUTH-DEBUG] Authorization: ${authHeader.substring(0, 20)}...`);
    } else {
        console.log(`[AUTH-DEBUG] No Authorization header found for ${req.url}`);
    }
    next();
});

// Routes
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/interviews', require('./routes/interviewRoutes'));
app.use('/api/dynamic-interviews', require('./routes/dynamicInterviewRoutes'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/resumes', require('./routes/resumeRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/company/jobs', require('./routes/companyJobRoutes'));
app.use('/api/career-roadmap', require('./routes/roadmapRoutes'));
app.use('/api/job-questions', require('./routes/jobQuestionRoutes'));

// Serve Static Files (Uploaded Resumes)
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
    res.send('API Running');
});

// Error Handler Middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ msg: 'Internal Server Error', error: err.message });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (!process.env.JWT_SECRET) {
        console.warn('WARNING: JWT_SECRET is not defined in .env! Using fallback.');
    } else {
        console.log('JWT_SECRET loaded from .env');
    }
});
