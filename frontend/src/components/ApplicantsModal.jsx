import React, { useState, useEffect } from 'react';
import { X, User, Mail, GraduationCap, Briefcase, ExternalLink, CheckCircle, XCircle, Clock, Search, Users, LayoutList, FileText, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from '../utils/axiosInstance';

const ApplicantsModal = ({ isOpen, onClose, job, onStatusUpdate }) => {
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [activeDropdown, setActiveDropdown] = useState(null); // Track which applicant has an open dropdown

    useEffect(() => {
        if (isOpen && job) {
            fetchApplicants();
        }
    }, [isOpen, job]);

    const fetchApplicants = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/applications/company-stats');
            // Filter applications for this specific job
            const filtered = res.data.applications.filter(app => app.jobId._id === job._id);
            setApplicants(filtered);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching applicants:", err);
            setLoading(false);
        }
    };

    const handleStatusChange = async (appId, newStatus, newStage = null) => {
        try {
            let reason = '';
            if (newStatus === 'Rejected') {
                reason = window.prompt("Please provide a reason for rejection:");
                if (reason === null) return; // Cancelled
                if (!reason.trim()) {
                    alert("A rejection reason is required.");
                    return;
                }
            }

            setUpdatingId(appId);
            const updateData = { status: newStatus };
            if (newStage) updateData.interviewStage = newStage;
            if (reason) updateData.rejectionReason = reason;

            await axios.put(`/applications/status/${appId}`, updateData);

            // Update local state
            setApplicants(prev => prev.map(app =>
                app._id === appId ? { ...app, status: newStatus, interviewStage: newStage || app.interviewStage, rejectionReason: reason || app.rejectionReason } : app
            ));

            if (onStatusUpdate) onStatusUpdate();
            setUpdatingId(null);
        } catch (err) {
            console.error("Error updating status:", err);
            setUpdatingId(null);
            alert(err.response?.data?.msg || "Failed to update status. Please try again.");
        }
    };

    const filteredApplicants = applicants.filter(app => {
        const searchLower = searchTerm.toLowerCase();
        const name = (app.applicantDetails?.name || app.userId?.name || '').toLowerCase();
        const email = (app.applicantDetails?.email || app.userId?.email || '').toLowerCase();
        return name.includes(searchLower) || email.includes(searchLower);
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden animate-slideUp flex flex-col">
                    {/* Header */}
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 flex items-center">
                                <Users className="h-6 w-6 mr-2 text-blue-600" />
                                Applicants for <span className="text-blue-600 ml-1">{job.title}</span>
                            </h2>
                            <p className="text-gray-500 font-medium text-sm mt-1">
                                {applicants.length} total candidates have applied for this position.
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-200 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    {/* Search & Statistics */}
                    <div className="p-4 border-b border-gray-100 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all"
                            />
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-bold border border-green-100">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {applicants.filter(a => a.status === 'Selected').length} Selected
                            </div>
                            <div className="flex items-center px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
                                <Clock className="h-3 w-3 mr-1" />
                                {applicants.filter(a => a.status === 'Applied' || a.status === 'Under Review').length} In Progress
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center p-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                                <p className="text-gray-500 font-bold">Loading applicants...</p>
                            </div>
                        ) : filteredApplicants.length === 0 ? (
                            <div className="text-center py-20 px-4">
                                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <User className="h-10 w-10 text-gray-300" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">No applicants found</h3>
                                <p className="text-gray-500 mt-1">
                                    {searchTerm ? "Try adjusting your search terms." : "Applications will appear here once candidates start applying."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {filteredApplicants.map((app) => (
                                    <div key={app._id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group">
                                        <div className="flex flex-col lg:flex-row justify-between gap-6">
                                            {/* Candidate Info */}
                                            <div className="flex items-start space-x-4 flex-1">
                                                <div className="h-14 w-14 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-gray-50">
                                                    {app.applicantDetails.photo ? (
                                                        <img
                                                            src={`http://localhost:5000${app.applicantDetails.photo}`}
                                                            alt={app.applicantDetails.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-gray-400">
                                                            <User className="h-6 w-6" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-black text-gray-900 text-lg truncate flex items-center">
                                                        {app.applicantDetails.name}
                                                        <span className={`ml-3 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${app.status === 'Selected' ? 'bg-green-100 text-green-700 border-green-200' :
                                                            app.status === 'Rejected' ? 'bg-red-100 text-red-700 border-red-200' :
                                                                app.status === 'Shortlisted' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                                                    app.status === 'Interviewing' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                                                                        app.status === 'Under Review' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                                                            'bg-blue-100 text-blue-700 border-blue-200'
                                                            }`}>
                                                            {app.status === 'Interviewing' ? app.interviewStage : app.status}
                                                        </span>
                                                    </h4>
                                                    <div className="flex flex-wrap items-center gap-4 mt-2">
                                                        <span className="flex items-center text-xs text-gray-500 font-bold tracking-tight">
                                                            <Mail className="h-3 w-3 mr-1.5 text-blue-500" />
                                                            {app.applicantDetails.email}
                                                        </span>
                                                        <span className="flex items-center text-xs text-gray-500 font-bold tracking-tight">
                                                            <GraduationCap className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
                                                            {app.applicantDetails.education || 'N/A'}
                                                        </span>
                                                        <span className="flex items-center text-xs text-gray-500 font-bold tracking-tight">
                                                            <Briefcase className="h-3.5 w-3.5 mr-1.5 text-orange-500" />
                                                            {app.applicantDetails.experience || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                                                <div className="flex bg-gray-50 p-1.5 rounded-xl border border-gray-100">
                                                    <Link
                                                        to={`/applications/${app._id}`}
                                                        className="px-3 py-1.5 rounded-lg text-xs font-black transition-all text-gray-400 hover:text-blue-600 flex items-center"
                                                    >
                                                        <LayoutList className="h-3.5 w-3.5 mr-1" />
                                                        DETAILS
                                                    </Link>
                                                    <button
                                                        disabled={updatingId === app._id}
                                                        onClick={() => handleStatusChange(app._id, 'Under Review')}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${app.status === 'Under Review' ? 'bg-white shadow-sm text-yellow-600' : 'text-gray-400 hover:text-yellow-600'
                                                            }`}
                                                    >
                                                        REVIEW
                                                    </button>
                                                    <button
                                                        disabled={updatingId === app._id}
                                                        onClick={() => handleStatusChange(app._id, 'Shortlisted')}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${app.status === 'Shortlisted' ? 'bg-white shadow-sm text-purple-600' : 'text-gray-400 hover:text-purple-600'
                                                            }`}
                                                    >
                                                        SHORTLIST
                                                    </button>
                                                    <div className="relative">
                                                        <button
                                                            disabled={updatingId === app._id}
                                                            onClick={() => setActiveDropdown(activeDropdown === app._id ? null : app._id)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center ${app.status === 'Interviewing' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-indigo-600'
                                                                }`}
                                                        >
                                                            INTERVIEW
                                                            <ChevronRight className={`ml-1 h-3 w-3 transform transition-transform ${activeDropdown === app._id ? 'rotate-90' : ''}`} />
                                                        </button>

                                                        {activeDropdown === app._id && (
                                                            <div className="absolute bottom-full left-0 mb-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-fadeIn">
                                                                {(app.interviewFlow && app.interviewFlow.length > 0 ? app.interviewFlow.map(r => r.roundName) : ['Technical Round', 'HR Round']).map((round) => (
                                                                    <button
                                                                        key={round}
                                                                        onClick={() => {
                                                                            handleStatusChange(app._id, 'Interviewing', round);
                                                                            setActiveDropdown(null);
                                                                        }}
                                                                        className={`w-full text-left px-4 py-2 text-[10px] font-black hover:bg-indigo-50 transition-colors ${app.interviewStage === round ? 'text-indigo-600' : 'text-gray-600'
                                                                            }`}
                                                                    >
                                                                        {round.toUpperCase()}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <button
                                                        disabled={updatingId === app._id}
                                                        onClick={() => handleStatusChange(app._id, 'Selected')}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${app.status === 'Selected' ? 'bg-white shadow-sm text-green-600' : 'text-gray-400 hover:text-green-600'
                                                            }`}
                                                    >
                                                        SELECT
                                                    </button>
                                                    <button
                                                        disabled={updatingId === app._id}
                                                        onClick={() => handleStatusChange(app._id, 'Rejected')}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${app.status === 'Rejected' ? 'bg-white shadow-sm text-red-600' : 'text-gray-400 hover:text-red-600'
                                                            }`}
                                                    >
                                                        REJECT
                                                    </button>
                                                </div>
                                                <a
                                                    href={`http://localhost:5000/api/resumes/download/${app.resumeId}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="View Resume"
                                                    className="p-2.5 bg-white hover:bg-gray-50 text-gray-400 hover:text-blue-600 rounded-xl border border-gray-200 shadow-sm transition-all"
                                                >
                                                    <FileText className="h-4 w-4" />
                                                </a>
                                            </div>
                                        </div>

                                        {/* Cover Letter Snapshot */}
                                        {app.applicantDetails.coverLetter && (
                                            <div className="mt-4 pt-4 border-t border-gray-50">
                                                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Cover Note</h5>
                                                <p className="text-xs text-gray-600 italic leading-relaxed">
                                                    "{app.applicantDetails.coverLetter}"
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                        <button
                            onClick={onClose}
                            className="bg-gray-900 hover:bg-black text-white px-6 py-2 rounded-xl font-bold text-sm transition-all"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicantsModal;
