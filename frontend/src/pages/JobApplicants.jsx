import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Users,
    Mail,
    GraduationCap,
    Briefcase,
    LayoutList,
    FileText,
    ChevronRight,
    ChevronLeft,
    Search,
    CheckCircle,
    Clock,
    User
} from 'lucide-react';
import axios from '../utils/axiosInstance';

const JobApplicants = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchJobDetails();
        fetchApplicants();
    }, [jobId]);

    const fetchJobDetails = async () => {
        try {
            const res = await axios.get(`/jobs/my-jobs`);
            const currentJob = res.data.find(j => j._id === jobId);
            setJob(currentJob);
        } catch (err) {
            console.error("Error fetching job details:", err);
        }
    };

    const fetchApplicants = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/applications/company-stats');
            // Filter applications for this specific job
            const filtered = res.data.applications.filter(app => app.jobId?._id === jobId);
            setApplicants(filtered || []);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching applicants:", err);
            setLoading(false);
        }
    };

    const filteredApplicants = applicants.filter(app => {
        const searchLower = searchTerm.toLowerCase();
        const name = (app.applicantDetails?.name || app.userId?.name || '').toLowerCase();
        const email = (app.applicantDetails?.email || app.userId?.email || '').toLowerCase();
        return name.includes(searchLower) || email.includes(searchLower);
    });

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
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fadeIn">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/company-dashboard')}
                            className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200 shadow-sm group"
                        >
                            <ChevronLeft className="h-6 w-6 text-gray-600 group-hover:text-blue-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                                Job <span className="text-blue-600">Applicants</span>
                            </h1>
                            <p className="text-gray-500 font-medium">
                                {job ? `Managing candidates for ${job.title}` : 'Reviewing job specific applications'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="flex items-center px-4 py-2 bg-green-50 text-green-700 rounded-2xl text-xs font-black border border-green-100">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            {applicants.filter(a => a.status === 'Selected').length} SELECTED
                        </div>
                        <div className="flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-2xl text-xs font-black border border-blue-100">
                            <Clock className="h-4 w-4 mr-2" />
                            {applicants.filter(a => a.status === 'Applied' || a.status === 'Under Review').length} PENDING
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden animate-slideUp">
                    {/* Search Bar */}
                    <div className="p-6 border-b border-gray-100 bg-gray-50/30">
                        <div className="relative max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-2xl text-sm font-bold shadow-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="p-6">
                        {filteredApplicants.length === 0 ? (
                            <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900">No applicants found</h3>
                                <p className="text-gray-500 mt-2 max-w-sm mx-auto font-medium">
                                    {searchTerm ? "No candidates match your current search criteria." : "You haven't received any applications for this position yet."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6">
                                {filteredApplicants.map((app) => (
                                    <div key={app._id} className="bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm hover:shadow-lg transition-all border-l-8 border-l-blue-500">
                                        <div className="flex flex-col lg:flex-row justify-between gap-8">
                                            {/* Candidate Profile Info */}
                                            <div className="flex items-start space-x-6 flex-1">
                                                <div className="h-20 w-20 rounded-3xl overflow-hidden bg-gray-100 shadow-md border-2 border-white flex-shrink-0">
                                                    {app.applicantDetails?.photo ? (
                                                        <img
                                                            src={`http://localhost:5000${app.applicantDetails.photo}`}
                                                            alt={app.applicantDetails?.name || 'Applicant'}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-gray-300">
                                                            <User className="h-10 w-10" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <h4 className="font-black text-gray-900 text-2xl truncate">
                                                            {app.applicantDetails?.name || 'N/A'}
                                                        </h4>
                                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${app.status === 'Selected' ? 'bg-green-100 text-green-700 border-green-200' :
                                                            app.status === 'Rejected' ? 'bg-red-100 text-red-700 border-red-200' :
                                                                app.status === 'Shortlisted' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                                                    app.status === 'Interviewing' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                                                                        app.status === 'Under Review' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                                                            'bg-blue-100 text-blue-700 border-blue-200'
                                                            }`}>
                                                            {app.status === 'Interviewing' ? app.interviewStage : app.status}
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                                            <Mail className="h-4 w-4 mr-3 text-blue-500" />
                                                            <span className="text-xs font-bold text-gray-600 truncate">{app.applicantDetails?.email || 'N/A'}</span>
                                                        </div>
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                                            <GraduationCap className="h-4 w-4 mr-3 text-indigo-500" />
                                                            <span className="text-xs font-bold text-gray-600 truncate">{app.applicantDetails.education || 'N/A'}</span>
                                                        </div>
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                                            <Briefcase className="h-4 w-4 mr-3 text-orange-500" />
                                                            <span className="text-xs font-bold text-gray-600 truncate">{app.applicantDetails?.experience || 'N/A'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Control Panel */}
                                            <div className="flex flex-col justify-center lg:w-48">
                                                <Link
                                                    to={`/applications/${app._id}`}
                                                    className="flex items-center justify-center py-4 px-6 bg-blue-600 text-white rounded-[1.5rem] text-sm font-black transition-all hover:bg-blue-700 shadow-xl shadow-blue-200 transform hover:scale-105"
                                                >
                                                    <LayoutList className="h-5 w-5 mr-3" />
                                                    DETAILS
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Simple Cover Letter Preview */}
                                        {app.applicantDetails.coverLetter && (
                                            <div className="mt-6 p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                                <div className="flex items-center mb-3">
                                                    <FileText className="h-3.5 w-3.5 mr-2 text-gray-400" />
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Candidate Cover Note</span>
                                                </div>
                                                <p className="text-sm text-gray-600 italic leading-relaxed font-medium">
                                                    "{app.applicantDetails.coverLetter}"
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobApplicants;
