import React, { useState } from 'react';
import axios from '../utils/axiosInstance';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, LogIn, Mail, Lock, Key, RefreshCw, Timer } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user'); // 'user', 'company', 'admin'
    const [adminPasskey, setAdminPasskey] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1); // 1: Credentials, 2: OTP
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(300);
    const [canResend, setCanResend] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [tempToken, setTempToken] = useState('');
    const navigate = useNavigate();

    // Unified Device ID Logic
    React.useEffect(() => {
        let dId = localStorage.getItem('company_device_id');
        if (!dId) {
            dId = crypto.randomUUID();
            localStorage.setItem('company_device_id', dId);
        }
    }, []);

    // Timer logic
    React.useEffect(() => {
        let interval = null;
        if (step === 2 && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
            if (interval) clearInterval(interval);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [step, timer]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const device_id = localStorage.getItem('company_device_id');
            const url = role === 'company' ? '/auth/company/login' : '/auth/login';

            const res = await axios.post(url, {
                email: email.trim(),
                password,
                role,
                adminPasskey: role === 'admin' ? adminPasskey : undefined,
                device_id
            });
            console.log('Login Response:', res.data);

            if (res.data.otp_required === false) {
                // Direct Login (Trusted Device or Admin)
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));

                const user = res.data.user;
                if (user.role === 'admin') navigate('/admin');
                else if (user.role === 'company') navigate('/company-dashboard');
                else navigate('/dashboard');
                return;
            }

            if (res.data.otp_required) {
                setTempToken(res.data.temp_token);
                setStep(2);
                setTimer(300);
                setCanResend(false);
            }
        } catch (err) {
            console.error('Login Error:', err.response?.data);
            setError(err.response?.data?.msg || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            let res;
            if (role === 'company') {
                res = await axios.post('/auth/company/verify-otp', {
                    temp_token: tempToken,
                    otp
                });
            } else {
                res = await axios.post('/auth/verify-login', {
                    email: email.trim(),
                    otp,
                    role,
                    deviceName: navigator.userAgent.split(') ')[0].split(' (')[1] || 'Web Browser'
                });
            }

            console.log('Verify Response:', res.data);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            // Persist the device ID if returned by backend (important for advanced trust)
            if (res.data.deviceId) {
                localStorage.setItem('company_device_id', res.data.deviceId);
            }

            const user = res.data.user;
            if (user.role === 'admin') navigate('/admin');
            else if (user.role === 'company') navigate('/company-dashboard');
            else navigate('/dashboard');
        } catch (err) {
            console.error('Verify Error:', err.response?.data);
            setError(err.response?.data?.msg || 'Invalid verification code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setResendLoading(true);
        setError('');
        try {
            await axios.post('/auth/resend-otp', { email: email.trim() });
            setTimer(300);
            setCanResend(false);
            setError('');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to resend code.');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen relative overflow-hidden">
            <div className="absolute inset-0 hero-gradient opacity-10"></div>
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

            <div className="bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl w-full max-w-md border border-white/50 relative z-10 transition-all duration-300 hover:shadow-2xl">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
                    <p className="text-gray-500 mt-2">Sign in to continue your progress</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm flex items-center">
                        <span className="mr-2">⚠️</span> {error}
                    </div>
                )}

                {step === 1 ? (
                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* Role Selection */}
                        <div className="flex p-1 bg-gray-100 rounded-xl mb-6">
                            <button
                                type="button"
                                onClick={() => setRole('user')}
                                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'user' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Candidate
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('company')}
                                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'company' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Company
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('admin')}
                                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'admin' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Admin
                            </button>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700">Email Address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="pl-10 block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-10 block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {/* Admin Passkey Field */}
                        {role === 'admin' && (
                            <div className="space-y-1 animate-fadeIn border-l-2 border-red-500 pl-4 py-1">
                                <label className="block text-sm font-medium text-gray-700">Admin Passkey</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Key className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="password"
                                        value={adminPasskey}
                                        onChange={(e) => setAdminPasskey(e.target.value)}
                                        className="pl-10 block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-red-500 focus:ring-red-500 sm:text-sm py-2.5 transition-all"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                                <p className="text-[10px] text-gray-400 mt-1">Extra security layer for Admin accounts.</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Login'}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-5">
                        <form onSubmit={handleVerifyOtp} className="space-y-5">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">Enter OTP</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Key className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="pl-10 block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all tracking-widest"
                                        placeholder="123456"
                                        required
                                    />
                                </div>
                                <div className="flex justify-between items-center mt-2 px-1">
                                    <p className="text-xs text-gray-500">We sent a verification code to your email.</p>
                                    <div className="flex items-center text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                        <Timer className="h-3 w-3 mr-1" />
                                        {formatTime(timer)}
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading || timer === 0}
                                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify & Login'}
                            </button>
                        </form>

                        <div className="text-center pt-2">
                            <button
                                onClick={handleResendOtp}
                                disabled={resendLoading || !canResend}
                                className="flex items-center justify-center mx-auto text-sm font-medium text-gray-600 hover:text-blue-600 disabled:text-gray-400 transition-colors"
                            >
                                {resendLoading ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                                ) : (
                                    <RefreshCw className="h-4 w-4 mr-1.5" />
                                )}
                                Resend Code {!canResend && timer > 0 && `(wait 60s)`}
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500 transition-colors">
                            Sign up here
                        </Link>
                    </p>
                </div>
            </div>
        </div >
    );
};

export default Login;
