const Job = require('../models/Job');

// Create a Job
exports.createJob = async (req, res) => {
    try {
        // RBAC: Check if company is approved
        const User = require('../models/User');
        const user = await User.findById(req.user.id);

        if (user.role === 'company' && user.approvalStatus !== 'APPROVED') {
            return res.status(403).json({
                msg: `Account ${user.approvalStatus.toLowerCase()}. You cannot post jobs until an admin approves your account.`,
                status: user.approvalStatus
            });
        }

        console.log('Incoming Job Data:', req.body);
        let { title, category, company, description, experience, location, salary, requiredSkills, industry, website, educationLevel, passoutYear, minPassingYear, maxPassingYear, workMode, minExperienceYears, jobLocationEligibility, additionalCriteria, fresherRounds, experiencedRounds } = req.body;

        // Robust cleaning
        description = description ? String(description).trim() : '';
        console.log('Cleaned Description:', description, 'Length:', description.length);

        if (!description) {
            return res.status(400).json({ msg: 'Description is required and cannot be empty' });
        }

        const newJob = new Job({
            companyId: req.user.id,
            title,
            category,
            company,
            description,
            experience,
            location,
            salary,
            requiredSkills,
            industry,
            website,
            educationLevel,
            passoutYear: passoutYear ? Number(passoutYear) : null,
            minPassingYear: minPassingYear ? Number(minPassingYear) : null,
            maxPassingYear: maxPassingYear ? Number(maxPassingYear) : null,
            workMode: workMode || 'On-site',
            minExperienceYears: minExperienceYears ? Number(minExperienceYears) : 0,
            jobLocationEligibility,
            additionalCriteria,
            totalVacancies: req.body.totalVacancies ? Number(req.body.totalVacancies) : 1,
            filledVacancies: 0,
            hiringStatus: 'ACTIVE',
            fresherRounds: Array.isArray(fresherRounds) ? fresherRounds : ['Aptitude / Basic Technical Test', 'Basic HR Round', 'Fundamental Programming Questions', 'Project Explanation Round'],
            experiencedRounds: Array.isArray(experiencedRounds) ? experiencedRounds : ['Advanced Technical Round', 'Practical Scenario-Based Questions', 'System Design', 'Managerial / Team Handling Round', 'HR Round']
        });

        const job = await newJob.save();
        res.json(job);
    } catch (err) {
        console.error('Job Creation Error:', err.stack || err.message);
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(val => val.message);
            return res.status(400).json({ msg: messages.join(', ') });
        }
        res.status(500).json({ msg: 'Server Error: ' + err.message });
    }
};

// Get Company's Jobs
exports.getCompanyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ companyId: req.user.id }).sort({ date: -1 });

        // Count applications for each job
        const jobsWithCounts = await Promise.all(jobs.map(async (job) => {
            const Application = require('../models/Application');
            const count = await Application.countDocuments({ jobId: job._id });
            return {
                ...job._doc,
                applicationCount: count
            };
        }));

        res.json(jobsWithCounts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get All Active Jobs for Candidates
exports.getJobs = async (req, res) => {
    try {
        const { search, category } = req.query;
        let query = { status: 'Active', isActive: true, hiringStatus: 'ACTIVE' };

        if (category) {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { requiredSkills: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const jobs = await Job.find(query).sort({ date: -1 });
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Update a Job (Company owner OR Admin)
exports.updateJob = async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ msg: 'Job not found' });
        }

        // RBAC: Company can edit only their own. Admin can edit any.
        const User = require('../models/User');
        const user = await User.findById(req.user.id);
        const isAdmin = user && user.role === 'admin';
        const isOwner = job.companyId.toString() === req.user.id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({ msg: 'Access denied: You can only edit your own jobs' });
        }

        const {
            title, category, company, description, experience, location, salary,
            requiredSkills, industry, website, status, educationLevel, passoutYear, minPassingYear, maxPassingYear,
            workMode, minExperienceYears, jobLocationEligibility, additionalCriteria,
            fresherRounds, experiencedRounds, hiringStatus, jobType,
            applicationDeadline, totalVacancies, isActive
        } = req.body;

        const updatedFields = { updatedAt: new Date() };

        // Only set fields that are explicitly provided
        if (title !== undefined) updatedFields.title = title;
        if (category !== undefined) updatedFields.category = category;
        if (company !== undefined) updatedFields.company = company;
        if (description !== undefined) updatedFields.description = description;
        if (experience !== undefined) updatedFields.experience = experience;
        if (location !== undefined) updatedFields.location = location;
        if (salary !== undefined) updatedFields.salary = salary;
        if (requiredSkills !== undefined) updatedFields.requiredSkills = requiredSkills;
        if (industry !== undefined) updatedFields.industry = industry;
        if (website !== undefined) updatedFields.website = website;
        if (status !== undefined) updatedFields.status = status;
        if (educationLevel !== undefined) updatedFields.educationLevel = educationLevel;
        if (passoutYear !== undefined) updatedFields.passoutYear = passoutYear ? Number(passoutYear) : null;
        if (minPassingYear !== undefined) updatedFields.minPassingYear = minPassingYear ? Number(minPassingYear) : null;
        if (maxPassingYear !== undefined) updatedFields.maxPassingYear = maxPassingYear ? Number(maxPassingYear) : null;
        if (workMode !== undefined) updatedFields.workMode = workMode;
        if (minExperienceYears !== undefined) updatedFields.minExperienceYears = minExperienceYears ? Number(minExperienceYears) : 0;
        if (jobLocationEligibility !== undefined) updatedFields.jobLocationEligibility = jobLocationEligibility;
        if (additionalCriteria !== undefined) updatedFields.additionalCriteria = additionalCriteria;
        if (fresherRounds !== undefined) updatedFields.fresherRounds = fresherRounds;
        if (experiencedRounds !== undefined) updatedFields.experiencedRounds = experiencedRounds;
        if (hiringStatus !== undefined) updatedFields.hiringStatus = hiringStatus;
        if (jobType !== undefined) updatedFields.jobType = jobType;
        if (applicationDeadline !== undefined) {
            updatedFields.applicationDeadline = applicationDeadline ? new Date(applicationDeadline) : null;
        }
        if (totalVacancies !== undefined) updatedFields.totalVacancies = Number(totalVacancies);
        if (isActive !== undefined) updatedFields.isActive = isActive;

        job = await Job.findByIdAndUpdate(
            req.params.id,
            { $set: updatedFields },
            { new: true }
        );

        res.json(job);
    } catch (err) {
        console.error('updateJob error:', err.stack || err.message);
        res.status(500).json({ msg: err.message || 'Server Error' });
    }
};

