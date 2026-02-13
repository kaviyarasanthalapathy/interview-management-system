const mongoose = require('mongoose');
require('dotenv').config();
const Job = require('./models/Job');

async function checkJobs() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Job.countDocuments();
        console.log(`\n✅ Total jobs in database: ${count}`);

        const jobs = await Job.find().limit(10);
        console.log('\n📋 Sample jobs:');
        jobs.forEach((j, i) => {
            console.log(`${i + 1}. ${j.title} at ${j.company} (${j.location})`);
        });

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkJobs();
