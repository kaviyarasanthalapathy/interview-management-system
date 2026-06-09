const fetch = require('node-fetch');
require('dotenv').config({ path: './.env' });

const mongoose = require('mongoose');
const Application = require('./models/Application');
const User = require('./models/User');
const jwt = require('jsonwebtoken');

async function reproduce() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find an application
        const app = await Application.findOne({ status: 'Under Review' });
        if (!app) {
            console.log('No "Under Review" application found.');
            return;
        }

        // Find the company user for this job
        const Job = require('./models/Job');
        const job = await Job.findById(app.jobId);
        if (!job) {
            console.log('Job not found for application.');
            return;
        }

        const companyUser = await User.findById(job.companyId);

        if (!companyUser) {
            console.log('Company user not found.');
            return;
        }

        // Generate a token
        const token = jwt.sign({ id: companyUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        console.log(`Testing update for App ID: ${app._id}`);
        console.log(`Update Data: { status: "Interviewing", interviewStage: "Round 1 Assigned" }`);

        try {
            const response = await fetch(`http://localhost:5000/api/applications/status/${app._id}`, {
                method: 'PUT',
                body: JSON.stringify({ status: 'Interviewing', interviewStage: 'Round 1 Assigned' }),
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (response.ok) {
                console.log('Success!', data);
            } else {
                console.log('Failed!');
                console.log('Status Code:', response.status);
                console.log('Response Body:', data);
            }
        } catch (err) {
            console.log('Error Message:', err.message);
        }

        mongoose.connection.close();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

reproduce();
