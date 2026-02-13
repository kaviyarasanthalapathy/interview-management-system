require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const OTP = require('./models/OTP');

const clearDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to:', process.env.MONGODB_URI);

        const userRes = await User.deleteMany({});
        const otpRes = await OTP.deleteMany({});

        console.log(`Deleted ${userRes.deletedCount} users.`);
        console.log(`Deleted ${otpRes.deletedCount} OTPs.`);

        await mongoose.connection.close();
        console.log('Database cleared successfully.');
    } catch (err) {
        console.error('Error clearing database:', err);
    }
};

clearDatabase();
