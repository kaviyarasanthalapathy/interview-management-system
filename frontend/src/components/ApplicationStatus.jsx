import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, CheckCircle, Clock, XCircle, ChevronRight, RefreshCw, MapPin, DollarSign } from 'lucide-react';
import axios from '../utils/axiosInstance';

const ApplicationStatus = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchApplications = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const res = await axios.get('/applications/my-applications', {
                headers: { Authorization: `Bearer ${token}` }
            });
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

    const getStatusColor = (status) => {
        switch (status) {
            case 'Applied': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Under Review': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'Shortlisted': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Interviewing': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
            case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Applied': return <Clock className="h-3 w-3 mr-1" />;
            case 'Under Review': return <Clock className="h-3 w-3 mr-1" />;
            case 'Selected': return <CheckCircle className="h-3 w-3 mr-1" />;
            case 'Interviewing': return <Clock className="h-3 w-3 mr-1" />;
            case 'Rejected': return <XCircle className="h-3 w-3 mr-1" />;
            default: return null;
        }
    };

    if (loading) return (
        <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    if (applications.length === 0) return (
        <div className="text-center p-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Briefcase className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-bold text-sm">No applications yet.</p>
            <p className="text-xs text-gray-400 mt-1">Start applying to jobs to see them here!</p>
        </div>
    );

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center mb-2 px-2">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">Recent Applications</h3>
                <button
                    onClick={fetchApplications}
                    className="text-gray-400 hover:text-blue-600 transition-colors"
                    title="Refresh Status"
                >
                    <RefreshCw className="h-3 w-3" />
                </button>
            </div>

            <div className="space-y-3">
                {applications.map((app) => (
                    <div key={app._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all group border-l-4 border-l-blue-500">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex-1 min-w-0 pr-4">
                                <div className="flex items-center space-x-2 mb-1">
                                    <div className="h-5 w-5 rounded-md bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400">
                                        {app.applicantDetails?.name.charAt(0)}
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Applied as: {app.applicantDetails?.name}</span>
                                </div>
                                <h4 className="font-black text-gray-900 text-sm truncate group-hover:text-blue-600 transition-colors tracking-tight">
                                    {app.jobId?.title || 'Unknown Position'}
                                </h4>
                                <p className="text-[10px] text-blue-600 font-extrabold uppercase tracking-widest mt-0.5">
                                    {app.jobId?.company || 'Unknown Company'}
                                </p>
                            </div>
                            <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border flex items-center flex-shrink-0 ${getStatusColor(app.status)}`}>
                                {getStatusIcon(app.status)}
                                {app.status === 'Interviewing' ? app.interviewStage : app.status}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mb-3">
                            <div className="flex items-center text-[9px] font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
                                <MapPin className="h-3 w-3 mr-1.5 text-blue-500" />
                                <span className="truncate">{app.jobId?.location || 'Remote'}</span>
                            </div>
                            <div className="flex items-center text-[9px] font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
                                <DollarSign className="h-3 w-3 mr-1.5 text-green-500" />
                                <span className="truncate">{app.jobId?.salary || 'N/A'}</span>
                            </div>
                        </div>

                        <div className="flex items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider bg-gray-50/50 p-2 rounded-xl border border-dashed border-gray-100">
                            <Calendar className="h-3 w-3 mr-2 text-indigo-500" />
                            Applied on {new Date(app.appliedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </div>
                    </div>
                ))}
            </div>

            <Link
                to="/application-tracker"
                className="w-full mt-4 flex items-center justify-center p-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-600 text-xs font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all group"
            >
                Open Tracker
                <ChevronRight className="h-4 w-4 ml-2 transform group-hover:translate-x-1 transition-transform" />
            </Link>
        </div>
    );
};

export default ApplicationStatus;
