import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Clock, Search, Briefcase, Calendar,
    ChevronRight, Filter, User, AlertCircle, CheckCircle, XCircle, MoreVertical, Eye
} from 'lucide-react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const ActiveInterviews = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roundFilter, setRoundFilter] = useState('All Rounds');
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchActiveInterviews();
    }, []);

    const fetchActiveInterviews = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/applications/company-stats');
            // Filter candidates who are in some interview stage and not yet finalized
            const apps = (res.data.applications || []).filter(app =>
                app.interviewStage !== 'None' &&
                app.status !== 'Selected' &&
                app.status !== 'Rejected' &&
                app.status !== 'Selected – Offer Released'
            );
            setApplications(apps);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching active interviews:", err);
            toast.error("Failed to load interview candidates");
            setLoading(false);
        }
    };

    const handleAction = async (appId, action, extraData = {}) => {
        setActionLoading(appId);
        try {
            let res;
            if (action === 'complete') {
                const app = applications.find(a => a._id === appId);
                if (app.interviewStage.startsWith('Round 2')) {
                    res = await axios.post('/interviews/complete-r2', { applicationId: appId });
                } else if (app.interviewStage.startsWith('Round 3')) {
                    res = await axios.post('/interviews/complete-r3', { applicationId: appId });
                } else {
                    // Fallback generic update if no specific endpoint
                    res = await axios.put(`/applications/status/${appId}`, {
                        status: 'Interviewing',
                        interviewStage: 'Completed' // Or next stage
                    });
                }
            } else if (action === 'select') {
                const app = applications.find(a => a._id === appId);
                if (app.interviewStage.startsWith('Round 3')) {
                    res = await axios.post('/interviews/select-r3', { applicationId: appId });
                } else {
                    res = await axios.put(`/applications/status/${appId}`, { status: 'Selected' });
                }
            } else if (action === 'reject') {
                const reason = prompt('Please enter the reason for rejection:');
                if (!reason) {
                    setActionLoading(null);
                    return;
                }
                res = await axios.put(`/applications/status/${appId}`, {
                    status: 'Rejected',
                    rejectionReason: reason
                });
            }

            toast.success(res?.data?.msg || "Action performed successfully");
            fetchActiveInterviews();
        } catch (err) {
            console.error("Action error:", err);
            toast.error(err.response?.data?.msg || "Failed to perform action");
        } finally {
            setActionLoading(null);
        }
    };

    const filteredApps = applications.filter(app => {
        const matchesSearch = (app.applicantDetails?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (app.jobId?.title?.toLowerCase() || '').includes(searchTerm.toLowerCase());

        if (roundFilter === 'All Rounds') return matchesSearch;

        const stage = app.interviewStage || '';
        if (roundFilter === 'Round 1') return stage.includes('Round 1') && matchesSearch;
        if (roundFilter === 'Round 2') return stage.includes('Round 2') && matchesSearch;
        if (roundFilter === 'Technical Round') return (stage.includes('Technical') || stage.includes('Test')) && matchesSearch;
        if (roundFilter === 'HR Round') return (stage.includes('HR') || stage.includes('Round 3')) && matchesSearch;

        return matchesSearch;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 pt-24 animate-fadeIn">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate('/company-dashboard')}
                            className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 font-bold transition-all group"
                        >
                            <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
                            <span>Back to Dashboard</span>
                        </button>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center">
                            <Clock className="h-8 w-8 text-blue-600 mr-4" />
                            Interview <span className="text-blue-600 ml-2">Candidates</span>
                        </h1>
                        <p className="text-gray-500 font-medium">Manage and track candidates currently in various interview rounds.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        {/* Search Bar */}
                        <div className="relative group w-full sm:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by candidate name..."
                                className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Round Filter */}
                        <div className="relative w-full sm:w-64">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400">
                                <Filter className="h-5 w-5" />
                            </div>
                            <select
                                className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-sm appearance-none cursor-pointer"
                                value={roundFilter}
                                onChange={(e) => setRoundFilter(e.target.value)}
                            >
                                <option>All Rounds</option>
                                <option>Round 1</option>
                                <option>Round 2</option>
                                <option>Technical Round</option>
                                <option>HR Round</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Main Table Container */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
                        <div className="flex items-center space-x-4">
                            <div className="px-4 py-2 bg-blue-50 rounded-xl">
                                <span className="text-xs font-black text-blue-600 uppercase tracking-widest">
                                    {roundFilter}: {filteredApps.length} Candidates
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Candidate Name</th>
                                    <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Job Role</th>
                                    <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Interview Round</th>
                                    <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Interview Date</th>
                                    <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                                    <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredApps.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="p-20 text-center">
                                            <div className="space-y-4">
                                                <div className="bg-blue-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto">
                                                    <User className="h-10 w-10 text-blue-500 opacity-50" />
                                                </div>
                                                <h3 className="text-xl font-bold text-gray-900">No candidates found</h3>
                                                <p className="text-gray-500 max-w-sm mx-auto font-medium">Try adjusting your filters or search terms.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredApps.map((app) => (
                                        <tr key={app._id} className="hover:bg-gray-50/50 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center space-x-4">
                                                    <div className="h-12 w-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                        {app.applicantDetails?.photo ? (
                                                            <img
                                                                src={`http://localhost:5000${app.applicantDetails.photo}`}
                                                                alt={app.applicantDetails.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <User className="h-6 w-6 text-gray-400" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">
                                                            {app.applicantDetails?.name}
                                                        </div>
                                                        <div className="text-xs text-gray-400 font-medium">
                                                            {app.applicantDetails?.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-sm text-gray-700">{app.jobId?.title}</span>
                                                    <span className="text-xs text-gray-400 flex items-center mt-1">
                                                        <Briefcase className="h-3 w-3 mr-1" />
                                                        {app.jobId?.location}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className={`inline-flex items-center px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${app.interviewStage.includes('Round 1') ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                        app.interviewStage.includes('Round 2') ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                                                            app.interviewStage.includes('Round 3') ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                                                'bg-orange-50 text-orange-600 border-orange-100'
                                                    }`}>
                                                    {app.interviewStage}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-gray-700">
                                                        {app.round2Date || app.round3Date || 'Not set'}
                                                    </span>
                                                    <span className="text-xs text-gray-400 flex items-center mt-1">
                                                        <Calendar className="h-3 w-3 mr-1" />
                                                        {app.round2Time || app.round3Time || 'Pending'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center space-x-2">
                                                    <div className={`h-2 w-2 rounded-full ${app.status === 'Interviewing' ? 'bg-orange-500 animate-pulse' :
                                                            app.status === 'Shortlisted' ? 'bg-blue-500' :
                                                                'bg-gray-400'
                                                        }`} />
                                                    <span className="text-sm font-bold text-gray-700">{app.status}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center justify-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => navigate(`/applications/${app._id}`)}
                                                        className="p-2 hover:bg-blue-50 text-gray-400 hover:text-blue-600 rounded-lg transition-colors tooltip"
                                                        title="View Profile"
                                                    >
                                                        <Eye className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        disabled={actionLoading === app._id || app.interviewStage === 'Round 1 Assigned'}
                                                        onClick={() => handleAction(app._id, 'complete')}
                                                        className="p-2 hover:bg-green-50 text-gray-400 hover:text-green-600 rounded-lg transition-colors disabled:opacity-30 tooltip"
                                                        title="Mark as Completed"
                                                    >
                                                        <CheckCircle className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        disabled={actionLoading === app._id}
                                                        onClick={() => handleAction(app._id, 'select')}
                                                        className="p-2 hover:bg-blue-50 text-gray-400 hover:text-blue-600 rounded-lg transition-colors disabled:opacity-30 tooltip"
                                                        title="Select Candidate"
                                                    >
                                                        <CheckCircle className="h-5 w-5 fill-current opacity-20 group-hover:opacity-100" />
                                                    </button>
                                                    <button
                                                        disabled={actionLoading === app._id}
                                                        onClick={() => handleAction(app._id, 'reject')}
                                                        className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-colors disabled:opacity-30 tooltip"
                                                        title="Reject Candidate"
                                                    >
                                                        <XCircle className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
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
                .tooltip {
                    position: relative;
                }
            `}</style>
        </div>
    );
};

export default ActiveInterviews;
