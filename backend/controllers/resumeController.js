const Resume = require('../models/Resume');
const Job = require('../models/Job');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up storage for uploaded files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/resumes/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (ext !== '.pdf' && ext !== '.docx' && ext !== '.doc') {
            return cb(new Error('Only PDF and Word documents are allowed'), false);
        }
        cb(null, true);
    },
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
}).single('resume');

/**
 * Step 1: Upload Resume
 * Only saves the file and returns the initial resume object.
 */
exports.uploadResume = (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            return res.status(400).json({ msg: err.message || 'Error uploading file' });
        }

        if (!req.file) {
            return res.status(400).json({ msg: 'Please upload a file' });
        }

        try {
            const ip = req.ip || req.connection.remoteAddress;
            const resumeData = {
                fileName: req.file.originalname,
                filePath: req.file.path,
                contentType: req.file.mimetype,
                size: req.file.size,
                status: 'Uploaded',
                ipAddress: ip
            };

            if (req.user) {
                resumeData.userId = req.user.id;
            } else {
                // GUEST LIMIT CHECK: Only 1 free trial per IP
                const existingGuestResume = await Resume.findOne({
                    userId: { $exists: false },
                    ipAddress: ip
                });

                if (existingGuestResume) {
                    // Delete the newly uploaded file since it's unauthorized
                    if (fs.existsSync(req.file.path)) {
                        fs.unlinkSync(req.file.path);
                    }
                    return res.status(403).json({
                        msg: 'Free trial limit reached. Please login or register to upload more resumes.',
                        limitReached: true
                    });
                }
            }

            const resume = new Resume(resumeData);
            await resume.save();

            res.status(201).json({
                msg: 'Resume uploaded successfully',
                resumeId: resume._id,
                fileName: resume.fileName
            });
        } catch (err) {
            console.error(err);
            res.status(500).send('Server error');
        }
    });
};

const pdf = require('pdf-parse-new');
const mammoth = require('mammoth');

/**
 * Step 2: Analyze Resume
 * Takes resume ID, performs analysis, and returns results + matches.
 */
exports.analyzeResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume) {
            return res.status(404).json({ msg: 'Resume not found' });
        }

        let extractedText = "";
        const ext = path.extname(resume.filePath).toLowerCase();

        try {
            if (ext === '.pdf') {
                const dataBuffer = fs.readFileSync(resume.filePath);
                const data = await pdf(dataBuffer);
                extractedText = data.text;
            } else if (ext === '.docx' || ext === '.doc') {
                const result = await mammoth.extractRawText({ path: resume.filePath });
                extractedText = result.value;
            }
        } catch (err) {
            console.error("Extraction Error:", err);
            return res.status(500).json({ msg: "Error extracting text from file: " + err.message });
        }

        if (!extractedText) {
            return res.status(400).json({ msg: "Could not extract any text from the resume" });
        }

        // Define a master list of skills for matching
        const skillLibrary = [
            'React', 'JavaScript', 'HTML', 'CSS', 'Tailwind', 'Node.js', 'Git', 'MongoDB',
            'Express', 'Python', 'Java', 'C++', 'SQL', 'AWS', 'Docker', 'Kubernetes',
            'TypeScript', 'Next.js', 'Redux', 'GraphQL', 'REST API', 'PostgreSQL',
            'Firebase', 'Figma', 'Adobe XD', 'UI/UX', 'Agile', 'Scrum', 'Testing', 'Jest'
        ];

        // Extract skills found in text
        const foundSkills = skillLibrary.filter(skill => {
            // Case-insensitive regex match with word boundaries
            const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
            return regex.test(extractedText);
        });

        // Calculate a basic score (ratio of found skills to a target number, capped at 100)
        const targetSkillCount = 8;
        const overallScore = Math.min(Math.round((foundSkills.length / targetSkillCount) * 100), 100);

        // Simple Summary Generation
        let summary = "";
        if (foundSkills.length > 0) {
            summary = `Candidate shows proficiency in ${foundSkills.slice(0, 5).join(', ')}${foundSkills.length > 5 ? ', and more' : ''}. `;
            if (overallScore > 70) {
                summary += "Strong technical background with diverse skill set.";
            } else {
                summary += "Foundation in relevant technologies, could benefit from broadening skill base.";
            }
        } else {
            summary = "No major technical skills identified in the extraction. Resume may need more specific keywords.";
            summary += " (Note: Basic keyword matching used)";
        }

        resume.analysisResults = {
            extractedText: extractedText.substring(0, 1000), // Store first 1000 chars for reference
            skills: foundSkills,
            overallScore: overallScore,
            summary: summary
        };
        resume.status = 'Analyzed';
        await resume.save();

        // Perform Advanced Job Matching
        const jobs = await Job.find();

        // Define Learning Resource Mapping
        const resourceMap = {
            'TypeScript': 'https://www.youtube.com/results?search_query=typescript+tutorial',
            'MongoDB': 'https://university.mongodb.com/',
            'Docker': 'https://www.docker.com/101-tutorial/',
            'AWS': 'https://explore.skillbuilder.aws/learn',
            'Kubernetes': 'https://kubernetes.io/docs/tutorials/',
            'Next.js': 'https://nextjs.org/learn',
            'Python': 'https://www.py4e.com/',
            'SQL': 'https://www.mode.com/sql-tutorial/',
            'Figma': 'https://www.figma.com/resource-library/design-basics/',
            'Redis': 'https://redis.com/university/',
            'Jenkins': 'https://www.jenkins.io/doc/tutorials/',
            'Terraform': 'https://developer.hashicorp.com/terraform/tutorials',
            'Machine Learning': 'https://www.coursera.org/learn/machine-learning',
            'Pandas': 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html',
            'Scikit-Learn': 'https://scikit-learn.org/stable/tutorial/index.html'
        };

        const jobMatches = jobs.map(job => {
            const requiredSkills = job.requiredSkills || [];

            // Intersection
            const matchingSkills = requiredSkills.filter(skill =>
                foundSkills.some(s => s.toLowerCase() === skill.toLowerCase())
            );

            // Difference
            const missingSkills = requiredSkills.filter(skill =>
                !foundSkills.some(s => s.toLowerCase() === skill.toLowerCase())
            );

            // Calculate Percentage
            const matchPercentage = requiredSkills.length > 0
                ? Math.round((matchingSkills.length / requiredSkills.length) * 100)
                : 0;

            // Map Missing Skills to Resources
            const resources = missingSkills.map(skill => ({
                skill,
                url: resourceMap[skill] || `https://www.youtube.com/results?search_query=learn+${skill.toLowerCase().replace(/\s+/g, '+')}`
            }));

            return {
                title: job.title,
                company: job.company,
                location: job.location,
                salary: job.salary,
                matchPercentage,
                matchingSkills,
                missingSkills,
                learningResources: resources
            };
        }).sort((a, b) => b.matchPercentage - a.matchPercentage).slice(0, 5);

        // Save matching history
        resume.matchingHistory.push({
            analyzedAt: new Date(),
            jobMatches: jobMatches
        });
        await resume.save();

        res.json({
            msg: 'Analysis complete',
            resume,
            jobMatches
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
};

// Get User Resumes
exports.getUserResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({ userId: req.user.id }).sort({ date: -1 });
        res.json(resumes);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Get Resume Details with Matching History
exports.getResumeDetails = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume) {
            return res.status(404).json({ msg: 'Resume not found' });
        }

        // Check if user owns this resume (if authenticated)
        if (req.user && resume.userId && resume.userId.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized to view this resume' });
        }

        res.json(resume);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
