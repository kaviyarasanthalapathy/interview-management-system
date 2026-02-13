const nodemailer = require('nodemailer');

const sendEmail = async (email, subject, text) => {
    // Log to console for debugging regardless of environment
    console.log("-----------------------------------------");
    console.log(`Sending Email To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log("-----------------------------------------");

    // Simulation block removed to force real email delivery

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: subject,
            text: text,
        });

        console.log("Email sent successfully to:", email);
    } catch (error) {
        console.error("Email delivery failed:", error.message);
        throw error;
    }
};

module.exports = sendEmail;
