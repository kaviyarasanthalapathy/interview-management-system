const mongoose = require('mongoose');
require('dotenv').config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const collection = mongoose.connection.db.collection('interviews');

        console.log('--- Index Check ---');
        const indexes = await collection.indexes();
        console.log(JSON.stringify(indexes, null, 2));

        console.log('\n--- Null Value Check ---');
        const countNull = await collection.countDocuments({ token: null });
        console.log('Count with token: null -', countNull);

        const countUndefined = await collection.countDocuments({ token: { $exists: false } });
        console.log('Count without token field -', countUndefined);

        const sampleNulls = await collection.find({ token: null }).limit(5).toArray();
        console.log('Sample Null Records IDs:', sampleNulls.map(r => r._id));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

check();
