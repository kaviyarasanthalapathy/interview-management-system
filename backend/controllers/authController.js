const User = require('../models/User');
const OTP = require('../models/OTP');
const sendEmail = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Register User
exports.register = async (req, res) => {
    try {
        const { name, email, password, role, companyDetails } = req.body;
        let user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        // Validation for company role
        if (role === 'company') {
            if (!companyDetails || !companyDetails.companyName) {
                return res.status(400).json({ msg: 'Company name is required for company registration' });
            }
        }

        // Restrict registration to user and company only
        if (role === 'admin') {
            return res.status(403).json({ msg: 'Admin registration is not allowed via this portal' });
        }

        user = new User({
            name,
            email,
            password,
            role: role || 'user',
            companyDetails: role === 'company' ? companyDetails : undefined,
            approvalStatus: role === 'company' ? 'PENDING' : 'APPROVED'
        });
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
            process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi',
            { expiresIn: process.env.JWT_EXPIRE || '24h' },
            (err, token) => {
                if (err) throw err;
                res.json({
                    msg: 'Email verified successfully',
                    token,
                    user: { id: user.id, name: user.name, email: user.email, role: user.role, companyDetails: user.companyDetails, approvalStatus: user.approvalStatus, createdAt: user.createdAt }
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
        const { email, password, role, adminPasskey, device_id } = req.body;
        const trimmedEmail = email.trim();
        console.log(`Login attempt for: '${trimmedEmail}' with role: '${role}'`);

        // Need to explicitly select adminPasskey since select: false in schema
        const user = await User.findOne({ email: trimmedEmail }).select('+password +adminPasskey');
        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Role Validation
        if (role && user.role !== role) {
            return res.status(403).json({ msg: `Access denied. This portal is for ${role}s only.` });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Admin Passkey Verification
        if (user.role === 'admin') {
            if (!adminPasskey) {
                return res.status(400).json({ msg: 'Admin Passkey is required' });
            }
            const isPasskeyMatch = await user.matchPasskey(adminPasskey);
            if (!isPasskeyMatch) {
                return res.status(400).json({ msg: 'Invalid Admin Passkey' });
            }
        }

        // --- ENFORCE ADVANCED FLOW FOR COMPANIES ---
        if (user.role === 'company') {
            return res.status(403).json({ msg: 'Please use the dedicated Company Login portal for enhanced security.' });
        }
        // -------------------------------------------

        // Skip email verification for Admins
        if (user.role !== 'admin' && !user.isVerified) {
            return res.status(400).json({ msg: 'Please verify your email first' });
        }

        // Check Company Approval Status
        if (user.role === 'company' && user.approvalStatus === 'REJECTED') {
            return res.status(403).json({
                msg: 'Your company account has been rejected.',
                reason: user.rejectionReason
            });
        }

        // Direct login for Admins (Skip OTP)
        if (user.role === 'admin') {
            const payload = { user: { id: user.id, role: user.role } };
            const token = jwt.sign(payload, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi', { expiresIn: process.env.JWT_EXPIRE || '24h' });

            // Don't send sensitive info
            const userResponse = {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            };

            return res.json({
                msg: 'Admin Login successful',
                token,
                user: userResponse
            });
        }

        // Check for trusted device
        if (device_id && user.trusted_devices && user.trusted_devices.length > 0) {
            const trustedDevice = user.trusted_devices.find(d => d.device_id === device_id);
            if (trustedDevice) {
                console.log(`Trusted device detected for ${email}. Skipping OTP.`);

                // Update last used for this device
                trustedDevice.last_used_at = new Date();
                await user.save();

                const payload = { user: { id: user.id } };
                const token = jwt.sign(payload, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi', { expiresIn: process.env.JWT_EXPIRE || '24h' });

                return res.json({
                    msg: 'Login successful (Trusted Device)',
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        companyDetails: user.companyDetails,
                        approvalStatus: user.approvalStatus,
                        createdAt: user.createdAt
                    }
                });
            }
        }

        // Generate OTP for 2FA for Candidates and Companies
        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        const otpRecord = new OTP({ email, otp: otpValue });
        await otpRecord.save();

        // Send Email
        let emailResult;
        if (email === 'test@example.com' || email === 'admin@example.com') {
            console.log(`Skipping email for dev account: ${email}`);
            emailResult = { simulated: true };
        } else {
            try {
                emailResult = await sendEmail(email, "Login OTP", `Your Login OTP is ${otpValue}`);
            } catch (emailError) {
                await OTP.deleteOne({ _id: otpRecord._id });
                return res.status(512).json({ msg: 'Failed to send login OTP email' });
            }
        }

        const response = {
            msg: 'OTP sent to email',
            otp_required: true
        };
        if (emailResult?.simulated || process.env.EMAIL_USER === 'test@example.com' || email === 'test@example.com') {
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
        const { email, otp, role, deviceName } = req.body;
        const trimmedEmail = email.trim();

        const user = await User.findOne({ email: trimmedEmail });
        if (!user) {
            return res.status(400).json({ msg: 'User not found' });
        }

        // Re-verify role during OTP step for security
        if (role && user.role !== role) {
            return res.status(403).json({ msg: 'Access denied: Role mismatch' });
        }

        const otpRecord = await OTP.findOne({ email: trimmedEmail, otp });

        if (!otpRecord) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        // Generate a new secure device identification (simple identification for generic users)
        // Note: For generic users we use a simpler identification than the cookie-based company flow
        // but it still needs to follow the schema.
        const newDeviceId = crypto.randomBytes(32).toString('hex');
        const dummyTokenHash = await bcrypt.hash(newDeviceId, 10); // Use deviceId as token for simplicity in generic flow
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        // Add to trusted devices
        user.trusted_devices.push({
            device_id: newDeviceId,
            trusted_token_hash: dummyTokenHash,
            expires_at: expiryDate,
            last_used_at: new Date()
        });
        await user.save();

        // Create JWT
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi', { expiresIn: process.env.JWT_EXPIRE || '24h' }, (err, token) => {
            if (err) throw err;
            res.json({
                token,
                deviceId: newDeviceId,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    companyDetails: user.companyDetails,
                    approvalStatus: user.approvalStatus,
                    createdAt: user.createdAt
                }
            });
        });

        await OTP.deleteMany({ email: trimmedEmail });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// --- COMPANY ADVANCED TRUSTED DEVICE FLOW ---

// POST /api/auth/company/login
exports.companyLogin = async (req, res) => {
    try {
        let { email, password, device_id } = req.body;
        if (!email) return res.status(400).json({ msg: 'Email is required' });
        const trimmedEmail = email.trim().toLowerCase();

        // 1. Basic validation
        const user = await User.findOne({ email: trimmedEmail }).select('+password');
        if (!user || user.role !== 'company') {
            return res.status(401).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ msg: 'Invalid Credentials' });
        }

        if (!user.isVerified) {
            return res.status(401).json({ msg: 'Please verify your email first' });
        }

        // Check Company Approval Status
        if (user.approvalStatus === 'REJECTED') {
            return res.status(403).json({
                msg: 'Your company account has been rejected.',
                reason: user.rejectionReason
            });
        }

        // 2. Cleanup expired devices & ensure device_id is present
        const now = new Date();
        user.trusted_devices = (user.trusted_devices || []).filter(d => d.expires_at > now);

        // 3. Check advanced trust (Cookie + Device ID)
        const ctdToken = req.cookies.ctd;
        if (device_id && ctdToken) {
            const deviceRecord = user.trusted_devices.find(d => d.device_id === device_id);
            if (deviceRecord) {
                // Compare cookie token with hash
                const isTrusted = await bcrypt.compare(ctdToken, deviceRecord.trusted_token_hash);
                if (isTrusted) {
                    console.log(`[Trusted Device] Direct login for ${trimmedEmail} on ${device_id}`);

                    // Update last used
                    deviceRecord.last_used_at = now;
                    await user.save();

                    const payload = { user: { id: user.id, role: user.role } };
                    const token = jwt.sign(payload, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi', { expiresIn: '24h' });

                    return res.json({
                        otp_required: false,
                        token,
                        user: { id: user.id, name: user.name, email: user.email, role: user.role, companyDetails: user.companyDetails, approvalStatus: user.approvalStatus }
                    });
                }
            }
        }

        // 4. Rate Limit Check (Resend / Request Frequency)
        const existingOtp = await OTP.findOne({ email: trimmedEmail });
        if (existingOtp && existingOtp.resendCount >= 5) {
            const minutesLeft = Math.ceil((existingOtp.createdAt.getTime() + 600000 - Date.now()) / 60000);
            if (minutesLeft > 0) {
                return res.status(429).json({ msg: `Too many login attempts. Please try again in ${minutesLeft} minutes.` });
            }
        }

        // 5. Generate OTP
        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.findOneAndUpdate(
            { email: trimmedEmail },
            {
                otp: otpValue,
                createdAt: now,
                attempts: 0,
                $inc: { resendCount: 1 },
                lastResendAt: now
            },
            { upsert: true }
        );

        // Create temp token containing device_id to link it after verification
        const tempToken = jwt.sign(
            { companyId: user.id, device_id: device_id || 'unknown', purpose: 'OTP_VERIFY' },
            process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi',
            { expiresIn: '15m' }
        );

        // Send Email (Don't await it to avoid slow response, but check for failures if possible)
        try {
            await sendEmail(trimmedEmail, "Login Verification Code", `Your verification code is ${otpValue}. It will expire in 10 minutes.`);
        } catch (emailError) {
            console.error('OTP Email Error:', emailError);
            // Don't return error here if we want to allow dev testing with console logs
            if (process.env.NODE_ENV === 'production') {
                return res.status(512).json({ msg: 'Failed to send verification email' });
            }
        }

        console.log(`[OTP Sent] ${trimmedEmail} | OTP: ${otpValue} | Device: ${device_id || 'new'}`);

        res.json({
            otp_required: true,
            temp_token: tempToken,
            msg: 'Verification code sent to email'
        });

    } catch (err) {
        console.error('Company Login Error:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

// POST /api/auth/company/verify-otp
exports.verifyCompanyOtp = async (req, res) => {
    try {
        const { temp_token, otp } = req.body;

        if (!temp_token || !otp) {
            return res.status(400).json({ msg: 'Token and OTP are required' });
        }

        // 1. Verify temp token
        let decoded;
        try {
            decoded = jwt.verify(temp_token, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi');
        } catch (err) {
            return res.status(401).json({ msg: 'Session expired. Please login again.' });
        }

        if (decoded.purpose !== 'OTP_VERIFY') {
            return res.status(401).json({ msg: 'Invalid verification token' });
        }

        const user = await User.findById(decoded.companyId);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        // 2. Validate OTP and Attempts
        const otpRecord = await OTP.findOne({ email: user.email.trim().toLowerCase() });
        if (!otpRecord || otpRecord.otp !== otp) {
            if (otpRecord) {
                otpRecord.attempts += 1;
                await otpRecord.save();
                if (otpRecord.attempts >= 5) {
                    await OTP.deleteOne({ _id: otpRecord._id });
                    return res.status(429).json({ msg: 'Too many incorrect attempts. Please login again.' });
                }
                return res.status(400).json({ msg: `Invalid code. ${5 - otpRecord.attempts} attempts left.` });
            }
            return res.status(400).json({ msg: 'Invalid or expired code' });
        }

        // 3. Register/Update Trusted Device
        const trustedToken = crypto.randomBytes(32).toString('hex');
        const salt = await bcrypt.genSalt(10);
        const tokenHash = await bcrypt.hash(trustedToken, salt);
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30); // 30 days

        // Handle device mapping
        const device_id = decoded.device_id !== 'unknown' ? decoded.device_id : crypto.randomUUID();

        // Check if device already exists, if so update it, otherwise add new
        const existingDeviceIndex = user.trusted_devices.findIndex(d => d.device_id === device_id);

        const deviceData = {
            device_id: device_id,
            trusted_token_hash: tokenHash,
            expires_at: expiryDate,
            last_used_at: new Date()
        };

        if (existingDeviceIndex > -1) {
            user.trusted_devices[existingDeviceIndex] = deviceData;
        } else {
            // Remove oldest if limit reached
            if (user.trusted_devices.length >= 3) {
                user.trusted_devices.sort((a, b) => a.last_used_at - b.last_used_at);
                user.trusted_devices.shift();
            }
            user.trusted_devices.push(deviceData);
        }

        await user.save();
        await OTP.deleteMany({ email: user.email.trim().toLowerCase() });

        // 4. Set Secure Cookie
        res.cookie('ctd', trustedToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });

        // 5. Final Login JWT
        const payload = { user: { id: user.id, role: user.role } };
        const token = jwt.sign(payload, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi', { expiresIn: '24h' });

        res.json({
            otp_required: false,
            token,
            deviceId: device_id, // Return the ID so frontend can persist it if it was 'unknown'
            message: 'Login successful',
            user: { id: user.id, name: user.name, email: user.email, role: user.role, companyDetails: user.companyDetails, approvalStatus: user.approvalStatus }
        });

    } catch (err) {
        console.error('Verify Company OTP Error:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

// --- END COMPANY FLOW ---

// Resend OTP
exports.resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ msg: 'Email is required' });
        const trimmedEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: trimmedEmail });
        if (!user) return res.status(404).json({ msg: 'User not found' });

        // Cooldown check (60 seconds)
        const otpRecord = await OTP.findOne({ email: trimmedEmail });
        if (otpRecord && otpRecord.lastResendAt) {
            const timePassed = (Date.now() - new Date(otpRecord.lastResendAt).getTime()) / 1000;
            if (timePassed < 60) {
                return res.status(429).json({ msg: `Please wait ${Math.ceil(60 - timePassed)} seconds before resending.` });
            }
        }

        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.findOneAndUpdate(
            { email: trimmedEmail },
            {
                otp: otpValue,
                createdAt: new Date(),
                attempts: 0,
                $inc: { resendCount: 1 },
                lastResendAt: new Date()
            },
            { upsert: true, new: true }
        );

        try {
            await sendEmail(trimmedEmail, "Your new verification code", `Your new verification code is ${otpValue}. It will expire in 10 minutes.`);
            console.log(`[OTP Resent] ${trimmedEmail} | OTP: ${otpValue}`);
            res.json({ msg: 'New verification code sent to email' });
        } catch (emailError) {
            return res.status(512).json({ msg: 'Failed to send OTP email' });
        }
    } catch (err) {
        console.error('Resend OTP Error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};
// Get Current User
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
