const nodemailer = require('nodemailer');
require('dotenv').config();

const testEmail = async () => {
    console.log("Testing Email configuration...");
    console.log("Using Email:", process.env.EMAIL_USER);

    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'test@example.com') {
        console.error("ERROR: Please update EMAIL_USER in .env with a real email address.");
        return;
    }

    if (!process.env.EMAIL_PASS || process.env.EMAIL_PASS === 'testpass') {
        console.error("ERROR: Please update EMAIL_PASS in .env with a real password or App Password.");
        return;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    try {
        await transporter.verify();
        console.log("✅ SMTP Configuration is correct!");

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER, // Send to self
            subject: "Test OTP Email Setup",
            text: "If you received this, your email configuration is working correctly!",
        });
        console.log("✅ Test email sent successfully to:", process.env.EMAIL_USER);
    } catch (error) {
        console.error("❌ Email test failed:", error.message);
        if (error.message.includes('Invalid login')) {
            console.log("TIP: If using Gmail, ensure you are using an 'App Password', not your main account password.");
        }
    }
};

testEmail();
