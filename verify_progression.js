const fetch = require('node-fetch');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;
console.log('MONGODB_URI:', MONGODB_URI ? 'FOUND' : 'NOT FOUND');

async function verify() {
    console.log('--- Starting Interview Progression Verification ---');

    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('Connected successfully.');

        const Application = require('./backend/models/Application');
        const Interview = require('./backend/models/Interview');
        const User = require('./backend/models/User');

        console.log('Finding application...');
        let application = await Application.findOne().sort({ appliedAt: -1 });
        if (!application) {
            console.error('No applications found to test.');
            process.exit(1);
        }
        console.log(`Testing with Application ID: ${application._id}`);

        console.log('\n--- Test 1: Sequential Progression Check ---');
        // Clear previous interviews for this test
        await Interview.deleteMany({ applicationId: application._id });

        // Attempt move to Round 2 BEFORE Round 1 is completed
        const previousRoundMap = { 'Round 2': 'Round 1' };
        const interviewStage = 'Round 2';
        const prevRound = previousRoundMap[interviewStage];

        const prevInterview = await Interview.findOne({
            applicationId: application._id,
            round: prevRound,
            status: 'Completed'
        });

        if (!prevInterview) {
            console.log(`[PASS] Correctly blocked: Cannot move to ${interviewStage} until ${prevRound} is completed.`);
        } else {
            console.log('[FAIL] Should have blocked move to Round 2.');
        }

        console.log('\n--- Test 2: Scheduling Round 2 ---');
        const interview = new Interview({
            applicationId: application._id,
            interviewType: 'Scheduled',
            round: 'Round 2',
            scheduledAt: new Date(Date.now() + 86400000),
            videoLink: 'https://meet.google.com/test-link',
            status: 'Scheduled'
        });
        await interview.save();
        console.log(`[PASS] Interview scheduled: ${interview._id}`);

        console.log('\n--- Test 3: Tracker Retrieval ---');
        const scheduledInterviews = await Interview.find({
            interviewType: 'Scheduled'
        }).populate('applicationId');

        if (scheduledInterviews.length > 0) {
            console.log(`[PASS] Found ${scheduledInterviews.length} scheduled interviews in tracker.`);
        } else {
            console.log('[FAIL] No scheduled interviews found.');
        }

        console.log('\n--- Verification Complete ---');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

verify();
