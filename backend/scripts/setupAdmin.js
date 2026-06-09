const crypto = require('crypto');
const User = require('../models/User');

/**
 * Generates a cryptographically secure random password.
 * Guarantees: uppercase, lowercase, number, special character, min 16 chars.
 */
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
    // Fill remaining 8 characters
    for (let i = 0; i < 8; i++) {
        pass.push(all[crypto.randomInt(0, all.length)]);
    }
    // Shuffle array
    for (let i = pass.length - 1; i > 0; i--) {
        const j = crypto.randomInt(0, i + 1);
        [pass[i], pass[j]] = [pass[j], pass[i]];
    }
    return pass.join('');
}

/**
 * Runs on server startup. If no Super Admin exists, creates one and
 * prints the plain-text credentials to the terminal ONCE.
 * Credentials are never stored in plain text or exposed via API.
 */
async function setupSuperAdmin() {
    try {
        const existingAdmin = await User.findOne({ role: 'admin' });

        if (existingAdmin) {
            console.log('✅ Super Admin already exists. Skipping auto-setup.');
            return;
        }

        const plainPassword = generateStrongPassword();
        const plainPasskey = crypto.randomUUID();
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@jobmatcher.com';

        // Create user — pre-save hook in User.js will bcrypt both password and adminPasskey
        const admin = new User({
            name: 'Super Admin',
            email: adminEmail,
            password: plainPassword,
            adminPasskey: plainPasskey,
            role: 'admin',
            isVerified: true,
            isActive: true,
            isBlocked: false,
        });

        await admin.save();

        // ─────────────────────────────────────────────────────────
        //  TERMINAL-ONLY OUTPUT  (shown once, never again)
        // ─────────────────────────────────────────────────────────
        const line = '═'.repeat(60);
        console.log(`\n╔${line}╗`);
        console.log(`║${'  🔐  SUPER ADMIN ACCOUNT AUTO-GENERATED'.padEnd(60)}║`);
        console.log(`║${'  Save these credentials immediately!'.padEnd(60)}║`);
        console.log(`╠${line}╣`);
        console.log(`║  Email   : ${adminEmail.padEnd(48)}║`);
        console.log(`║  Password: ${plainPassword.padEnd(48)}║`);
        console.log(`║  Passkey : ${plainPasskey.padEnd(48)}║`);
        console.log(`╠${line}╣`);
        console.log(`║${'  ⚠️  These credentials will NOT be shown again.'.padEnd(62)}║`);
        console.log(`║${'  ⚠️  Store them in a secure password manager now.'.padEnd(62)}║`);
        console.log(`╚${line}╝\n`);

    } catch (err) {
        console.error('❌ Failed to create Super Admin:', err.message);
    }
}

module.exports = setupSuperAdmin;
