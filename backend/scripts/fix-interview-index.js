const mongoose = require('mongoose');
require('dotenv').config();

const fixIndex = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        const collection = mongoose.connection.db.collection('interviews');

        console.log('Checking indexes...');
        const indexes = await collection.indexes();
        const hasTokenIndex = indexes.some(idx => idx.name === 'token_1');

        if (hasTokenIndex) {
            console.log('Dropping index: token_1...');
            await collection.dropIndex('token_1');
            console.log('Index token_1 dropped successfully.');
        } else {
            console.log('Index token_1 not found. Nothing to drop.');
        }

        console.log('Done.');
        process.exit(0);
    } catch (err) {
        console.error('Error fixing index:', err.message);
        process.exit(1);
    }
};

fixIndex();