// Get a single job by ID
exports.getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('companyId', 'name email companyDetails').lean();
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        // Default empty matching info
        job.matchPercentage = 0;
        job.matchedSkills = [];
        job.missingSkills = job.requiredSkills || [];

        // Add matching logic if requested by a candidate with a resume
        if (req.user) {
            const User = require('../models/User');
            const user = await User.findById(req.user.id);
            if (user && user.role === 'candidate') {
                const Resume = require('../models/Resume');
                const latestResume = await Resume.findOne({ userId: req.user.id }).sort({ date: -1 });

                if (latestResume && latestResume.analysisResults) {
                    const candidateSkills = (latestResume.analysisResults.skills || []).map(s => s.trim().toLowerCase());
                    const jobSkills = job.requiredSkills || [];

                    const matchedSkills = jobSkills.filter(skill =>
                        candidateSkills.includes(skill.trim().toLowerCase())
                    );

                    const missingSkills = jobSkills.filter(skill =>
                        !candidateSkills.includes(skill.trim().toLowerCase())
                    );

                    job.matchedSkills = matchedSkills;
                    job.missingSkills = missingSkills;
                    job.matchPercentage = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;
                }
            }
        }

        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Toggle Job Visibility (Active/Inactive)
exports.toggleJobActiveStatus = async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ msg: 'Job not found' });
        }

        // Verify ownership OR Admin
        const User = require('../models/User');
        const user = await User.findById(req.user.id);

        if (job.companyId.toString() !== req.user.id && user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        // Logic Rule: If job is CLOSED due to vacancies filled -> Disable toggle button.
        if (job.hiringStatus === 'CLOSED') {
            return res.status(400).json({ msg: 'Cannot toggle visibility of a CLOSED job.' });
        }

        job.isActive = !job.isActive;
        await job.save();
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Toggle Hiring Status (Start/Stop)
exports.toggleHiringStatus = async (req, res) => {
    try {
        const { hiringStatus } = req.body;
        if (!['ACTIVE', 'INACTIVE'].includes(hiringStatus)) {
            return res.status(400).json({ msg: 'Invalid hiring status. Must be ACTIVE or INACTIVE.' });
        }

        let job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ msg: 'Job not found' });
        }

        // Verify ownership
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        // Prevent moving from CLOSED to ACTIVE/INACTIVE manually if business rules require it
        // However, requirements say "Only company owner can control hiring status." 
        // If CLOSED (vacancies filled), we might want to keep it closed or allow reopening if vacancy changed.
        // For now, let's allow it if the user explicitly wants to, but usually CLOSED is terminal until totalVacancies increases.

        job.hiringStatus = hiringStatus;
        // If we set to ACTIVE, ensure job status is also Active
        if (hiringStatus === 'ACTIVE') {
            job.status = 'Active';
        }

        await job.save();
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Delete a Job
exports.deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ msg: 'Job not found' });
        }

        // Verify ownership
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        // Using findByIdAndDelete as remove() is sometimes deprecated depending on mongoose version
        await Job.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Job removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Seed Initial Jobs (Helper for dev)
exports.seedJobs = async (req, res) => {
    try {
        // Find an admin or company user to associate the seeded jobs with
        const User = require('../models/User');
        let companyUser = await User.findOne({ role: 'admin' });
        if (!companyUser) {
            companyUser = await User.findOne({ role: 'company' });
        }

        if (!companyUser) {
            return res.status(400).json({ msg: 'No admin or company user found to associate jobs with' });
        }

        const jobs = [
            {
                companyId: companyUser._id,
                title: 'Frontend Developer',
                category: 'Software Development',
                company: 'TechFlow Solutions',
                description: 'Looking for a React expert to build modern UIs.',
                requiredSkills: ['React', 'JavaScript', 'Tailwind', 'CSS'],
                location: 'Remote',
                salary: '$80,000 - $110,000',
                experience: '2+ years'
            },
            {
                companyId: companyUser._id,
                title: 'Backend Engineer',
                category: 'Software Development',
                company: 'DataStream Systems',
                description: 'Build robust APIs with Node.js and MongoDB.',
                requiredSkills: ['Node.js', 'MongoDB', 'Express', 'API Design'],
                location: 'New York, NY',
                salary: '$90,000 - $130,000',
                experience: '3+ years'
            }
        ];

        await Job.deleteMany();
        await Job.insertMany(jobs);
        res.json({ msg: 'Jobs seeded successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
