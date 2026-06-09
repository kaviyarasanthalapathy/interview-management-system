const mongoose = require('mongoose');
const Application = require('./models/Application');
const Job = require('./models/Job');
const User = require('./models/User');
require('dotenv').config();

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const appId = '699cfed67ae5ef490a4acee1';
        const application = await Application.findById(appId);
        if (!application) {
            console.log('Application not found:', appId);
            process.exit(0);
        }
        console.log('Application found. Job ID:', application.jobId);

        const job = await Job.findById(application.jobId);
        if (!job) {
            console.log('Job not found:', application.jobId);
            process.exit(0);
        }
        console.log('Job found. Company ID:', job.companyId);

        const company = await User.findById(job.companyId);
        console.log('Job Company User:', company ? company.name + ' (' + company.email + ') [' + company.role + ']' : 'NOT FOUND');

        // Let's also find all company users
        const companies = await User.find({ role: 'company' });
        console.log('Available Company Users:');
        companies.forEach(c => console.log(`- ${c.name} (${c.email}) [${c._id}]`));

        mongoose.connection.close();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
