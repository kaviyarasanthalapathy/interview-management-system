const fetch = require('node-fetch');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function verifyStrictControl() {
    console.log('--- Starting Strict Stage Control Verification ---');

    try {
        await mongoose.connect(MONGODB_URI);
        const Application = require('./backend/models/Application');
        const Job = require('./backend/models/Job');
        const Interview = require('./backend/models/Interview');
        const applicationController = require('./backend/controllers/applicationController');
        const interviewController = require('./backend/controllers/interviewController');

        // 1. Find or create an application in Round 1
        let app = await Application.findOne({ interviewStage: 'Round 1' });
        if (!app) {
            console.log('No Round 1 application found, finding any application to reset.');
            app = await Application.findOne();
            app.interviewStage = 'Round 1';
            app.status = 'Applied';
            await app.save();
        }

        const job = await Job.findById(app.jobId);
        const mockUser = { id: job.companyId.toString() };

        console.log(`Testing with Application ID: ${app._id} (Current Stage: ${app.interviewStage})`);

        // 2. Test Manual Entry to Round 2 (Should Fail)
        console.log('\nAttempting manual move to Round 2 (Expected 403 Forbidden)...');
        const reqManualR2 = {
            params: { id: app._id },
            body: { interviewStage: 'Round 2' },
            user: mockUser
        };
        const resManualR2 = {
            status: (code) => ({
                json: (data) => {
                    if (code === 403 && data.msg.includes('Manual entry into Round 2 is prohibited')) {
                        console.log('[PASS] Manual Round 2 entry correctly blocked.');
                    } else {
                        console.log('[FAIL] Manual Round 2 entry was not blocked correctly.', code, data);
                    }
                    return { json: () => { } };
                }
            })
        };
        await applicationController.updateApplicationStatus(reqManualR2, resManualR2);

        // 3. Test Manual Shortlist during R1 (Should Fail)
        console.log('\nAttempting manual Shortlist during Round 1 (Expected 403 Forbidden)...');
        const reqManualShortlist = {
            params: { id: app._id },
            body: { status: 'Shortlisted' },
            user: mockUser
        };
        const resManualShortlist = {
            status: (code) => ({
                json: (data) => {
                    if (code === 403) {
                        console.log('[PASS] Manual Shortlist during R1 correctly blocked.');
                    } else {
                        console.log('[FAIL] Manual Shortlist during R1 was not blocked.', code, data);
                    }
                    return { json: () => { } };
                }
            })
        };
        await applicationController.updateApplicationStatus(reqManualShortlist, resManualShortlist);

        // 4. Test AI Progression (Should Pass and Move to R2)
        console.log('\nPerforming AI Assessment submission (Score: 90%)...');
        const interview = new Interview({
            applicationId: app._id,
            jobId: app.jobId,
            candidateId: app.userId,
            round: 'Round 1',
            status: 'Pending'
        });
        await interview.save();

        const reqAI = {
            body: {
                interviewId: interview._id,
                answers: [
                    { question: 'Test?', answer: 'This is a very detailed and high quality answer with specific keywords like performance and security.' }
                ]
            }
        };
        const resAI = {
            json: (data) => console.log(`AI Submission Result: ${data.msg} (Score: ${data.score}%)`),
            status: () => ({ json: () => { } })
        };
        await interviewController.submitInterview(reqAI, resAI);

        const appAfterAI = await Application.findById(app._id);
        if (appAfterAI.interviewStage === 'Round 2' && appAfterAI.status === 'Shortlisted') {
            console.log('[PASS] AI correctly promoted candidate to Round 2.');
        } else {
            console.log('[FAIL] AI promotion failed.', appAfterAI.interviewStage, appAfterAI.status);
        }

        // 5. Test Manual Move to Round 3 without R2 Completion (Should Fail)
        console.log('\nAttempting manual move to Round 3 without R2 completion (Expected 400)...');
        const reqR3Fail = {
            params: { id: app._id },
            body: { interviewStage: 'Round 3' },
            user: mockUser
        };
        const resR3Fail = {
            status: (code) => ({
                json: (data) => {
                    if (code === 400 && data.msg.includes('Cannot move to Round 3 until Round 2 is successfully completed')) {
                        console.log('[PASS] Round 3 bypass blocked.');
                    } else {
                        console.log('[FAIL] Round 3 bypass was not blocked correctly.', code, data);
                    }
                    return { json: () => { } };
                }
            })
        };
        await applicationController.updateApplicationStatus(reqR3Fail, resR3Fail);

        console.log('\n--- Strict Stage Control Verification Complete ---');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verifyStrictControl();
