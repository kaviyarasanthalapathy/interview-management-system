const express = require('express');
const router = express.Router();
const { register, verifyEmail, login, verifyLoginOtp, resendOtp, getMe } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/verify-login', verifyLoginOtp);
router.post('/resend-otp', resendOtp);

// Company Specific (Trusted Device)
const { companyLogin, verifyCompanyOtp } = require('../controllers/authController');
router.post('/company/login', companyLogin);
router.post('/company/verify-otp', verifyCompanyOtp);

router.get('/me', auth, getMe);

module.exports = router;
