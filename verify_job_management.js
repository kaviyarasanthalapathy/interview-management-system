const fetch = require('node-fetch');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function verifyJobManagement() {
    console.log('--- Starting Job Management Lifecycle Verification ---');

    try {
        await mongoose.connect(MONGODB_URI);
        const Job = require('./backend/models/Job');
        const User = require('./backend/models/User');
        const jobController = require('./backend/controllers/jobController');

        // 1. Find a company user
        const companyUser = await User.findOne({ role: 'company' });
        if (!companyUser) {
            console.log('[FAIL] No company user found for testing.');
            return;
        }
        const mockUser = { id: companyUser._id.toString() };

        // 2. Test Job Creation
        console.log('\nStep 1: Creating a test job...');
        const reqCreate = {
            body: {
                title: 'Test Job for Lifecycle',
                company: 'Lab Corp',
                description: 'Initial description',
                experience: '1 year',
                location: 'Remote',
                salary: '$50k',
                requiredSkills: ['Test'],
                industry: 'QA'
            },
            user: mockUser
        };
        let createdJob;
        const resCreate = {
            json: (data) => {
                createdJob = data;
                console.log(`[PASS] Job created with ID: ${data._id}`);
            },
            status: (code) => ({ json: (data) => console.log(`[ERROR] Create failed with status ${code}:`, data) })
        };
        await jobController.createJob(reqCreate, resCreate);

        if (!createdJob) return;

        // 3. Test Job Update
        console.log('\nStep 2: Updating the job...');
        const reqUpdate = {
            params: { id: createdJob._id },
            body: {
                title: 'Updated Test Job',
                description: 'Updated description for the lifecycle test',
                status: 'Closed'
            },
            user: mockUser
        };
        const resUpdate = {
            json: (data) => {
                if (data.title === 'Updated Test Job' && data.status === 'Closed') {
                    console.log('[PASS] Job updated successfully.');
                } else {
                    console.log('[FAIL] Job update returned unexpected data:', data);
                }
            },
            status: (code) => ({ json: (data) => console.log(`[ERROR] Update failed with status ${code}:`, data) })
        };
        await jobController.updateJob(reqUpdate, resUpdate);

        // 4. Verify unauthorized update (using different mock user)
        console.log('\nStep 3: Testing unauthorized update...');
        const reqUnauth = {
            params: { id: createdJob._id },
            body: { title: 'Hacked Title' },
            user: { id: new mongoose.Types.ObjectId().toString() }
        };
        const resUnauth = {
            status: (code) => ({
                json: (data) => {
                    if (code === 401) {
                        console.log('[PASS] Unauthorized update correctly blocked.');
                    } else {
                        console.log('[FAIL] Unauthorized update NOT blocked correctly. Status:', code);
                    }
                    return { json: () => { } };
                }
            })
        };
        await jobController.updateJob(reqUnauth, resUnauth);

        // 5. Test Job Deletion
        console.log('\nStep 4: Deleting the job...');
        const reqDelete = {
            params: { id: createdJob._id },
            user: mockUser
        };
        const resDelete = {
            json: (data) => {
                if (data.msg === 'Job removed') {
                    console.log('[PASS] Job deleted successfully.');
                } else {
                    console.log('[FAIL] Delete message unexpected:', data);
                }
            },
            status: (code) => ({ json: (data) => console.log(`[ERROR] Delete failed with status ${code}:`, data) })
        };
        await jobController.deleteJob(reqDelete, resDelete);

        // 6. Verify job is gone
        const finalJob = await Job.findById(createdJob._id);
        if (!finalJob) {
            console.log('[PASS] Verified job is no longer in database.');
        } else {
            console.log('[FAIL] Job still exists in database after deletion!');
        }

        console.log('\n--- Job Management Lifecycle Verification Complete ---');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verifyJobManagement();
