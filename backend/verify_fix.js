const mongoose = require('mongoose');
require('dotenv').config();
const Interview = require('./models/Interview');

const verifyFix = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        const appId1 = new mongoose.Types.ObjectId();
        const appId2 = new mongoose.Types.ObjectId();

        console.log('Attempting to create first scheduled interview...');
        const int1 = new Interview({
            applicationId: appId1,
            interviewType: 'Scheduled',
            round: 'Round 3',
            status: 'Scheduled'
        });
        await int1.save();
        console.log('First interview saved.');

        console.log('Attempting to create second scheduled interview (to check for token conflict)...');
        const int2 = new Interview({
            applicationId: appId2,
            interviewType: 'Scheduled',
            round: 'Round 3',
            status: 'Scheduled'
        });
        await int2.save();
        console.log('Second interview saved successfully! Conflict issue resolved.');

        // Cleanup
        await Interview.deleteOne({ _id: int1._id });
        await Interview.deleteOne({ _id: int2._id });
        console.log('Cleanup complete.');

        process.exit(0);
    } catch (err) {
        console.error('Verification failed:', err);
        process.exit(1);
    }
};

verifyFix();
