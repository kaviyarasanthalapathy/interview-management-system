const User = require('../models/User');
const OTP = require('../models/OTP');
const sendEmail = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Register User
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        let user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        user = new User({ name, email, password });
        await user.save();

        // Generate OTP
        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        const otpRecord = new OTP({ email, otp: otpValue });
        await otpRecord.save();

        // Send Email
        let emailResult;
        try {
            emailResult = await sendEmail(email, "Verify your account", `Your OTP is ${otpValue}`);
        } catch (emailError) {
            // Rollback: Delete user and OTP record if email fails
            await User.deleteOne({ _id: user._id });
            await OTP.deleteOne({ _id: otpRecord._id });
            return res.status(512).json({
                msg: 'Failed to send verification email. Please check your credentials or try again later.',
                error: emailError.message
            });
        }

        const response = { msg: 'User registered. Please verify your email.' };
        // If still in dev mode (placeholders or simulated), return OTP in response for testing
        if (emailResult?.simulated || process.env.EMAIL_USER === 'test@example.com') {
            response.isSimulated = true;
            response.otp = otpValue;
            response.msg = 'Dev Mode: User registered. Check backend terminal for OTP.';
        }
        res.status(201).json(response);
    } catch (err) {
        console.error('Registration Error:', err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// Verify Email
exports.verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const otpRecord = await OTP.findOne({ email, otp });

        if (!otpRecord) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        let user = await User.findOne({ email });
        user.isVerified = true;
        await user.save();

        await OTP.deleteMany({ email }); // Clear OTPs

        // Create JWT for auto-login after verification
        const payload = { user: { id: user.id } };
        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '1h' },
            (err, token) => {
                if (err) throw err;
                res.json({
                    msg: 'Email verified successfully',
                    token,
                    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
                });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        if (!user.isVerified) {
            return res.status(400).json({ msg: 'Please verify your email first' });
        }

        // Generate OTP for 2FA
        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        const otpRecord = new OTP({ email, otp: otpValue });
        await otpRecord.save();

        // Send Email
        let emailResult;
        try {
            emailResult = await sendEmail(email, "Login OTP", `Your Login OTP is ${otpValue}`);
        } catch (emailError) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return res.status(512).json({ msg: 'Failed to send login OTP email' });
        }

        const response = { msg: 'OTP sent to email' };
        if (emailResult?.simulated || process.env.EMAIL_USER === 'test@example.com') {
            response.isSimulated = true;
            response.otp = otpValue;
            response.msg = 'Dev Mode: OTP sent. Check backend terminal.';
        }
        res.json(response);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Verify Login OTP
exports.verifyLoginOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const otpRecord = await OTP.findOne({ email, otp });

        if (!otpRecord) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        const user = await User.findOne({ email });

        // Create JWT
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } });
        });

        await OTP.deleteMany({ email });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Resend OTP
exports.resendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        // Check if user exists (can be used for both registration and login resend)
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Generate new OTP
        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();

        // Update or create OTP record
        await OTP.findOneAndUpdate(
            { email },
            { otp: otpValue, createdAt: new Date() },
            { upsert: true, new: true }
        );

        // Send Email
        try {
            await sendEmail(email, "Your new OTP", `Your new OTP is ${otpValue}. It will expire in 5 minutes.`);
            res.json({ msg: 'New OTP sent to email' });
        } catch (emailError) {
            console.error('Resend OTP Email Error:', emailError.message);
            return res.status(512).json({ msg: 'Failed to send OTP email' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
