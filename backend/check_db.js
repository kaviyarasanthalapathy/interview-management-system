require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to:', process.env.MONGODB_URI);

        const users = await User.find({}, 'email name');
        console.log('Current Users in Database:');
        if (users.length === 0) {
            console.log('None (Database is empty)');
        } else {
            users.forEach(u => console.log(`- ${u.name} (${u.email})`));
        }

        await mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
};

checkUsers();
