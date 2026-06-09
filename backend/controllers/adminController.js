const User = require('../models/User');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const Application = require('../models/Application');
const SystemSettings = require('../models/SystemSettings');
const Role = require('../models/Role');

// ---- STATS ----
exports.getSystemStats = async (req, res) => {
    try {
        const [userCount, companyCount, jobCount, resumeCount, applicationCount, roleCount, activeUsers, blockedUsers, pendingApprovals] = await Promise.all([
            User.countDocuments({ role: 'user' }),
            User.countDocuments({ role: 'company' }),
            Job.countDocuments(),
            Resume.countDocuments(),
            Application.countDocuments(),
            Role.countDocuments(),
            User.countDocuments({ role: 'user', isActive: true }),
            User.countDocuments({ role: 'user', isBlocked: true }),
            User.countDocuments({ role: 'company', approvalStatus: 'PENDING' })
        ]);
        res.json({
            users: userCount,
            companies: companyCount,
            jobs: jobCount,
            resumes: resumeCount,
            applications: applicationCount,
            roles: roleCount,
            activeUsers,
            blockedUsers,
            pendingApprovals
        });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// ---- USER MANAGEMENT ----
exports.getAllUsers = async (req, res) => {
    try {
        const { status } = req.query;
        let query = { role: 'user' };
        if (status === 'active') query.isBlocked = false;
        else if (status === 'blocked') query.isBlocked = true;

        const users = await User.find(query).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        if (user.role === 'admin') return res.status(403).json({ msg: 'Cannot delete admin accounts' });
        await User.findByIdAndDelete(req.params.id);
        res.json({ msg: 'User removed' });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.toggleUserBlock = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        if (user.role === 'admin') return res.status(403).json({ msg: 'Cannot block admin accounts' });
        user.isBlocked = !user.isBlocked;
        await user.save();
        res.json({ msg: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, isBlocked: user.isBlocked });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.toggleUserActive = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        user.isActive = !user.isActive;
        await user.save();
        res.json({ msg: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.getUserApplications = async (req, res) => {
    try {
        const apps = await Application.find({ userId: req.params.id })
            .populate('jobId', 'title company location')
            .sort({ appliedAt: -1 });
        res.json(apps);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// ---- COMPANY MANAGEMENT ----
exports.getAllCompanies = async (req, res) => {
    try {
        const { status } = req.query;
        let query = { role: 'company' };
        if (status === 'active') query.isBlocked = false;
        else if (status === 'blocked') query.isBlocked = true;

        const companies = await User.find(query).select('-password').sort({ createdAt: -1 });
        // Attach job counts
        const companiesWithCounts = await Promise.all(companies.map(async (c) => {
            const jobCount = await Job.countDocuments({ companyId: c._id });
            return { ...c.toObject(), jobCount };
        }));
        res.json(companiesWithCounts);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.toggleCompanyBlock = async (req, res) => {
    try {
        const company = await User.findById(req.params.id);
        if (!company || company.role !== 'company') return res.status(404).json({ msg: 'Company not found' });
        company.isBlocked = !company.isBlocked;
        await company.save();
        res.json({ msg: `Company ${company.isBlocked ? 'blocked' : 'unblocked'}`, isBlocked: company.isBlocked });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.deleteCompany = async (req, res) => {
    try {
        const company = await User.findById(req.params.id);
        if (!company || company.role !== 'company') return res.status(404).json({ msg: 'Company not found' });
        // Delete all jobs by this company
        await Job.deleteMany({ companyId: req.params.id });
        await User.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Company and their job postings removed' });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.updateCompanyApprovalStatus = async (req, res) => {
    try {
        const { status, reason } = req.body;
        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ msg: 'Invalid status' });
        }

        const company = await User.findById(req.params.id);
        if (!company || company.role !== 'company') {
            return res.status(404).json({ msg: 'Company not found' });
        }

        company.approvalStatus = status;
        if (status === 'REJECTED') {
            company.rejectionReason = reason;
        }
        await company.save();

        // Send Email Notification
        const sendEmail = require('../utils/sendEmail');
        if (status === 'APPROVED') {
            await sendEmail(
                company.email,
                "Company Account Approved",
                "Your company account has been approved. You can now log in and start posting jobs."
            );
        } else {
            await sendEmail(
                company.email,
                "Company Account Rejected",
                `Your company account request has been rejected. Reason: ${reason || 'Not provided'}`
            );
        }

        res.json({ msg: `Company ${status.toLowerCase()}`, status });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// ---- JOB MANAGEMENT ----
exports.getAllJobsAdmin = async (req, res) => {
    try {
        const { status } = req.query;
        let query = {};
        if (status) query.status = status;

        const jobs = await Job.find(query)
            .populate('companyId', 'name companyDetails')
            .sort({ date: -1 });
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.deleteJobAdmin = async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });
        res.json({ msg: 'Job deleted' });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.toggleJobStatus = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });
        job.status = job.status === 'Active' ? 'Closed' : 'Active';
        await job.save();
        res.json({ msg: `Job ${job.status}`, status: job.status });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.toggleJobVisibilityAdmin = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        job.isActive = !job.isActive;
        await job.save();
        res.json({ msg: `Job visibility ${job.isActive ? 'activated' : 'deactivated'}`, isActive: job.isActive });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// ---- APPLICATION MANAGEMENT ----
exports.getAllApplicationsAdmin = async (req, res) => {
    try {
        const { status, jobId, search } = req.query;
        let query = {};
        if (status) query.status = status;
        if (jobId) query.jobId = jobId;

        let apps = await Application.find(query)
            .populate('jobId', 'title company location')
            .populate('userId', 'name email')
            .sort({ appliedAt: -1 });

        if (search) {
            const s = search.toLowerCase();
            apps = apps.filter(a =>
                a.applicantDetails?.name?.toLowerCase().includes(s) ||
                a.applicantDetails?.email?.toLowerCase().includes(s) ||
                a.jobId?.title?.toLowerCase().includes(s)
            );
        }

        res.json(apps);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.updateApplicationStatusAdmin = async (req, res) => {
    try {
        const { status } = req.body;
        const app = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!app) return res.status(404).json({ msg: 'Application not found' });
        res.json({ msg: 'Status updated', application: app });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// ---- SYSTEM SETTINGS ----
exports.getSettings = async (req, res) => {
    try {
        let settings = await SystemSettings.findOne({ key: 'global' });
        if (!settings) {
            settings = await SystemSettings.create({ key: 'global' });
        }
        res.json(settings);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.updateSettings = async (req, res) => {
    try {
        const { minSkillMatchPercent, allowGuestApplications } = req.body;
        const settings = await SystemSettings.findOneAndUpdate(
            { key: 'global' },
            { minSkillMatchPercent, allowGuestApplications, updatedAt: Date.now() },
            { new: true, upsert: true }
        );
        res.json({ msg: 'Settings updated', settings });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};
// ---- RESUME MANAGEMENT ----
exports.getAllResumes = async (req, res) => {
    try {
        const resumes = await Resume.find()
            .populate('userId', 'name email')
            .sort({ date: -1 });
        res.json(resumes);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};
// ---- ROLE MANAGEMENT ----
exports.getAllRoles = async (req, res) => {
    try {
        const roles = await Role.find().sort({ createdAt: -1 });
        res.json(roles);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.createRole = async (req, res) => {
    try {
        const { roleName, category, requiredSkills, optionalSkills, description } = req.body;

        let role = await Role.findOne({ roleName });
        if (role) return res.status(400).json({ msg: 'Role already exists' });

        role = new Role({
            roleName,
            category,
            requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(',').map(s => s.trim()),
            optionalSkills: Array.isArray(optionalSkills) ? optionalSkills : (optionalSkills ? optionalSkills.split(',').map(s => s.trim()) : []),
            description,
            createdBy: req.user.id
        });

        await role.save();
        res.json(role);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.updateRole = async (req, res) => {
    try {
        const { roleName, category, requiredSkills, optionalSkills, description } = req.body;

        const roleFields = {
            roleName,
            category,
            requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(',').map(s => s.trim()),
            optionalSkills: Array.isArray(optionalSkills) ? optionalSkills : (optionalSkills ? optionalSkills.split(',').map(s => s.trim()) : []),
            description
        };

        const role = await Role.findByIdAndUpdate(
            req.params.id,
            { $set: roleFields },
            { new: true }
        );

        if (!role) return res.status(404).json({ msg: 'Role not found' });
        res.json(role);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.deleteRole = async (req, res) => {
    try {
        const role = await Role.findByIdAndDelete(req.params.id);
        if (!role) return res.status(404).json({ msg: 'Role not found' });
        res.json({ msg: 'Role removed' });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};
