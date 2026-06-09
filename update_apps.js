const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://127.0.0.1:27017/job-matcher';

async function updateApplications() {
    try {
        await mongoose.connect(MONGODB_URI);
        const db = mongoose.connection.db;

        const result = await db.collection('applications').updateMany(
            {},
            { $set: { matchPercentage: 100 } }
        );

        console.log(`Successfully updated ${result.modifiedCount} applications to 100% match.`);
        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

updateApplications();
