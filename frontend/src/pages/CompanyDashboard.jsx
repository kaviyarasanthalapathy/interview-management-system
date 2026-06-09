import React, { useState, useEffect } from 'react';
import { Briefcase, Users, FilePlus, BarChart3, Clock, CheckCircle, ChevronRight, XCircle, ShieldAlert, Monitor, AlertTriangle, Shield, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PostJobModal from '../components/PostJobModal';
import EditJobModal from '../components/EditJobModal';
import axios from '../utils/axiosInstance';

const CountUp = ({ end }) => {
    const [count, setCount] = React.useState(0);
    React.useEffect(() => {
        let startTime;
        const duration = 1500;
        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(easeOut * end));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [end]);
    return <>{count}</>;
};

const DashboardStatCard = ({ label, value, icon: Icon, color, link, loading }) => {
    const colorMap = {
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', iconBg: 'bg-blue-600', shadow: 'shadow-blue-500/10' },
        purple: { bg: 'bg-purple-50', text: 'text-purple-600', iconBg: 'bg-purple-600', shadow: 'shadow-purple-500/10' },
        orange: { bg: 'bg-orange-50', text: 'text-orange-600', iconBg: 'bg-orange-600', shadow: 'shadow-orange-500/10' },
        indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', iconBg: 'bg-indigo-600', shadow: 'shadow-indigo-500/10' },
        emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', iconBg: 'bg-emerald-600', shadow: 'shadow-emerald-500/10' },
        red: { bg: 'bg-red-50', text: 'text-red-600', iconBg: 'bg-red-600', shadow: 'shadow-red-500/10' },
        rose: { bg: 'bg-rose-50', text: 'text-rose-600', iconBg: 'bg-rose-600', shadow: 'shadow-rose-500/10' },
    };
    const style = colorMap[color] || colorMap.blue;
    return (
        <Link to={link} className={`bg-white p-6 rounded-[2.5rem] border border-gray-100 ${style.shadow} hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group block relative overflow-hidden`}>
            <div className={`absolute top-0 right-0 w-32 h-32 ${style.bg} opacity-20 rounded-bl-[5rem] -mr-12 -mt-12 transition-transform group-hover:scale-110`} />
            <div className="relative z-10">
                <div className={`w-14 h-14 ${style.bg} rounded-[1.25rem] flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className={`h-7 w-7 ${style.text}`} />
                </div>
                <div className="mt-8 space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{label}</p>
                    <h3 className="text-4xl font-black text-gray-900 tracking-tight">{loading ? '...' : <CountUp end={value} />}</h3>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-400 group-hover:text-gray-900 transition-colors uppercase tracking-widest">View Analytics</span>
                    <ChevronRight className={`h-4 w-4 ${style.text} transform group-hover:translate-x-1 transition-transform`} />
                </div>
            </div>
        </Link>
    );
};

const CompanyDashboard = () => {
    const [stats, setStats] = useState({
        activeJobs: 0,
        totalApplications: 0,
        pendingReviews: 0,
        rejectedCount: 0,
        passedCount: 0,
        round1Count: 0,
        malpracticeCount: 0
    });
    const [recentJobs, setRecentJobs] = useState([]);
    const [malpracticeAlerts, setMalpracticeAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isPostModalOpen, setIsPostModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingJob, setEditingJob] = useState(null);
    const user = JSON.parse(localStorage.getItem('user'));
    const navigate = useNavigate();

    const fetchCompanyData = async () => {
        try {
            setLoading(true);
            const [jobsRes, appsRes, passedRes, alertsRes] = await Promise.all([
                axios.get('/jobs/my-jobs'),
                axios.get('/applications/company-stats'),
                axios.get('/interviews/passed'),
                axios.get('/interviews/alerts')
            ]);

            const jobs = jobsRes.data;
            const applications = appsRes.data.applications || [];
            const passedInterviews = passedRes.data || [];
            const alerts = alertsRes.data || [];

            setMalpracticeAlerts(alerts.filter(a => a.hasMalpractice).slice(0, 5)); // Only show high severity suspects on dashboard top 5

            // Map application counts to jobs
            const jobsWithCounts = jobs.map(job => ({
                ...job,
                applicationsCount: applications.filter(app => app.jobId?._id === job._id).length
            }));

            setRecentJobs(jobsWithCounts);
            setStats({
                activeJobs: jobs.filter(j => j.status === 'Active').length,
                totalApplications: applications.length,
                pendingReviews: applications.filter(app => app.status === 'Applied' || app.status === 'Under Review').length,
                rejectedCount: applications.filter(app => app.status === 'Rejected').length,
                passedCount: passedInterviews.length,
                round1Count: applications.filter(app => app && app.interviewStage !== 'None' && app.status !== 'Rejected' && app.status !== 'Selected' && app.status !== 'Selected – Offer Released').length,
                malpracticeCount: alerts.filter(a => a.hasMalpractice).length
            });

            setLoading(false);
        } catch (err) {
            console.error("Error fetching company data:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanyData();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                            Welcome, <span className="text-blue-600">{(user && user.companyDetails?.companyName) || 'Company'}</span>
                        </h1>
                        <p className="text-gray-500 font-medium mt-1">Manage your job postings and find the best talent.</p>

                        {user && user.role === 'company' && user.approvalStatus === 'PENDING' && (
                            <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center gap-3 animate-pulse">
                                <AlertCircle className="h-5 w-5 text-orange-600 shrink-0" />
                                <div>
                                    <p className="text-orange-900 font-bold text-sm">Account Pending Approval</p>
                                    <p className="text-orange-700 text-xs font-medium">Your account is being reviewed. You'll be able to post jobs once an admin approves it.</p>
                                </div>
                            </div>
                        )}
                        {user && user.role === 'company' && user.approvalStatus === 'REJECTED' && (
                            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
                                <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                                <div>
                                    <p className="text-red-900 font-bold text-sm">Account Rejected</p>
                                    <p className="text-red-700 text-xs font-medium">Reason: {user.rejectionReason || 'Not specified'}. Please contact support help@jobmatcher.com</p>
                                </div>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => {
                            if (user?.approvalStatus === 'PENDING') {
                                alert('Your account is pending approval. You will be able to post jobs once an admin approves it.');
                                return;
                            }
                            if (user?.approvalStatus === 'REJECTED') {
                                alert('Your account has been rejected. Please contact support.');
                                return;
                            }
                            setSelectedJob(null);
                            setIsEditMode(false);
                            setIsPostModalOpen(true);
                        }}
                        disabled={user?.role === 'company' && user?.approvalStatus === 'PENDING'}
                        className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold shadow-lg transition-all transform hover:scale-105 ${user?.approvalStatus !== 'REJECTED' && user?.approvalStatus !== 'PENDING' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20' : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none hover:scale-100'}`}
                    >
                        <FilePlus className="h-5 w-5" />
                        <span>Post New Job</span>
                    </button>
                </div>

                {/* Stats Section */}
                <div className="space-y-8 animate-slideUp">
                    {/* Row 1: 4 Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <DashboardStatCard label="Active Jobs" value={stats.activeJobs} icon={Briefcase} color="blue" link="/company/active-jobs" loading={loading} />
                        <DashboardStatCard label="Total Applications" value={stats.totalApplications} icon={Users} color="purple" link="/company/total-applications" loading={loading} />
                        <DashboardStatCard label="Pending Reviews" value={stats.pendingReviews} icon={Clock} color="orange" link="/company/pending-reviews" loading={loading} />
                        <DashboardStatCard label="Interview Candidates" value={stats.round1Count} icon={Clock} color="indigo" link="/company/active-interviews" loading={loading} />
                    </div>

                    {/* Row 2: 3 Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <DashboardStatCard label="Passed Applications" value={stats.passedCount} icon={CheckCircle} color="emerald" link="/company/passed" loading={loading} />
                        <DashboardStatCard label="Rejected Applications" value={stats.rejectedCount} icon={XCircle} color="red" link="/company/rejected" loading={loading} />
                        <DashboardStatCard label="Malpractice Alerts" value={stats.malpracticeCount} icon={AlertTriangle} color="rose" link="/company/malpractice-alerts" loading={loading} />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Jobs List */}
                    <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-slideUp" style={{ animationDelay: '0.1s' }}>
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">Recent Job Postings</h2>
                            <button className="text-blue-600 font-bold text-sm hover:text-blue-700">View All</button>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {recentJobs.length === 0 ? (
                                <div className="p-12 text-center">
                                    <p className="text-gray-400 font-bold italic">No jobs posted yet.</p>
                                </div>
                            ) : recentJobs.map((job) => (
                                <div key={job._id} className="p-6 hover:bg-gray-50 transition-all flex items-center justify-between group">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-12 w-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 font-bold group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                            {job.title.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{job.title}</h4>
                                            <p className="text-sm text-gray-500 font-medium">
                                                {job.applicationsCount || 0} Applications • {job.location} • {job.experience}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-end space-x-2 text-right">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setEditingJob(job); }}
                                            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-black transition-all hover:bg-blue-600 hover:text-white"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => navigate(`/company/job-applicants/${job._id}`)}
                                            className="px-6 py-2 bg-blue-600 text-white rounded-xl text-xs font-black transition-all hover:bg-blue-700 shadow-lg shadow-blue-200 uppercase tracking-widest"
                                        >
                                            Applications
                                        </button>
                                        <ChevronRight className="h-4 w-4 text-gray-300 group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions / Tips */}
                    <div className="space-y-6 animate-slideUp" style={{ animationDelay: '0.2s' }}>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                                Hiring Tips
                            </h3>
                            <ul className="space-y-4">
                                {[
                                    'Write clear and concise job descriptions',
                                    'Use relevant keywords for better matching',
                                    'Response time affects candidate interest',
                                    'Highlight company culture and benefits'
                                ].map((tip, i) => (
                                    <li key={i} className="flex items-start text-sm text-gray-500 font-medium">
                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1.5 mr-2 shrink-0"></span>
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Malpractice Alerts Sidebar Section */}
                        <div className="bg-gray-900 p-6 rounded-[2rem] border border-gray-800 shadow-2xl overflow-hidden relative group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-bl-[3rem] -mr-4 -mt-4 transition-all group-hover:bg-red-500/20"></div>

                            <div className="flex items-center justify-between mb-6 relative z-10">
                                <h3 className="text-white font-black flex items-center gap-3">
                                    <ShieldAlert className="h-5 w-5 text-red-500" />
                                    AI Proctor Alerts
                                </h3>
                                <div className="px-2 py-0.5 bg-red-500/20 text-red-500 rounded text-[8px] font-black uppercase tracking-widest border border-red-500/50">
                                    Live Monitoring
                                </div>
                            </div>

                            {malpracticeAlerts.length === 0 ? (
                                <div className="py-8 text-center bg-gray-950/50 rounded-2xl border border-gray-800 border-dashed">
                                    <Shield className="h-8 w-8 text-gray-800 mx-auto mb-3 opacity-50" />
                                    <p className="text-gray-700 text-[10px] font-black uppercase tracking-widest leading-relaxed">System Status:<br /><span className="text-emerald-500">No Malpractice Detected</span></p>
                                </div>
                            ) : (
                                <div className="space-y-3 relative z-10">
                                    {malpracticeAlerts.map((alert) => (
                                        <div
                                            key={alert._id}
                                            onClick={() => navigate(`/company/application/${alert.applicationId}`)}
                                            className="bg-gray-850/80 hover:bg-gray-800 p-4 rounded-2xl border border-gray-800 group/alert cursor-pointer transition-all hover:scale-[1.02]"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="text-xs font-black text-gray-100 group-hover/alert:text-white">{alert.candidateName}</h4>
                                                <span className="text-[9px] font-mono text-gray-600 group-hover/alert:text-gray-400">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter mb-2">{alert.jobTitle} • {alert.round}</p>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-1.5">
                                                    <span className={`h-1.5 w-1.5 rounded-full ${alert.eventType === 'Tab Switch' ? 'bg-orange-500' : 'bg-red-500'
                                                        } animate-pulse`}></span>
                                                    <span className="text-[10px] font-black text-orange-500 uppercase">{alert.eventType}</span>
                                                </div>
                                                <div className="px-2 py-0.5 bg-gray-900 rounded text-[8px] font-black text-white border border-gray-700">
                                                    SCO: {alert.integrityScore}%
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => navigate('/company/malpractice-alerts')}
                                        className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-gray-400 font-black text-[9px] rounded-xl transition-all uppercase tracking-widest flex items-center justify-center gap-2 group/btn"
                                    >
                                        View Security Center
                                        <ChevronRight className="h-3 w-3 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <PostJobModal
                isOpen={isPostModalOpen}
                onClose={() => {
                    setIsPostModalOpen(false);
                    setIsEditMode(false);
                    setSelectedJob(null);
                }}
                onJobCreated={fetchCompanyData}
                isEdit={isEditMode}
                jobToEdit={selectedJob}
            />

            {/* Edit Modal for existing jobs */}
            <EditJobModal
                isOpen={!!editingJob}
                job={editingJob}
                onClose={() => setEditingJob(null)}
                onSaveSuccess={() => {
                    fetchCompanyData();
                }}
            />
        </div>
    );
};

export default CompanyDashboard;
