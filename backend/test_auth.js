const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000/api/auth';
let userEmail = `test${Math.floor(Math.random() * 1000)}@example.com`;
let userPassword = 'password123';
let otpCode = '';
let token = '';

async function testAuth() {
    console.log(`\nTesting with Email: ${userEmail}`);

    // 1. Register
    console.log('\n1. Registering User...');
    try {
        const regRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Test User', email: userEmail, password: userPassword })
        });
        const regData = await regRes.json();
        console.log('Response:', regData);
        if (regData.otp) {
            otpCode = regData.otp;
            console.log(`Received OTP: ${otpCode}`);
        }
    } catch (e) { console.error('Registration Failed', e); }

    // 2. Verify Email
    console.log('\n2. Verifying Email...');
    try {
        const verifyRes = await fetch(`${BASE_URL}/verify-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: userEmail, otp: otpCode })
        });
        const verifyData = await verifyRes.json();
        console.log('Response:', verifyData);
        if (verifyData.token) {
            token = verifyData.token;
            console.log('Auto-login successful: Received JWT Token after verification');
        }
    } catch (e) { console.error('Verification Failed', e); }

    // 3. Login
    console.log('\n3. Logging In...');
    try {
        const loginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: userEmail, password: userPassword })
        });
        const loginData = await loginRes.json();
        console.log('Response:', loginData);
        if (loginData.otp) {
            otpCode = loginData.otp;
            console.log(`Received Login OTP: ${otpCode}`);
        }
    } catch (e) { console.error('Login Failed', e); }

    // 4. Verify Login OTP
    console.log('\n4. Verifying Login OTP...');
    try {
        const verifyLoginRes = await fetch(`${BASE_URL}/verify-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: userEmail, otp: otpCode })
        });
        const verifyLoginData = await verifyLoginRes.json();
        console.log('Response:', verifyLoginData);
        if (verifyLoginData.token) {
            token = verifyLoginData.token;
            console.log('Received JWT Token');
        }
    } catch (e) { console.error('Login Verification Failed', e); }
}

testAuth();
