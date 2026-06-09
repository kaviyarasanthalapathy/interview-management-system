import React, { useState, useEffect } from 'react';
import { Clock, UserCheck, Briefcase, Calendar, ChevronLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';

const PendingReviews = () => {
    const [pendingApps, setPendingApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPendingApps = async () => {
            try {
                const res = await axios.get('/applications/company-stats');
                const apps = res.data.applications || [];
                // Filter for pending/under review applications
                setPendingApps(apps.filter(app => app.status === 'Applied' || app.status === 'Under Review'));
                setLoading(false);
            } catch (err) {
                console.error('Error fetching pending reviews:', err);
                setLoading(false);
            }
        };
        fetchPendingApps();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/company-dashboard')}
                            className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200 shadow-sm group"
                        >
                            <ChevronLeft className="h-6 w-6 text-gray-600 group-hover:text-orange-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                                Pending <span className="text-orange-600">Reviews</span>
                            </h1>
                            <p className="text-gray-500 font-medium">Applications waiting for your feedback.</p>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                {pendingApps.length === 0 ? (
                    <div className="bg-white p-16 rounded-[2.5rem] border border-gray-100 text-center shadow-sm animate-slideUp">
                        <div className="h-24 w-24 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <Clock className="h-12 w-12" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900">All caught up!</h3>
                        <p className="text-gray-500 mt-2 max-w-md mx-auto font-medium">
                            No applications are currently awaiting review. You're doing a great job managing your pipeline!
                        </p>
                        <button
                            onClick={() => navigate('/company-dashboard')}
                            className="mt-8 bg-orange-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-orange-700 transition-all shadow-lg shadow-orange-500/20"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slideUp">
                        {pendingApps.map((app) => (
                            <div key={app._id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col hover:border-orange-200">
                                <div className="p-8 pb-4">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center space-x-4">
                                            <div className="h-14 w-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 font-black text-2xl border border-orange-100">
                                                {(app.applicantDetails?.name || app.userId?.name || '?').charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                                                    {app.applicantDetails?.name || app.userId?.name}
                                                </h3>
                                                <p className="text-sm text-gray-400 font-medium">{app.applicantDetails?.email || app.userId?.email}</p>
                                            </div>
                                        </div>
                                        <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${app.status === 'Under Review' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                            app.status === 'Interviewing' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                                                'bg-blue-50 text-blue-600 border-blue-100'
                                            }`}>
                                            <div className={`h-1.5 w-1.5 rounded-full ${app.status === 'Under Review' ? 'bg-orange-500' : 'bg-indigo-500'} animate-pulse`} />
                                            <span>{app.status === 'Interviewing' ? app.interviewStage : app.status}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-6">
                                        <div className="flex items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                            <Briefcase className="h-5 w-5 mr-3 text-orange-500" />
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Applied For</p>
                                                <p className="font-bold text-gray-900">{app.jobId?.title}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                            <Calendar className="h-5 w-5 mr-3 text-orange-500" />
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Submission Date</p>
                                                <p className="font-bold text-gray-900">{new Date(app.appliedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto p-4 bg-gray-50/50 border-t border-gray-50 flex gap-4">
                                    <button
                                        onClick={() => navigate(`/applications/${app._id}`)}
                                        className="flex-1 bg-white border border-gray-200 text-gray-900 py-3.5 rounded-2xl font-black text-sm hover:border-orange-500 hover:text-orange-600 transition-all shadow-sm flex items-center justify-center group/btn"
                                    >
                                        <AlertCircle className="h-4 w-4 mr-2" />
                                        Review Now
                                        <ArrowRight className="h-4 w-4 ml-1 transform group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PendingReviews;
