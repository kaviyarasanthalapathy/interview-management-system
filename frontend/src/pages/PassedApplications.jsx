import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, CheckCircle, Search, Calendar, Briefcase,
    ChevronRight, Filter, User
} from 'lucide-react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const PassedApplications = () => {
    const navigate = useNavigate();
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchPassedInterviews();
    }, []);

    const fetchPassedInterviews = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/interviews/passed');
            setInterviews(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching passed interviews:", err);
            toast.error("Failed to load passed candidates");
            setLoading(false);
        }
    };

    const filteredInterviews = interviews.filter(item =>
        (item.applicationId?.applicantDetails?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (item.applicationId?.jobId?.title?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 pt-24 animate-fadeIn">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate('/company-dashboard')}
                            className="flex items-center space-x-2 text-gray-500 hover:text-emerald-600 font-bold transition-colors group"
                        >
                            <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
                            <span>Dashboard</span>
                        </button>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center">
                            <CheckCircle className="h-8 w-8 text-emerald-600 mr-4" />
                            Passed <span className="text-emerald-600 ml-2">Candidates</span>
                        </h1>
                        <p className="text-gray-500 font-medium">Review candidates who successfully cleared Round 1 (AI Interview).</p>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by name or job..."
                                className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl w-full md:w-80 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Candidates List */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                        <div className="flex items-center space-x-8">
                            <div className="flex items-center text-xs font-black text-gray-400 uppercase tracking-widest">
                                <Filter className="h-3 w-3 mr-2" />
                                Showing {filteredInterviews.length} Successful Candidates
                            </div>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-50">
                        {filteredInterviews.length === 0 ? (
                            <div className="p-20 text-center space-y-4">
                                <div className="bg-emerald-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto">
                                    <CheckCircle className="h-10 w-10 text-emerald-500 opacity-50" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">No passed candidates found</h3>
                                <p className="text-gray-500 max-w-sm mx-auto font-medium">Candidates who pass Round 1 will automatically appear here.</p>
                            </div>
                        ) : filteredInterviews.map((item) => (
                            <div key={item._id} className="p-8 hover:bg-gray-50/50 transition-all group">
                                <div className="flex flex-col md:flex-row justify-between gap-8">
                                    <div className="flex items-start space-x-6">
                                        <div className="h-16 w-16 rounded-2xl overflow-hidden bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                            {item.applicationId?.applicantDetails?.photo ? (
                                                <img
                                                    src={`http://localhost:5000${item.applicationId.applicantDetails.photo}`}
                                                    alt={item.applicationId.applicantDetails.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <User className="h-8 w-8 text-emerald-600" />
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900 group-hover:text-emerald-700 transition-colors">
                                                    {item.applicationId?.applicantDetails?.name}
                                                </h3>
                                                <div className="flex items-center space-x-4 mt-1">
                                                    <span className="flex items-center text-sm font-bold text-gray-500">
                                                        <Briefcase className="h-4 w-4 mr-1.5 text-blue-500" />
                                                        {item.applicationId?.jobId?.title}
                                                    </span>
                                                    <span className="flex items-center text-sm font-bold text-gray-400">
                                                        <Calendar className="h-4 w-4 mr-1.5" />
                                                        Completed {new Date(item.completedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-200">
                                                    Round 1 Result: Passed
                                                </div>
                                                <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100">
                                                    Score: {item.score}%
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-row md:flex-col items-center justify-center gap-4">
                                        <button
                                            onClick={() => navigate(`/applications/${item.applicationId._id}`)}
                                            className="px-6 py-3 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center whitespace-nowrap"
                                        >
                                            VIEW PROFILE
                                            <ChevronRight className="h-4 w-4 ml-2" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default PassedApplications;
