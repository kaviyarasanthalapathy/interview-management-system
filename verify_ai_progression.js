const fetch = require('node-fetch');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function verifyAI() {
    console.log('--- Starting AI Evaluation Verification ---');

    try {
        await mongoose.connect(MONGODB_URI);
        const Application = require('./backend/models/Application');
        const Interview = require('./backend/models/Interview');
        const interviewController = require('./backend/controllers/interviewController');

        // 1. Find a pending Round 1 assessment
        let interview = await Interview.findOne({ round: 'Round 1', status: 'Pending' });

        if (!interview) {
            console.log('No pending Round 1 found. Creating one...');
            const anyApp = await Application.findOne();
            if (!anyApp) {
                console.error('No applications found.');
                process.exit(1);
            }
            interview = new Interview({
                applicationId: anyApp._id,
                interviewType: 'Assessment',
                round: 'Round 1',
                token: 'test-ai-token-' + Date.now(),
                questions: [{ question: 'Explain what is a closure in JavaScript?', skill: 'JavaScript' }],
                expiresAt: new Date(Date.now() + 86400000)
            });
            await interview.save();
        }

        console.log(`Testing with Interview Token: ${interview.token}`);

        // 2. Simulate submission with "High Score" answers
        // Closure keywords: function scope, parent scope, lexical environment, persistent variables
        const highQualityAnswers = [
            {
                question: 'Explain what is a closure in JavaScript?',
                answer: 'A closure is a function that has access to its parent scope, even after the parent function has closed. It involves a lexical environment and allows for persistent variables.'
            }
        ];

        console.log('Submitting high quality answers (Expected score >= 80)...');

        // We simulate the req/res for the controller
        const req = {
            params: { token: interview.token },
            body: { answers: highQualityAnswers }
        };
        const res = {
            json: (data) => {
                console.log('Response:', data);
                if (data.score >= 80 && data.status === 'Shortlisted') {
                    console.log('[PASS] Automated progression successful for high score.');
                } else {
                    console.log('[FAIL] Progression failed for high score.');
                }
            },
            status: (code) => ({
                send: (msg) => console.log(`Error ${code}: ${msg}`),
                json: (msg) => console.log(`Error ${code}:`, msg)
            })
        };

        await interviewController.submitInterview(req, res);

        // 3. Test Rejection (Score < 80)
        console.log('\nTesting low quality answers (Expected score < 80)...');
        const newInterview = new Interview({
            applicationId: interview.applicationId,
            interviewType: 'Assessment',
            round: 'Round 1',
            token: 'test-fail-token-' + Date.now(),
            questions: [{ question: 'Explain what is a closure in JavaScript?', skill: 'JavaScript' }],
            expiresAt: new Date(Date.now() + 86400000)
        });
        await newInterview.save();

        const lowQualityAnswers = [
            {
                question: 'Explain what is a closure in JavaScript?',
                answer: 'I do not know what this is.'
            }
        ];

        const reqFail = {
            params: { token: newInterview.token },
            body: { answers: lowQualityAnswers }
        };
        const resFail = {
            json: (data) => {
                console.log('Response:', data);
                if (data.score < 80 && data.status === 'Rejected') {
                    console.log('[PASS] Automated rejection successful for low score.');
                } else {
                    console.log('[FAIL] Rejection failed for low score.');
                }
            },
            status: (code) => ({
                send: (msg) => console.log(`Error ${code}: ${msg}`),
                json: (msg) => console.log(`Error ${code}:`, msg)
            })
        };

        await interviewController.submitInterview(reqFail, resFail);

        console.log('\n--- AI Verification Complete ---');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verifyAI();
