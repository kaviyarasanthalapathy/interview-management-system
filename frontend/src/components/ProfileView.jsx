import React, { useState, useEffect } from 'react';
import axios from '../utils/axiosInstance';
import { X, FileText, Calendar, TrendingUp, Star, CheckCircle, Briefcase, ArrowRight, MapPin, Clock, Eye } from 'lucide-react';

const ProfileView = ({ isOpen, onClose }) => {
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (isOpen) {
            fetchUserData();
        }
    }, [isOpen]);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            const userData = localStorage.getItem('user');

            if (userData) {
                setUser(JSON.parse(userData));
            }

            if (token) {
                const headers = { Authorization: `Bearer ${token}` };
                const response = await axios.get('/resumes/user', { headers });
                setResumes(response.data);
            }
            setLoading(false);
        } catch (err) {
            console.error('Error fetching user data:', err);
            setLoading(false);
        }
    };



    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden animate-slideUp">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white relative">
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-xl transition-colors"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <div className="flex items-center space-x-6">
                            <div className="h-20 w-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-black">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            <div>
                                <h2 className="text-3xl font-black mb-2">Your Profile</h2>
                                <p className="text-blue-100 font-medium">{user?.email}</p>
                                <p className="text-blue-200 text-sm mt-1">
                                    Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
                        {loading ? (
                            <div className="flex items-center justify-center py-20">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                            </div>
                        ) : (
                            // Resume List View
                            <div className="space-y-8">
                                {/* Stats */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                                        <p className="text-xs font-black text-blue-900 uppercase tracking-widest opacity-60 mb-2">Total Resumes</p>
                                        <p className="text-4xl font-black text-blue-600">{resumes.length}</p>
                                    </div>
                                    <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                                        <p className="text-xs font-black text-green-900 uppercase tracking-widest opacity-60 mb-2">Analyzed</p>
                                        <p className="text-4xl font-black text-green-600">
                                            {resumes.filter(r => r.status === 'Analyzed').length}
                                        </p>
                                    </div>
                                    <div className="bg-violet-50 p-6 rounded-2xl border border-violet-100">
                                        <p className="text-xs font-black text-violet-900 uppercase tracking-widest opacity-60 mb-2">Total Matches</p>
                                        <p className="text-4xl font-black text-violet-600">
                                            {resumes.reduce((acc, r) => acc + (r.matchingHistory?.length || 0), 0)}
                                        </p>
                                    </div>
                                </div>

                                {/* Upload History */}
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center">
                                        <Clock className="h-6 w-6 mr-3 text-blue-600" />
                                        Upload History
                                    </h3>

                                    {resumes.length === 0 ? (
                                        <div className="text-center py-20 bg-gray-50 rounded-2xl">
                                            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                            <p className="text-gray-500 font-bold">No resumes uploaded yet</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {resumes.map((resume) => (
                                                <div
                                                    key={resume._id}
                                                    className="bg-white border border-gray-200 rounded-2xl p-6"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center space-x-4 flex-1 min-w-0">
                                                            <div className="p-3 bg-blue-50 rounded-xl">
                                                                <FileText className="h-6 w-6 text-blue-600" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-bold text-gray-900 truncate">
                                                                    {resume.fileName}
                                                                </h4>
                                                                <div className="flex items-center space-x-4 mt-1">
                                                                    <p className="text-xs text-gray-500 font-medium flex items-center">
                                                                        <Calendar className="h-3 w-3 mr-1" />
                                                                        {new Date(resume.date).toLocaleDateString()}
                                                                    </p>
                                                                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${resume.status === 'Analyzed'
                                                                        ? 'bg-green-100 text-green-700'
                                                                        : 'bg-gray-100 text-gray-600'
                                                                        }`}>
                                                                        {resume.status}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-6">
                                                            {resume.analysisResults?.overallScore && (
                                                                <div className="text-right">
                                                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Score</p>
                                                                    <p className="text-2xl font-black text-blue-600">
                                                                        {resume.analysisResults.overallScore}%
                                                                    </p>
                                                                </div>
                                                            )}
                                                            {resume.matchingHistory && resume.matchingHistory.length > 0 && (
                                                                <div className="text-right">
                                                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Analyses</p>
                                                                    <p className="text-2xl font-black text-violet-600">
                                                                        {resume.matchingHistory.length}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileView;
