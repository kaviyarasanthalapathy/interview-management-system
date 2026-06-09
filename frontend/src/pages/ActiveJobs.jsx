import React, { useState, useEffect } from 'react';
import { Briefcase, MapPin, DollarSign, Calendar, ChevronLeft, ArrowRight, Play, Square, CheckCircle2, AlertCircle, Edit, Brain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';
import EditJobModal from '../components/EditJobModal';
import { toast } from 'react-toastify';

const ActiveJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingJob, setEditingJob] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const res = await axios.get('/jobs/my-jobs');
                // Filter for active jobs
                setJobs(res.data.filter(job => job.status === 'Active'));
                setLoading(false);
            } catch (err) {
                console.error('Error fetching active jobs:', err);
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const handleStartHiring = async (jobId) => {
        try {
            const res = await axios.patch(`/company/jobs/${jobId}/start-hiring`);
            setJobs(jobs.map(job => job._id === jobId ? { ...job, hiringStatus: 'ACTIVE', status: 'Active' } : job));
            toast.success('Hiring started successfully');
        } catch (err) {
            console.error('Error starting hiring:', err);
            toast.error('Failed to start hiring');
        }
    };

    const handleStopHiring = async (jobId) => {
        try {
            const res = await axios.patch(`/company/jobs/${jobId}/stop-hiring`);
            setJobs(jobs.map(job => job._id === jobId ? { ...job, hiringStatus: 'INACTIVE' } : job));
            toast.success('Hiring stopped successfully');
        } catch (err) {
            console.error('Error stopping hiring:', err);
            toast.error('Failed to stop hiring');
        }
    };

    const handleToggleVisibility = async (jobId, currentIsActive) => {
        const actionText = currentIsActive ? 'deactivate' : 'activate';
        if (!window.confirm(`Are you sure you want to ${actionText} this job's visibility?`)) {
            return;
        }

        try {
            const res = await axios.patch(`/company/jobs/${jobId}/toggle-visibility`);
            setJobs(jobs.map(job =>
                job._id === jobId ? { ...job, isActive: res.data.isActive } : job
            ));
            toast.success(`Job ${res.data.isActive ? 'activated' : 'deactivated'} successfully`);
        } catch (err) {
            console.error(`Error toggling visibility:`, err);
            toast.error('Failed to toggle visibility');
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
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/company-dashboard')}
                            className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200 shadow-sm group"
                        >
                            <ChevronLeft className="h-6 w-6 text-gray-600 group-hover:text-blue-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                                Active <span className="text-blue-600">Jobs</span>
                            </h1>
                            <p className="text-gray-500 font-medium">Currently live and accepting applications.</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slideUp">
                    {jobs.length === 0 ? (
                        <div className="col-span-full bg-white p-12 rounded-3xl border border-gray-100 text-center shadow-sm">
                            <div className="h-20 w-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Briefcase className="h-10 w-10" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">No active jobs found</h3>
                            <p className="text-gray-500 mt-2">Post a new job or activate an existing one to see it here.</p>
                            <button
                                onClick={() => navigate('/company-dashboard')}
                                className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                            >
                                Go to Dashboard
                            </button>
                        </div>
                    ) : (
                        jobs.map((job) => (
                            <div key={job._id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group border-t-4 border-t-blue-500">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-black text-xl">
                                        {job.title.charAt(0)}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setEditingJob(job)}
                                            className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-full text-xs font-black uppercase tracking-wider transition-colors"
                                        >
                                            <Edit className="h-3 w-3 inline mr-1 -mt-0.5" /> Edit
                                        </button>
                                        <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-black uppercase tracking-wider">
                                            Active
                                        </span>
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2 truncate group-hover:text-blue-600 transition-colors">
                                    {job.title}
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center text-gray-500 font-medium text-sm">
                                        <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                                        {job.location}
                                    </div>
                                    <div className="flex items-center text-gray-500 font-medium text-sm">
                                        <DollarSign className="h-4 w-4 mr-2 text-blue-500" />
                                        {job.salary || 'Competitive'}
                                    </div>
                                    <div className="flex items-center text-gray-500 font-medium text-sm">
                                        <Calendar className="h-4 w-4 mr-2 text-blue-500" />
                                        Posted on {new Date(job.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="mt-6 pt-6 border-t border-gray-50 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100 flex items-center gap-2">
                                            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
                                            <span className="text-[11px] font-black text-blue-700 uppercase tracking-tighter">
                                                {job.applicationCount || 0} Applications
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => navigate(`/company/job-questions/${job._id}`)}
                                            className="text-indigo-600 font-bold text-sm flex items-center group/btn hover:bg-indigo-50 px-3 py-1.5 rounded-xl transition-all"
                                        >
                                            <Brain className="h-4 w-4 mr-1 text-indigo-500" />
                                            Questions
                                        </button>
                                        <button
                                            onClick={() => navigate(`/company/job-applicants/${job._id}`)}
                                            className="text-blue-600 font-bold text-sm flex items-center group/btn hover:bg-blue-50 px-3 py-1.5 rounded-xl transition-all"
                                        >
                                            View Applicants
                                            <ArrowRight className="h-4 w-4 ml-1 transform group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                                {/* Hiring Control Buttons - NEW */}
                                <div className="mt-4 pt-4 border-t border-gray-50 flex flex-col gap-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hiring Status</span>
                                            <div className="flex items-center mt-1">
                                                {job.hiringStatus === 'ACTIVE' ? (
                                                    <span className="flex items-center text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                                                        <Play className="h-3 w-3 mr-1 fill-emerald-600" /> ACTIVE
                                                    </span>
                                                ) : job.hiringStatus === 'INACTIVE' ? (
                                                    <span className="flex items-center text-[11px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100">
                                                        <Square className="h-3 w-3 mr-1 fill-rose-600" /> STOPPED
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center text-[11px] font-black text-gray-600 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
                                                        <CheckCircle2 className="h-3 w-3 mr-1 fill-gray-600" /> CLOSED
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Vacancies</span>
                                            <p className="text-sm font-black text-gray-900 mt-1">
                                                {job.filledVacancies || 0} / {job.totalVacancies || 1}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Visibility Toggle */}
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                        <div>
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Job Visibility</span>
                                            <p className="text-[11px] font-bold text-gray-500 mt-0.5">
                                                {job.isActive ? 'Visible to Users' : 'Hidden from Users'}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleToggleVisibility(job._id, job.isActive)}
                                            disabled={job.hiringStatus === 'CLOSED'}
                                            className={`relative w-10 h-5 rounded-full transition-colors ${job.isActive ? 'bg-emerald-500' : 'bg-gray-300'} ${job.hiringStatus === 'CLOSED' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            title={job.hiringStatus === 'CLOSED' ? 'Cannot toggle visibility of a closed job' : ''}
                                        >
                                            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${job.isActive ? 'left-5.5' : 'left-0.5'}`} />
                                        </button>
                                    </div>

                                    {job.hiringStatus !== 'CLOSED' ? (
                                        <div className="flex flex-col gap-2">
                                            {job.hiringStatus === 'ACTIVE' ? (
                                                <button
                                                    onClick={() => handleStopHiring(job._id)}
                                                    className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Square className="h-4 w-4 mr-2" /> Stop Hiring
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleStartHiring(job._id)}
                                                    className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Play className="h-4 w-4 mr-2 animate-pulse" /> Start Hiring
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <AlertCircle className="h-4 w-4 mr-2" /> Hiring Closed (Filled)
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            <EditJobModal
                isOpen={!!editingJob}
                job={editingJob}
                onClose={() => setEditingJob(null)}
                onSaveSuccess={(updatedJob) => {
                    setJobs(jobs.map(j => j._id === updatedJob._id ? updatedJob : j));
                }}
            />
        </div>
    );
};

export default ActiveJobs;
