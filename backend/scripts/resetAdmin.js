const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

function generateStrongPassword() {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const digits = '0123456789';
    const special = '!@#$%^&*()-_=+[]{}|;:,.<>?';
    const all = upper + lower + digits + special;
    const randomChar = (set) => set[crypto.randomInt(0, set.length)];
    let pass = [
        randomChar(upper), randomChar(upper),
        randomChar(lower), randomChar(lower),
        randomChar(digits), randomChar(digits),
        randomChar(special), randomChar(special),
    ];
    for (let i = 0; i < 8; i++) {
        pass.push(all[crypto.randomInt(0, all.length)]);
    }
    for (let i = pass.length - 1; i > 0; i--) {
        const j = crypto.randomInt(0, i + 1);
        [pass[i], pass[j]] = [pass[j], pass[i]];
    }
    return pass.join('');
}

async function resetSuperAdmin() {
    try {
        const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
        if (!mongoUri) {
            console.error('❌ MongoDB connection string not defined in environment variables.');
            process.exit(1);
        }
        await mongoose.connect(mongoUri);
        const admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.error('❌ No Super Admin found in the database.');
            process.exit(1);
        }
        const newPassword = generateStrongPassword();
        const newPasskey = crypto.randomUUID();
        admin.password = newPassword; // pre‑save hook will hash it
        admin.adminPasskey = newPasskey; // pre‑save hook will hash it
        await admin.save();
        const line = '═'.repeat(60);
        console.log(`\n╔${line}╗`);
        console.log(`║${'  🔐  SUPER ADMIN PASSWORD RESET'.padEnd(60)}║`);
        console.log(`╠${line}╣`);
        console.log(`║  Email   : ${admin.email.padEnd(48)}║`);
        console.log(`║  Password: ${newPassword.padEnd(48)}║`);
        console.log(`║  Passkey : ${newPasskey.padEnd(48)}║`);
        console.log(`╚${line}╝\n`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Reset failed:', err.message);
        process.exit(1);
    }
}

resetSuperAdmin();
