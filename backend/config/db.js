const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // Timeout after 5s if MongoDB is unreachable
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
        console.error(`❌ MongoDB Connection Error: ${err.message}`);
        // Exit process with failure if database is critical
        // process.exit(1); 
        console.log('⚠️  The server is running, but database features will not work until MongoDB is connected.');
    }
};

module.exports = connectDB;
