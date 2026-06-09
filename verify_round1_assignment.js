const mongoose = require('mongoose');
const Application = require('./backend/models/Application');
const Interview = require('./backend/models/Interview');
const Job = require('./backend/models/Job');
require('dotenv').config({ path: './backend/.env' });

async function verify() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find an application in 'Under Review'
        const app = await Application.findOne({ status: 'Under Review' });
        if (!app) {
            console.log('No "Under Review" application found. Please run a previous setup script or create one manually.');
            process.exit(0);
        }

        console.log(`Original App Stage: ${app.interviewStage}`);

        // Simulate Controller Logic
        // In real app, this happens via axios.put('/api/applications/status/:id', { status: 'Interviewing', interviewStage: 'Round 1 Assigned' })

        // This script will just check if we can save these values
        app.status = 'Interviewing';
        app.interviewStage = 'Round 1 Assigned';
        await app.save();

        console.log('Stage updated to Round 1 Assigned');

        const updatedApp = await Application.findById(app._id);
        if (updatedApp.interviewStage === 'Round 1 Assigned') {
            console.log('✅ Successfully updated to Round 1 Assigned');
        } else {
            console.log('❌ Failed to update stage');
        }

        mongoose.connection.close();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

verify();
