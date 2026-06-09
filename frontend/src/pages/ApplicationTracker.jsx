import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Clock, CheckCircle, XCircle, ChevronRight, Briefcase,
    MapPin, DollarSign, Calendar, ArrowLeft, RefreshCw,
    Search, LayoutList
} from 'lucide-react';
import axios from '../utils/axiosInstance';

const ApplicationTracker = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/applications/my-applications');
            setApplications(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching applications:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const getStatusStep = (app) => {
        if (!app || !app.status) return 0;

        const s = app.status.toLowerCase().trim();
        const st = (app.interviewStage || '').toLowerCase().trim();
        const flow = app.interviewFlow || [];

        if (s === 'rejected') return -1;
        if (s === 'selected' || s.includes('hired') || s.includes('offer released')) return 4;

        const hasStartedInterviews = flow.some(r => r.status === 'Completed' || r.status === 'In Progress') || (app.currentRoundIndex > 0);

        if (s === 'interviewing' || s === 'interview' || st.includes('round') || st.includes('interview') || hasStartedInterviews) {
            if (st.includes('round 2') || st.includes('hr') || app.currentRoundIndex === 1) return 3.3;
            if (st.includes('round 3') || st.includes('final') || st.includes('offline') || app.currentRoundIndex >= 2) return 3.6;
            return 3.1;
        }

        if (s === 'applied') return 0;
        if (s === 'under review' || s === 'review' || s.includes('reviewing')) return 1;
        if (s === 'shortlisted' || s === 'shortlist') return 2;

        if (s.includes('short')) return 2;
        if (s.includes('interview')) return 3;
        if (s.includes('review')) return 1;

        return 0;
    };

    const steps = [
        { label: 'Applied', icon: Clock },
        { label: 'Review', icon: Search },
        { label: 'Shortlist', icon: CheckCircle },
        { label: 'Interview', icon: Calendar },
        { label: 'Hired', icon: Briefcase }
    ];

    const filteredApplications = applications.filter(app => {
        const searchLower = searchTerm.toLowerCase();
        return (
            (app.jobId?.title || '').toLowerCase().includes(searchLower) ||
            (app.jobId?.company || '').toLowerCase().includes(searchLower)
        );
    });

    const getStatusColor = (status) => {
        if (!status) return 'bg-gray-100 text-gray-700 border-gray-200';
        const s = status.toLowerCase().trim();

        if (s === 'applied') return 'bg-blue-100 text-blue-700 border-blue-200';
        if (s === 'under review' || s === 'review') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        if (s === 'shortlisted' || s === 'shortlist') return 'bg-purple-100 text-purple-700 border-purple-200';
        if (s === 'interviewing' || s === 'interview') return 'bg-indigo-100 text-indigo-700 border-indigo-200';
        if (s === 'selected' || s.includes('offer released') || s === 'hired') return 'bg-green-100 text-green-700 border-green-200';
        if (s === 'rejected') return 'bg-red-100 text-red-700 border-red-200';
        if (s === 'put on hold') return 'bg-orange-100 text-orange-700 border-orange-200';

        return 'bg-gray-100 text-gray-700 border-gray-200';
    };

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 pt-24 animate-fadeIn">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 font-bold transition-colors group mb-4"
                        >
                            <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
                            <span>Dashboard</span>
                        </button>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center">
                            <LayoutList className="h-8 w-8 mr-4 text-blue-600" />
                            Application <span className="text-blue-600 ml-2">Tracker</span>
                        </h1>
                        <p className="text-gray-500 font-medium">Monitor your job application progress in real-time.</p>
                    </div>

                    <div className="flex items-center space-x-4 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search applications..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                            />
                        </div>
                        <button
                            onClick={fetchApplications}
                            disabled={loading}
                            className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all shadow-sm group"
                        >
                            <RefreshCw className={`h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Applications List */}
                <div className="grid grid-cols-1 gap-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-bold">Syncing Status...</p>
                        </div>
                    ) : filteredApplications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-20 bg-white rounded-3xl border border-dashed border-gray-200 text-center">
                            <div className="p-6 bg-gray-50 rounded-full mb-6">
                                <Briefcase className="h-12 w-12 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-black text-gray-900">No applications tracked yet</h3>
                            <p className="text-gray-500 mt-2 max-w-xs px-4 font-medium">
                                Once you apply for jobs from the dashboard, they will appear here for tracking.
                            </p>
                            <Link
                                to="/dashboard"
                                className="mt-8 px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                            >
                                BROWSE JOBS
                            </Link>
                        </div>
                    ) : (
                        filteredApplications.map((app) => (
                            <div key={app._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 overflow-hidden group">
                                <div className="p-6 md:p-8">
                                    <div className="flex flex-col lg:flex-row justify-between gap-8">
                                        {/* Job Header Info */}
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <div className="h-6 w-6 rounded-lg bg-gray-900 flex items-center justify-center text-[10px] font-black text-white shadow-sm">
                                                            {app.applicantDetails?.name.charAt(0)}
                                                        </div>
                                                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Candidate: {app.applicantDetails?.name}</span>
                                                    </div>
                                                    <h3 className="text-2xl font-black text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">{app.jobId?.title}</h3>
                                                    <p className="text-blue-600 font-black text-sm uppercase tracking-widest mt-1">{app.jobId?.company}</p>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border flex items-center ${getStatusColor(app.status)}`}>
                                                        {getStatusStep(app) >= 3
                                                            ? (app.interviewStage?.includes('HR Interview Scheduled') ? 'HR Interview' : (app.interviewStage || 'Interviewing'))
                                                            : app.status}
                                                    </span>
                                                    <div className="bg-gray-100 px-3 py-1.5 rounded-xl flex items-center shadow-sm border border-gray-200">
                                                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mr-2">Match</span>
                                                        <span className="text-xs font-black text-blue-600">{app.matchPercentage || 0}%</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-6">
                                                <div className="flex items-center text-xs font-bold text-gray-400">
                                                    <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                                                    {app.jobId?.location}
                                                </div>
                                                <div className="flex items-center text-xs font-bold text-gray-400">
                                                    <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                                                    {app.jobId?.salary}
                                                </div>
                                                <div className="flex items-center text-xs font-bold text-gray-400">
                                                    <Calendar className="h-4 w-4 mr-2 text-indigo-500" />
                                                    Applied on {new Date(app.appliedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Progress Visualizer */}
                                        <div className="flex-1 max-w-xl">
                                            <div className="relative pt-6">
                                                {/* Connecting Line */}
                                                <div className="absolute top-[3.75rem] left-0 right-0 h-1 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all duration-1000 ${app.status === 'Rejected' ? 'bg-red-400' : 'bg-blue-600'}`}
                                                        style={{ width: `${Math.max(0, getStatusStep(app)) * 25}%` }}
                                                    ></div>
                                                </div>

                                                {/* Steps */}
                                                <div className="flex justify-between relative z-10">
                                                    {steps.map((step, idx) => {
                                                        const currentStep = getStatusStep(app);
                                                        const isCompleted = currentStep >= idx;
                                                        const isRejected = app.status === 'Rejected' && currentStep === -1;

                                                        return (
                                                            <div key={idx} className="flex flex-col items-center">
                                                                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 ${isCompleted
                                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200'
                                                                    : isRejected && idx === 0
                                                                        ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-200'
                                                                        : 'bg-white border-gray-100 text-gray-300'
                                                                    }`}>
                                                                    {isRejected && idx === 0 ? <XCircle className="h-6 w-6" /> : <step.icon className="h-6 w-6" />}
                                                                </div>
                                                                <p className={`mt-3 text-[10px] font-black uppercase tracking-widest ${isCompleted ? 'text-blue-600' : isRejected && idx === 0 ? 'text-red-600' : 'text-gray-400'
                                                                    }`}>
                                                                    {isRejected && idx === 0 ? 'REJECTED' : step.label}
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action/Detail Footer */}
                                    <div className="mt-8 pt-8 border-t border-gray-50 flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <Clock className="h-4 w-4 text-gray-300" />
                                            <span className="text-xs font-bold text-gray-400">Last update detected {new Date().toLocaleDateString() === new Date(app.updatedAt || app.appliedAt).toLocaleDateString() ? 'Today' : 'Recently'}</span>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <Link
                                                to={`/applications/candidate/${app._id}`}
                                                className="flex items-center text-xs font-black text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest"
                                            >
                                                Application Details <ChevronRight className="h-3 w-3 ml-1" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default ApplicationTracker;
