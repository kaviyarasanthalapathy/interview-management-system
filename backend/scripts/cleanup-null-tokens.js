const mongoose = require('mongoose');
require('dotenv').config();

const cleanup = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const collection = mongoose.connection.db.collection('interviews');

        console.log('Finding records with token: null...');
        const count = await collection.countDocuments({ token: null });
        console.log(`Found ${count} records with token: null.`);

        if (count > 0) {
            console.log('Removing token field from these records...');
            const result = await collection.updateMany(
                { token: null },
                { $unset: { token: "" } }
            );
            console.log(`Updated ${result.modifiedCount} records (token field removed).`);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

cleanup();
