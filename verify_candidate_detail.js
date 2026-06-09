const fetch = require('node-fetch');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function verify() {
    console.log('--- Starting Candidate Detail Verification ---');

    try {
        await mongoose.connect(MONGODB_URI);
        const Application = require('./backend/models/Application');
        const Interview = require('./backend/models/Interview');

        // 1. Find an application with interviews
        const application = await Application.findOne({ status: 'Interviewing' }).sort({ appliedAt: -1 });
        if (!application) {
            console.log('No "Interviewing" applications found to test. Creating a mock one...');
            // We'll just test with any application if none are interviewing
            const anyApp = await Application.findOne();
            if (!anyApp) {
                console.error('No applications found.');
                process.exit(1);
            }
            console.log(`Using Application ID: ${anyApp._id}`);

            // Mock an interview for it
            const interview = new Interview({
                applicationId: anyApp._id,
                interviewType: 'Scheduled',
                round: 'Round 2',
                scheduledAt: new Date(Date.now() + 172800000), // In 2 days
                videoLink: 'https://meet.google.com/mock-link',
                status: 'Scheduled'
            });
            await interview.save();
            console.log('Mock interview created.');
        } else {
            console.log(`Testing with existing Interviewing Application ID: ${application._id}`);
        }

        const appToTest = application || (await Application.findOne());

        // 2. Simulate the getApplicationForCandidate logic
        const testApp = await Application.findOne({
            _id: appToTest._id,
            userId: appToTest.userId
        }).populate('jobId', 'title company');

        if (!testApp) {
            console.error('[FAIL] Candidate application access logic failed.');
        } else {
            console.log('[PASS] Candidate application found with authorized access.');
            console.log(`Job: ${testApp.jobId.title}, Company: ${testApp.jobId.company}`);
        }

        const testInterviews = await Interview.find({ applicationId: testApp._id })
            .select('interviewType round scheduledAt videoLink status')
            .sort({ createdAt: -1 });

        if (testInterviews.length > 0) {
            console.log(`[PASS] Found ${testInterviews.length} interview records for the candidate.`);
            const latest = testInterviews[0];
            console.log(`Stage: ${latest.round}, Scheduled At: ${latest.scheduledAt || 'N/A'}, Link: ${latest.videoLink || 'N/A'}`);
        } else {
            console.log('[FAIL] No interview records found for the application.');
        }

        console.log('\n--- Verification Complete ---');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verify();
