import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Calendar, FileText } from 'lucide-react';
import axios from '../utils/axiosInstance';

const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [resumeCount, setResumeCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            const token = localStorage.getItem('token');
            const userData = localStorage.getItem('user');

            if (userData) {
                const parsedUser = JSON.parse(userData);
                setUser(parsedUser);
            }

            if (token) {
                const headers = { Authorization: `Bearer ${token}` };
                const response = await axios.get('/resumes/user', { headers });
                setResumeCount(response.data.length);
            }
            setLoading(false);
        } catch (err) {
            console.error('Error fetching profile data:', err);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-blue-50/30">
            <div className="max-w-3xl mx-auto">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/')}
                    className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors font-semibold group"
                >
                    <div className="p-2 rounded-xl bg-white border border-gray-200 group-hover:border-blue-300 group-hover:bg-blue-50 transition-all shadow-sm">
                        <ArrowLeft className="h-5 w-5" />
                    </div>
                    <span className="text-sm">Back to Dashboard</span>
                </button>

                {/* Profile Card */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-12 text-center">
                        <div className="inline-block h-32 w-32 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-6xl font-black text-white mb-6 shadow-2xl">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <h1 className="text-4xl font-black text-white mb-2">
                            {user?.name || 'User'}
                        </h1>
                        <p className="text-blue-100 text-lg font-medium">
                            Welcome to your profile
                        </p>
                    </div>

                    {/* Content */}
                    <div className="p-12 space-y-8">
                        {/* Profile Details */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-black text-gray-900 mb-6">Profile Information</h2>

                            <div className="flex items-center space-x-4 p-6 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="p-3 bg-blue-100 rounded-xl">
                                    <User className="h-6 w-6 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Full Name</p>
                                    <p className="text-lg font-bold text-gray-900">{user?.name || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-4 p-6 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="p-3 bg-green-100 rounded-xl">
                                    <Mail className="h-6 w-6 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Email Address</p>
                                    <p className="text-lg font-bold text-gray-900">{user?.email || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-4 p-6 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="p-3 bg-purple-100 rounded-xl">
                                    <Calendar className="h-6 w-6 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Member Since</p>
                                    <p className="text-lg font-bold text-gray-900">
                                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        }) : 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-4 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200">
                                <div className="p-3 bg-blue-600 rounded-xl shadow-lg">
                                    <FileText className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">Resumes Uploaded</p>
                                    <p className="text-4xl font-black text-blue-600">{resumeCount}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
