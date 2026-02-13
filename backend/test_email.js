const sendEmail = require('./utils/sendEmail');
require('dotenv').config();

async function test() {
    console.log("Testing email sending...");
    await sendEmail("test@example.com", "Test Subject", "Test Body");
    console.log("Test finished.");
}

test();
