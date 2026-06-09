const fetch = require('node-fetch');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function verifyRejectionReason() {
    console.log('--- Starting Rejection Reason Verification ---');

    try {
        await mongoose.connect(MONGODB_URI);
        const Application = require('./backend/models/Application');
        const Job = require('./backend/models/Job');
        const applicationController = require('./backend/controllers/applicationController');

        // 1. Find or create an application for testing
        let app = await Application.findOne();
        if (!app) {
            console.error('No applications found to test with.');
            process.exit(1);
        }

        // Mock req.user for authorization
        const job = await Job.findById(app.jobId);
        const mockUser = { id: job.companyId.toString() };

        console.log(`Testing with Application ID: ${app._id}`);

        // 2. Test Rejection WITHOUT Reason (Should Fail)
        console.log('\nSubmitting rejection WITHOUT reason (Expected 400 Error)...');
        const reqNoReason = {
            params: { id: app._id },
            body: { status: 'Rejected' },
            user: mockUser
        };
        const resNoReason = {
            status: (code) => ({
                json: (data) => {
                    if (code === 400 && data.msg === 'Rejection reason is required') {
                        console.log('[PASS] Rejection without reason correctly blocked.');
                    } else {
                        console.log('[FAIL] Rejection without reason was not blocked correctly.', code, data);
                    }
                    return { json: () => { } };
                }
            })
        };
        await applicationController.updateApplicationStatus(reqNoReason, resNoReason);

        // 3. Test Rejection WITH Reason (Should Pass)
        const testReason = "Test rejection reason - insufficient domain knowledge.";
        console.log(`\nSubmitting rejection WITH reason: "${testReason}" (Expected 200 Success)...`);
        const reqWithReason = {
            params: { id: app._id },
            body: { status: 'Rejected', rejectionReason: testReason },
            user: mockUser
        };
        const resWithReason = {
            json: (data) => {
                if (data.status === 'Rejected' && data.rejectionReason === testReason) {
                    console.log('[PASS] Rejection with reason successful.');
                    console.log(`[VERIFY] Rejection Reason in DB: ${data.rejectionReason}`);
                } else {
                    console.log('[FAIL] Rejection with reason failed.', data);
                }
            },
            status: (code) => ({
                json: (data) => console.log(`Error ${code}:`, data)
            })
        };
        await applicationController.updateApplicationStatus(reqWithReason, resWithReason);

        // 4. Verify in DB directly
        const updatedApp = await Application.findById(app._id);
        if (updatedApp.rejectionReason === testReason && updatedApp.rejectedAt) {
            console.log('[PASS] Rejection reason and timestamp persisted in DB.');
        } else {
            console.log('[FAIL] Data not persisted correctly in DB.');
        }

        console.log('\n--- Rejection Reason Verification Complete ---');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verifyRejectionReason();
