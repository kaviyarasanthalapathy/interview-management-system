import React, { useState } from 'react';
import axios from '../utils/axiosInstance';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, User, Mail, Lock, CheckCircle, RefreshCw, Timer } from 'lucide-react';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user'); // 'user', 'company', 'admin'
    const [companyDetails, setCompanyDetails] = useState({
        companyName: '',
        website: '',
        industry: '',
        location: '',
        contactNumber: '',
        description: ''
    });
    const [otp, setOtp] = useState(''); // For email verification
    const [step, setStep] = useState(1); // 1: Register, 2: Verify Email
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(300); // 5 minutes in seconds
    const [canResend, setCanResend] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const navigate = useNavigate();

    // Timer logic
    React.useEffect(() => {
        let interval = null;
        if (step === 2 && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const calculatePasswordStrength = (pass) => {
        if (!pass) return 0;
        let score = 0;
        if (pass.length >= 8) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[a-z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[^A-Za-z0-9]/.test(pass)) score++;

        if (score <= 2) return 1; // Weak
        if (score <= 4) return 2; // Medium
        return 3; // Strong
    };

    const getStrengthConfig = (strength) => {
        switch (strength) {
            case 1: return { label: 'Weak', color: 'bg-red-500', width: 'w-1/3' };
            case 2: return { label: 'Medium', color: 'bg-yellow-500', width: 'w-2/3' };
            case 3: return { label: 'Strong', color: 'bg-green-500', width: 'w-full' };
            default: return { label: '', color: 'bg-gray-200', width: 'w-0' };
        }
    };

    const passwordStrength = calculatePasswordStrength(password);
    const strengthConfig = getStrengthConfig(passwordStrength);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                name,
                email,
                password,
                role,
                companyDetails: role === 'company' ? companyDetails : undefined
            };

            // If admin, we can check passkey on frontend or backend. 
            // For now, let's just pass role='admin'.

            const res = await axios.post('/auth/register', payload);
            console.log(res.data);
            setStep(2);
            setTimer(300);
            setCanResend(false);
            setError('');
        } catch (err) {
            setError(err.response?.data?.msg || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post('/auth/verify-email', { email, otp });
            console.log(res.data);
            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));

                // Role-based redirection
                const user = res.data.user;
                if (user.role === 'admin') {
                    navigate('/admin');
                } else if (user.role === 'company') {
                    navigate('/company-dashboard');
                } else {
                    navigate('/dashboard');
                }
            } else {
                navigate('/login');
            }
        } catch (err) {
            setError(err.response?.data?.msg || 'Invalid verification code.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setResendLoading(true);
        setError('');
        try {
            await axios.post('/auth/resend-otp', { email });
            setTimer(300);
            setCanResend(false);
            setError('');
            // Optional: Success message
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to resend OTP.');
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
                    <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
                    <p className="text-gray-500 mt-2">Join us to boost your career</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm flex items-center">
                        <span className="mr-2">⚠️</span> {error}
                    </div>
                )}

                {step === 1 ? (
                    <form onSubmit={handleRegister} className="space-y-5">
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
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700">
                                {role === 'company' ? 'Contact Person Name' : 'Full Name'}
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="pl-10 block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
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

                        {/* Company Specific Fields */}
                        {role === 'company' && (
                            <div className="space-y-4 animate-fadeIn border-l-2 border-blue-500 pl-4 py-1">
                                <div className="space-y-1">
                                    <label className="block text-sm font-medium text-gray-700">Company Name</label>
                                    <input
                                        type="text"
                                        value={companyDetails.companyName}
                                        onChange={(e) => setCompanyDetails({ ...companyDetails, companyName: e.target.value })}
                                        className="block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                        placeholder="TechFlow Solutions"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-sm font-medium text-gray-700">Industry</label>
                                        <input
                                            type="text"
                                            value={companyDetails.industry}
                                            onChange={(e) => setCompanyDetails({ ...companyDetails, industry: e.target.value })}
                                            className="block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                            placeholder="Cloud, AI, etc."
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-sm font-medium text-gray-700">Website</label>
                                        <input
                                            type="url"
                                            value={companyDetails.website}
                                            onChange={(e) => setCompanyDetails({ ...companyDetails, website: e.target.value })}
                                            className="block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="block text-sm font-medium text-gray-700">Location</label>
                                        <input
                                            type="text"
                                            value={companyDetails.location}
                                            onChange={(e) => setCompanyDetails({ ...companyDetails, location: e.target.value })}
                                            className="block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                            placeholder="e.g. London, UK"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                                        <input
                                            type="text"
                                            value={companyDetails.contactNumber}
                                            onChange={(e) => setCompanyDetails({ ...companyDetails, contactNumber: e.target.value })}
                                            className="block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all"
                                            placeholder="+1 234..."
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-sm font-medium text-gray-700">Company Description</label>
                                    <textarea
                                        value={companyDetails.description}
                                        onChange={(e) => setCompanyDetails({ ...companyDetails, description: e.target.value })}
                                        className="block w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5 transition-all resize-none"
                                        placeholder="Tell us about your company..."
                                        rows="3"
                                    ></textarea>
                                </div>
                            </div>
                        )}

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
                            {password && (
                                <div className="mt-2 space-y-1.5 animate-fadeIn">
                                    <div className="flex justify-between items-center px-0.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Security Strength</span>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${strengthConfig.color.replace('bg-', 'text-')}`}>
                                            {strengthConfig.label}
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${strengthConfig.color} ${strengthConfig.width} transition-all duration-500 ease-out shadow-sm`}></div>
                                    </div>
                                    <div className="grid grid-cols-4 gap-1 pt-1 opacity-40">
                                        <div className={`h-1 rounded-full ${password.length >= 8 ? 'bg-blue-400' : 'bg-gray-200'}`}></div>
                                        <div className={`h-1 rounded-full ${/[A-Z]/.test(password) ? 'bg-blue-400' : 'bg-gray-200'}`}></div>
                                        <div className={`h-1 rounded-full ${/[0-9]/.test(password) ? 'bg-blue-400' : 'bg-gray-200'}`}></div>
                                        <div className={`h-1 rounded-full ${/[^A-Za-z0-9]/.test(password) ? 'bg-blue-400' : 'bg-gray-200'}`}></div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Register'}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-5">
                        <form onSubmit={handleVerifyEmail} className="space-y-5">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">Enter Verification Code</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <CheckCircle className="h-5 w-5 text-gray-400" />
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
                                    <p className="text-xs text-gray-500">We sent a code to your email.</p>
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
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify Email'}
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
                            {!canResend && timer > 0 && (
                                <p className="text-[10px] text-gray-400 mt-1">
                                    Resend available after 60 seconds or if code expires.
                                </p>
                            )}
                        </div>
                    </div>
                )}
                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500 transition-colors">
                            Log in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
