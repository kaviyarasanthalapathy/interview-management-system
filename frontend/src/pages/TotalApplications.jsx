import React, { useState, useEffect } from 'react';
import { Users, Mail, Briefcase, Calendar, ChevronLeft, Search, Filter, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';

const TotalApplications = () => {
    const [applications, setApplications] = useState([]);
    const [filteredApps, setFilteredApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const res = await axios.get('/applications/company-stats');
                setApplications(res.data.applications || []);
                setFilteredApps(res.data.applications || []);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching applications:', err);
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    useEffect(() => {
        let result = applications;

        if (searchTerm) {
            result = result.filter(app => {
                const searchLower = searchTerm.toLowerCase();
                const userName = app.userId?.name?.toLowerCase() || '';
                const userEmail = app.userId?.email?.toLowerCase() || '';
                const applicantName = app.applicantDetails?.name?.toLowerCase() || '';
                const applicantEmail = app.applicantDetails?.email?.toLowerCase() || '';
                const jobTitle = app.jobId?.title?.toLowerCase() || '';

                return userName.includes(searchLower) ||
                    userEmail.includes(searchLower) ||
                    applicantName.includes(searchLower) ||
                    applicantEmail.includes(searchLower) ||
                    jobTitle.includes(searchLower);
            });
        }

        if (statusFilter !== 'All') {
            result = result.filter(app => app.status === statusFilter);
        }

        setFilteredApps(result);
    }, [searchTerm, statusFilter, applications]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Selected': return 'bg-green-100 text-green-700 border-green-200';
            case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
            case 'Shortlisted': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Interviewing': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
            case 'Under Review': return 'bg-orange-100 text-orange-700 border-orange-200';
            default: return 'bg-blue-100 text-blue-700 border-blue-200';
        }
    };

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
                                Total <span className="text-indigo-600">Applications</span>
                            </h1>
                            <p className="text-gray-500 font-medium">Overview of all candidate interests across your job postings.</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by name or job..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                            />
                        </div>
                        <div className="relative group">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="pl-12 pr-10 py-3 bg-white border border-gray-200 rounded-2xl appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm font-medium text-gray-700"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Applied">Applied</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Selected">Selected</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Applications Table/Grid */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden animate-slideUp">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-wider">Candidate</th>
                                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-wider">Target Job</th>
                                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-wider">Applied Date</th>
                                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredApps.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-16 text-center text-gray-400 font-bold italic">
                                            No applications found matching your criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredApps.map((app) => (
                                        <tr key={app._id} className="hover:bg-gray-50/80 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center space-x-4">
                                                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xl border border-indigo-100 group-hover:scale-110 transition-transform">
                                                        {(app.applicantDetails?.name || app.userId?.name || '?').charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900">{app.applicantDetails?.name || app.userId?.name}</p>
                                                        <div className="flex items-center text-xs text-gray-400 font-medium">
                                                            <Mail className="h-3 w-3 mr-1" />
                                                            {app.applicantDetails?.email || app.userId?.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center text-gray-700 font-bold">
                                                    <Briefcase className="h-4 w-4 mr-2 text-indigo-500" />
                                                    {app.jobId?.title}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`px-4 py-1.5 rounded-full text-xs font-black border uppercase tracking-wider ${getStatusColor(app.status)}`}>
                                                    {app.status === 'Interviewing' ? app.interviewStage : app.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center text-gray-500 font-medium">
                                                    <Calendar className="h-4 w-4 mr-2 text-indigo-400" />
                                                    {new Date(app.appliedAt).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <button
                                                    onClick={() => navigate(`/applications/${app._id}`)}
                                                    className="flex items-center space-x-2 text-indigo-600 font-black text-sm hover:text-indigo-800 transition-colors group/btn"
                                                >
                                                    <span>View Details</span>
                                                    <ExternalLink className="h-4 w-4 transform group-hover/btn:scale-110 group-hover/btn:translate-x-1 transition-all" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TotalApplications;
