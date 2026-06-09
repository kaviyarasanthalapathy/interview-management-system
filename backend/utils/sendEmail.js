const nodemailer = require('nodemailer');

const sendEmail = async (email, subject, text, html) => {
    // Log to console for debugging regardless of environment
    console.log("-----------------------------------------");
    console.log(`Sending Email To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log("-----------------------------------------");

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER.trim(),
                pass: process.env.EMAIL_PASS.trim(),
            },
        });

        await transporter.sendMail({
            from: process.env.EMAIL_USER.trim(),
            to: email,
            subject: subject,
            text: text,
            html: html
        });

        console.log("Email sent successfully to:", email);
    } catch (error) {
        console.error("Email delivery failed:", error.message);
        throw error;
    }
};

module.exports = sendEmail;
