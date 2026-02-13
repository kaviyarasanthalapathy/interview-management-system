const express = require('express');
const router = express.Router();
const { register, verifyEmail, login, verifyLoginOtp, resendOtp } = require('../controllers/authController');

router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/verify-login', verifyLoginOtp);
router.post('/resend-otp', resendOtp);

module.exports = router;
