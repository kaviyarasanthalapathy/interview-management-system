require('dotenv').config();
const sendEmail = require('./utils/sendEmail');

async function test() {
    console.log("Starting email test...");
    console.log("EMAIL_USER:", process.env.EMAIL_USER);
    console.log("EMAIL_PASS length:", process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : 0);

    try {
        await sendEmail('s.kaviyarasan21rcs05@gmail.com', 'Test Email', 'If you see this, email is working!');
        console.log("Test finished successfully.");
    } catch (error) {
        console.error("Test failed with error:", error.message);
        if (error.stack) console.error(error.stack);
    }
    process.exit();
}

test();
