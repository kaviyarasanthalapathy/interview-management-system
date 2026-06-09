const Resume = require('../models/Resume');
const Job = require('../models/Job');
const Role = require('../models/Role');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up storage for uploaded files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(process.cwd(), 'uploads', 'resumes');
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
        if (ext !== '.pdf') {
            return cb(new Error('Only PDF documents are allowed'), false);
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
    console.log('--- Upload Attempt Start ---');
    upload(req, res, async (err) => {
        if (err) {
            console.error('Multer Error:', err.message);
            return res.status(400).json({ msg: err.message || 'Error uploading file' });
        }

        if (!req.file) {
            console.error('No file received in req.file');
            return res.status(400).json({ msg: 'Please upload a file' });
        }

        console.log('File Received:', req.file.originalname, 'Path:', req.file.path);

        try {
            const ip = req.ip || (req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress;
            console.log('Requester IP:', ip);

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

const pdf = require('pdf-parse');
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

        if (ext === '.pdf') {
            const dataBuffer = fs.readFileSync(resume.filePath);

            // Attempt 1: pdf-parse (fast, works on well-formed PDFs)
            try {
                const data = await pdf(dataBuffer);
                extractedText = data.text;
                console.log('[PDF] Extracted via pdf-parse. Length:', extractedText.length);
            } catch (pdfParseErr) {
                console.warn('[PDF] pdf-parse failed (' + pdfParseErr.message + '), falling back to unpdf...');

                // Attempt 2: unpdf (handles malformed/non-standard PDFs like bad XRef)
                try {
                    const { extractText } = require('unpdf');
                    const uint8 = new Uint8Array(dataBuffer);
                    const { text } = await extractText(uint8, { mergePages: true });
                    extractedText = Array.isArray(text) ? text.join('\n') : (text || '');
                    console.log('[PDF] Extracted via unpdf fallback. Length:', extractedText.length);
                } catch (unpdfErr) {
                    console.error('[PDF] Both parsers failed. unpdf error:', unpdfErr.message);
                    return res.status(422).json({
                        msg: 'Could not read this PDF. It may be corrupted, scanned-only, or password-protected. Please try converting it to a standard PDF and re-uploading.',
                        detail: unpdfErr.message
                    });
                }
            }
        }

        if (!extractedText || extractedText.trim().length < 20) {
            return res.status(400).json({ msg: 'Could not extract readable text from the resume. The file may be image-based or blank.' });
        }


        // --- NEW FLEXIBLE PARSING LOGIC ---
        const ResumeParser = require('../utils/resumeParser');
        const parser = new ResumeParser(extractedText);

        // Fetch Skill Library
        const itRolesData = require('../data/itRoles');
        const dbRolesData = await Role.find();
        const skillSet = new Set(['Git', 'REST API', 'Agile', 'Scrum', 'Testing', 'System Design']);

        Object.values(itRolesData).forEach(cat => cat.forEach(r => r.skills?.forEach(s => skillSet.add(s))));
        dbRolesData.forEach(r => {
            r.requiredSkills?.forEach(s => skillSet.add(s));
            r.optionalSkills?.forEach(s => skillSet.add(s));
        });

        const analysis = parser.analyze(Array.from(skillSet));

        // Role Suggestions (Improved matching using normalized skills)
        const roleSuggestions = [];
        const seenRoles = new Set();
        const foundSkillsLower = (analysis.skills.normalized || []).map(s => s.toLowerCase());

        dbRolesData.forEach(roleObj => {
            const roleSkills = roleObj.requiredSkills || [];
            const matched = roleSkills.filter(s => foundSkillsLower.includes(s.toLowerCase()));
            const matchPercentage = roleSkills.length > 0 ? Math.round((matched.length / roleSkills.length) * 100) : 0;

            if (matchPercentage > 0) {
                const missing = roleSkills.filter(s => !matched.some(ms => ms.toLowerCase() === s.toLowerCase()));
                roleSuggestions.push({
                    _id: roleObj._id,
                    title: roleObj.roleName,
                    category: roleObj.category,
                    requiredSkills: roleSkills,
                    matchedSkills: matched,
                    missingSkills: missing,
                    matchPercentage: matchPercentage,
                    isSuggestion: true,
                    isDynamic: true,
                    learningResources: missing.slice(0, 3).map(skill => ({
                        skill: skill,
                        url: `https://www.youtube.com/results?search_query=learn+${skill.replace(/\s+/g, '+')}+fundamentals`
                    }))
                });
                seenRoles.add(roleObj.roleName.toLowerCase());
            }
        });

        // Add static roles
        Object.keys(itRolesData).forEach(category => {
            itRolesData[category].forEach(roleObj => {
                if (seenRoles.has(roleObj.role.toLowerCase())) return;
                const roleSkills = roleObj.skills || [];
                const matched = roleSkills.filter(s => foundSkillsLower.includes(s.toLowerCase()));
                const matchPercentage = roleSkills.length > 0 ? Math.round((matched.length / roleSkills.length) * 100) : 0;

                if (matchPercentage > 0) {
                    const missing = roleSkills.filter(s => !matched.some(ms => ms.toLowerCase() === s.toLowerCase()));
                    roleSuggestions.push({
                        title: roleObj.role,
                        category: category,
                        requiredSkills: roleSkills,
                        matchedSkills: matched,
                        missingSkills: missing,
                        matchPercentage: matchPercentage,
                        isSuggestion: true,
                        learningResources: missing.slice(0, 3).map(skill => ({
                            skill: skill,
                            url: `https://www.youtube.com/results?search_query=learn+${skill.replace(/\s+/g, '+')}+fundamentals`
                        }))
                    });
                }
            });
        });
        roleSuggestions.sort((a, b) => b.matchPercentage - a.matchPercentage);

        // Update Resume Object
        const targetSkillCount = 8;
        const overallScore = Math.min(Math.round((analysis.skills.normalized.length / targetSkillCount) * 100), 100);

        resume.analysisResults = {
            extractedText: extractedText.substring(0, 5000),
            name: analysis.name.value,
            email: analysis.email.value,
            phone: analysis.phone.value,
            skills: analysis.skills.raw,
            normalizedSkills: analysis.skills.normalized,
            education: analysis.education,
            highestDegree: analysis.highestDegree,
            highestEducationLevel: analysis.highestEducationLevel,
            passoutYear: analysis.passoutYear,
            experience: analysis.totalExperience.value,
            overallScore: overallScore,
            summary: analysis.skills.normalized.length > 0 ? `Highly skilled candidate in ${analysis.skills.normalized.slice(0, 3).join(', ')}.` : `Candidate profile analyzed.`,
            roleSuggestions: roleSuggestions
        };
        resume.status = 'Analyzed';

        // 7. Hiring Jobs Matching
        const jobs = await Job.find({ isActive: true });
        const { calculateMatch } = require('../utils/skillMatcher');

        const hiringJobs = jobs
            .map(job => {
                const result = calculateMatch(analysis.skills.normalized, job.requiredSkills || [], extractedText, job, {
                    totalExperience: analysis.totalExperience,
                    highestEducationLevel: analysis.highestEducationLevel,
                    passoutYear: analysis.passoutYear
                });

                return {
                    _id: job._id,
                    title: job.title,
                    company: job.company,
                    location: job.location,
                    salary: job.salary,
                    experience: job.experience,
                    category: job.category,
                    requiredSkills: job.requiredSkills || [],
                    hiringStatus: job.hiringStatus,
                    isActive: job.isActive,
                    matchPercentage: result.matchPercentage,
                    matchedSkills: result.matchedSkills,
                    missingSkills: result.missingSkills
                };
            })
            .filter(j => j.matchPercentage > 20 && j.isActive && j.hiringStatus === 'ACTIVE')
            .sort((a, b) => b.matchPercentage - a.matchPercentage);

        resume.matchingHistory.push({
            analyzedAt: new Date(),
            jobMatches: hiringJobs
        });

        await resume.save();

        res.json({
            msg: 'Analysis complete',
            extracted_fields: analysis,
            matched_skills: analysis.skills.normalized,
            resume,
            roleSuggestions: roleSuggestions,
            jobMatches: hiringJobs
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

// @desc    Download/View resume file
// @route   GET /api/resumes/download/:id
// @access  Public (Optional Auth - better to secure for companies specifically, but keeping it simple for now)
exports.downloadResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume || !resume.filePath) {
            return res.status(404).json({ msg: 'Resume file not found' });
        }

        // Basic check: if it belongs to a user, and a company is requesting, it's allowed
        // In a real app, we'd check if the company actually has an application for this resume

        if (!fs.existsSync(resume.filePath)) {
            return res.status(404).json({ msg: 'File does not exist on server' });
        }

        res.sendFile(resume.filePath);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
