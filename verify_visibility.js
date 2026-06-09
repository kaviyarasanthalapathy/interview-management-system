const mongoose = require('mongoose');
const Job = require('./backend/models/Job');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

async function verify() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Find a job
        let job = await Job.findOne();
        if (!job) {
            console.log('No jobs found to test.');
            return;
        }

        console.log(`Testing Job: ${job.title} (ID: ${job._id})`);
        console.log(`Initial isActive: ${job.isActive}`);

        // 2. Set to inactive
        job.isActive = false;
        await job.save();
        console.log('Set isActive to false');

        // 3. Verify in DB
        let updatedJob = await Job.findById(job._id);
        console.log(`Verified isActive in DB: ${updatedJob.isActive}`);

        if (updatedJob.isActive !== false) {
            throw new Error('isActive failed to update to false');
        }

        // 4. Set back to active
        updatedJob.isActive = true;
        await updatedJob.save();
        console.log('Set isActive back to true');

        let finalJob = await Job.findById(job._id);
        console.log(`Final isActive in DB: ${finalJob.isActive}`);

        if (finalJob.isActive !== true) {
            throw new Error('isActive failed to update back to true');
        }

        console.log('Verification Success!');
    } catch (err) {
        console.error('Verification Failed:', err.message);
    } finally {
        await mongoose.disconnect();
    }
}

verify();
