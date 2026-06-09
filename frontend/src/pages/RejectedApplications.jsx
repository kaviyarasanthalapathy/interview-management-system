import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, XCircle, Search, Calendar, Briefcase,
    ChevronRight, Filter, Download
} from 'lucide-react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const RejectedApplications = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchRejectedApplications();
    }, []);

    const fetchRejectedApplications = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/applications/company-stats');
            const rejected = (res.data.applications || []).filter(app => app.status === 'Rejected');
            setApplications(rejected);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching rejected applications:", err);
            toast.error("Failed to load rejected applications");
            setLoading(false);
        }
    };

    const filteredApps = applications.filter(app =>
        (app.applicantDetails?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (app.jobId?.title?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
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
                            className="flex items-center space-x-2 text-gray-500 hover:text-red-600 font-bold transition-colors group"
                        >
                            <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
                            <span>Dashboard</span>
                        </button>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center">
                            <XCircle className="h-8 w-8 text-red-600 mr-4" />
                            Rejected <span className="text-red-600 ml-2">Applications</span>
                        </h1>
                        <p className="text-gray-500 font-medium">Review and manage candidates who didn't meet the current requirements.</p>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-red-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by name or job..."
                                className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl w-full md:w-80 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 font-bold text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Applications List */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                        <div className="flex items-center space-x-8">
                            <div className="flex items-center text-xs font-black text-gray-400 uppercase tracking-widest">
                                <Filter className="h-3 w-3 mr-2" />
                                Showing {filteredApps.length} Rejections
                            </div>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-50">
                        {filteredApps.length === 0 ? (
                            <div className="p-20 text-center space-y-4">
                                <div className="bg-red-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto">
                                    <XCircle className="h-10 w-10 text-red-500 opacity-50" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">No rejected applications found</h3>
                                <p className="text-gray-500 max-w-sm mx-auto font-medium">Applications you reject from the dashboard will appear here with their specific reasons.</p>
                            </div>
                        ) : filteredApps.map((app) => (
                            <div key={app._id} className="p-8 hover:bg-gray-50/50 transition-all group">
                                <div className="flex flex-col md:flex-row justify-between gap-8">
                                    <div className="flex items-start space-x-6">
                                        <div className="h-16 w-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 font-black text-xl shrink-0 group-hover:scale-110 transition-transform">
                                            {app.applicantDetails?.name.charAt(0)}
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900 group-hover:text-red-700 transition-colors">
                                                    {app.applicantDetails?.name}
                                                </h3>
                                                <div className="flex items-center space-x-4 mt-1">
                                                    <span className="flex items-center text-sm font-bold text-gray-500">
                                                        <Briefcase className="h-4 w-4 mr-1.5 text-blue-500" />
                                                        {app.jobId?.title}
                                                    </span>
                                                    <span className="flex items-center text-sm font-bold text-gray-400">
                                                        <Calendar className="h-4 w-4 mr-1.5" />
                                                        Rejected {app.rejectedAt ? new Date(app.rejectedAt).toLocaleDateString() : 'Recently'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* AI/Rejection Reason Badge */}
                                            <div className="bg-red-50/50 border border-red-100 p-4 rounded-2xl max-w-2xl">
                                                <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1 flex items-center">
                                                    <XCircle className="h-3 w-3 mr-1.5" />
                                                    Rejection Reason
                                                </p>
                                                <p className="text-sm font-bold text-red-700 leading-relaxed italic">
                                                    "{app.rejectionReason || 'No specific reason provided.'}"
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-row md:flex-col items-center justify-center gap-4">
                                        <button
                                            onClick={() => navigate(`/applications/${app._id}`)}
                                            className="px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-black hover:bg-gray-900 hover:text-white transition-all shadow-sm flex items-center whitespace-nowrap"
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
        </div>
    );
};

export default RejectedApplications;
