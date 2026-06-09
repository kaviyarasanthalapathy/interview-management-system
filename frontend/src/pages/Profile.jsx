import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Calendar, FileText, Briefcase, MapPin, Phone, Globe, Info, Users, CheckCircle, Clock } from 'lucide-react';
import axios from '../utils/axiosInstance';

const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [resumeCount, setResumeCount] = useState(0);
    const [companyData, setCompanyData] = useState({ stats: { totalApplicants: 0, selectedCount: 0 }, applications: [] });
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(null);

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const userRes = await axios.get('/auth/me');
                setUser(userRes.data);

                if (userRes.data.role === 'company') {
                    const statsRes = await axios.get('/applications/company-stats');
                    setCompanyData(statsRes.data);
                } else if (userRes.data.role === 'user' || userRes.data.role === 'candidate') {
                    const resumeRes = await axios.get('/resumes/user');
                    setResumeCount(resumeRes.data.length);
                }
            }
            setLoading(false);
        } catch (err) {
            console.error('Error fetching profile data:', err);
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (applicationId, newStatus) => {
        setUpdatingStatus(applicationId);
        try {
            await axios.put(`/applications/status/${applicationId}`, { status: newStatus });
            // Refresh data
            const response = await axios.get('/applications/company-stats');
            setCompanyData(response.data);
        } catch (err) {
            console.error('Error updating status:', err);
            alert('Failed to update status');
        } finally {
            setUpdatingStatus(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const isCompany = user?.role === 'company';

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-blue-50/30">
            <div className="max-w-5xl mx-auto">
                {/* Back Button */}
                <button
                    onClick={() => navigate(isCompany ? '/company-dashboard' : '/dashboard')}
                    className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors font-semibold group"
                >
                    <div className="p-2 rounded-xl bg-white border border-gray-200 group-hover:border-blue-300 group-hover:bg-blue-50 transition-all shadow-sm">
                        <ArrowLeft className="h-5 w-5" />
                    </div>
                    <span className="text-sm">Back to Dashboard</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Basic Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center text-white">
                                <div className="inline-block h-24 w-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-black mb-4 shadow-xl">
                                    {(isCompany ? user?.companyDetails?.companyName : user?.name)?.charAt(0) || 'U'}
                                </div>
                                <h1 className="text-2xl font-black truncate">
                                    {isCompany ? user?.companyDetails?.companyName : user?.name}
                                </h1>
                                <p className="text-blue-100 text-sm font-medium mt-1">
                                    {isCompany ? 'Company Profile' : 'Candidate Profile'}
                                </p>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex items-start space-x-3">
                                    <div className="p-2 bg-blue-50 rounded-lg"><Mail className="h-4 w-4 text-blue-600" /></div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email</p>
                                        <p className="text-sm font-bold text-gray-800">{user?.email}</p>
                                    </div>
                                </div>

                                {isCompany && (
                                    <>
                                        <div className="flex items-start space-x-3">
                                            <div className="p-2 bg-purple-50 rounded-lg"><Briefcase className="h-4 w-4 text-purple-600" /></div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Industry</p>
                                                <p className="text-sm font-bold text-gray-800">{user?.companyDetails?.industry || 'N/A'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="p-2 bg-green-50 rounded-lg"><MapPin className="h-4 w-4 text-green-600" /></div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Location</p>
                                                <p className="text-sm font-bold text-gray-800">{user?.companyDetails?.location || 'N/A'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="p-2 bg-orange-50 rounded-lg"><Phone className="h-4 w-4 text-orange-600" /></div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Contact</p>
                                                <p className="text-sm font-bold text-gray-800">{user?.companyDetails?.contactNumber || 'N/A'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="p-2 bg-indigo-50 rounded-lg"><Globe className="h-4 w-4 text-indigo-600" /></div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Website</p>
                                                <p className="text-sm font-bold text-gray-800 break-all">{user?.companyDetails?.website || 'N/A'}</p>
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="flex items-start space-x-3">
                                    <div className="p-2 bg-gray-50 rounded-lg"><Calendar className="h-4 w-4 text-gray-600" /></div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Joined</p>
                                        <p className="text-sm font-bold text-gray-800">
                                            {new Date(user?.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {isCompany && user?.companyDetails?.description && (
                            <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
                                <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-3 flex items-center">
                                    <Info className="h-4 w-4 mr-2 text-blue-600" />
                                    About Company
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed">
                                    {user.companyDetails.description}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Stats & Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {isCompany ? (
                            <>
                                {/* Stats Grid */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                            <Users className="h-16 w-16 text-blue-600" />
                                        </div>
                                        <p className="text-xs font-black text-blue-900 uppercase tracking-widest mb-1">Total Applicants</p>
                                        <p className="text-5xl font-black text-blue-600">{companyData.stats.totalApplicants}</p>
                                    </div>
                                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                            <CheckCircle className="h-16 w-16 text-green-600" />
                                        </div>
                                        <p className="text-xs font-black text-green-900 uppercase tracking-widest mb-1">Selected Candidates</p>
                                        <p className="text-5xl font-black text-green-600">{companyData.stats.selectedCount}</p>
                                    </div>
                                </div>

                                {/* Applicants Table */}
                                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                                    <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                                        <h3 className="text-lg font-black text-gray-900 uppercase tracking-widest">Recent Applicants</h3>
                                        <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">
                                            {companyData.applications.length} Applications
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-gray-50/50">
                                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Candidate</th>
                                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Applied For</th>
                                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {companyData.applications.length > 0 ? (
                                                    companyData.applications.map((app) => (
                                                        <tr key={app._id} className="hover:bg-gray-50/30 transition-colors">
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center space-x-3">
                                                                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden">
                                                                        {app.applicantDetails.photo ? (
                                                                            <img src={`${axios.defaults.baseURL.replace('/api', '')}${app.applicantDetails.photo}`} alt="" className="h-full w-full object-cover" />
                                                                        ) : (
                                                                            app.applicantDetails.name.charAt(0)
                                                                        )}
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-sm font-bold text-gray-900">{app.applicantDetails.name}</p>
                                                                        <p className="text-xs text-gray-500">{app.applicantDetails.email}</p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <p className="text-sm font-bold text-gray-800">{app.jobId?.title || 'Unknown Job'}</p>
                                                                <p className="text-[10px] text-gray-400">{app.jobId?.location}</p>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${app.status === 'Selected' ? 'bg-green-100 text-green-700' :
                                                                    app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                                        app.status === 'Under Review' ? 'bg-blue-100 text-blue-700' :
                                                                            'bg-gray-100 text-gray-700'
                                                                    }`}>
                                                                    {app.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <select
                                                                    disabled={updatingStatus === app._id}
                                                                    value={app.status}
                                                                    onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                                                                    className="text-xs font-bold bg-white border border-gray-200 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                                >
                                                                    <option value="Applied">Applied</option>
                                                                    <option value="Under Review">Reviewing</option>
                                                                    <option value="Selected">Select</option>
                                                                    <option value="Rejected">Reject</option>
                                                                </select>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                                                            <Clock className="h-8 w-8 mx-auto mb-3 opacity-20" />
                                                            <p className="text-sm font-bold font-mono">No applications received yet</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </>
                        ) : (
                            /* Candidate View (Existing logic) */
                            <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center text-center">
                                <div className="p-4 bg-blue-600 rounded-2xl shadow-xl shadow-blue-200 mb-6">
                                    <FileText className="h-10 w-10 text-white" />
                                </div>
                                <p className="text-xs font-black text-blue-900 uppercase tracking-[0.2em] mb-2">My Resumes</p>
                                <p className="text-6xl font-black text-gray-900 mb-4">{resumeCount}</p>
                                <p className="text-gray-500 max-w-sm">
                                    You have analyzed {resumeCount} resumes to find your best career matches.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
