const Job = require('../models/Job');
const Application = require('../models/Application');

// Toggle Visibility
exports.toggleJobVisibility = async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        // Authorization: Ensure it's the company's job
        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        job.isActive = !job.isActive;
        await job.save();
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Start Hiring
exports.startHiring = async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        job.hiringStatus = 'ACTIVE';
        job.status = 'Active'; // Sync with legacy status field if needed
        await job.save();
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Stop Hiring
exports.stopHiring = async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        if (job.companyId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        job.hiringStatus = 'INACTIVE';
        await job.save();
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Application Count
exports.getApplicationCount = async (req, res) => {
    try {
        const count = await Application.countDocuments({ jobId: req.params.id });
        res.json({ count });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
