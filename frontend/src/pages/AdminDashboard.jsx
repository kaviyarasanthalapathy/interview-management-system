import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from '../utils/axiosInstance';
import {
    Users, Briefcase, FileText, Trash2, BarChart2, Settings,
    Building2, AlertCircle, CheckCircle, XCircle, RefreshCw,
    ShieldOff, Shield, Power, PowerOff, ChevronDown, Search, Eye, Edit, Plus,
    LayoutDashboard, Menu, X, LogOut, User, Bell
} from 'lucide-react';
import EditJobModal from '../components/EditJobModal';
import RoleFormModal from '../components/RoleFormModal';

const TABS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'approvals', label: 'Approvals', icon: CheckCircle },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'resumes', label: 'Resumes', icon: FileText },
    { id: 'roles', label: 'Role Management', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
];

const StatusBadge = ({ status }) => {
    const map = {
        'Applied': 'bg-blue-100 text-blue-700',
        'Under Review': 'bg-yellow-100 text-yellow-700',
        'Shortlisted': 'bg-purple-100 text-purple-700',
        'Interviewing': 'bg-indigo-100 text-indigo-700',
        'Selected': 'bg-green-100 text-green-700',
        'Rejected': 'bg-red-100 text-red-700',
        'Active': 'bg-green-100 text-green-700',
        'Closed': 'bg-gray-100 text-gray-700',
        'Draft': 'bg-yellow-100 text-yellow-700',
    };
    return (
        <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase tracking-wider ${map[status] || 'bg-gray-100 text-gray-600'}`}>
            {status}
        </span>
    );
};

const StatCard = ({ label, value, icon: Icon, color, onClick }) => (
    <div
        onClick={onClick}
        className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center space-x-4 transition-all duration-300 ${onClick ? 'cursor-pointer hover:shadow-xl hover:-translate-y-1 active:scale-95' : ''}`}
    >
        <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-7 w-7" />
        </div>
        <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
            <p className="text-3xl font-black text-gray-900 mt-0.5">{value ?? '—'}</p>
        </div>
    </div>
);

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({});
    const [users, setUsers] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [pendingCompanies, setPendingCompanies] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [resumes, setResumes] = useState([]);
    const [roles, setRoles] = useState([]);
    const [settings, setSettings] = useState({ minSkillMatchPercent: 50, allowGuestApplications: false });
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState('');
    const [editingJob, setEditingJob] = useState(null);
    const [editingRole, setEditingRole] = useState(null);
    const [showRoleForm, setShowRoleForm] = useState(false);

    // Filters
    const [userFilter, setUserFilter] = useState(''); // '', 'active', 'blocked'
    const [companyFilter, setCompanyFilter] = useState(''); // '', 'active', 'blocked'
    const [jobFilter, setJobFilter] = useState(''); // '', 'Active', 'Closed'
    const [appFilter, setAppFilter] = useState('');

    // Search & Misc
    const [appSearch, setAppSearch] = useState('');
    const [jobSearch, setJobSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');
    const [settingsSaved, setSettingsSaved] = useState(false);
    const [userAppsModal, setUserAppsModal] = useState(null);
    const [userApps, setUserApps] = useState([]);

    const load = useCallback(async (tab) => {
        setLoading(true);
        try {
            if (tab === 'overview') {
                const r = await axios.get('/admin/stats');
                setStats(r.data);
            } else if (tab === 'users') {
                const r = await axios.get('/admin/users', { params: { status: userFilter || undefined } });
                setUsers(r.data);
            } else if (tab === 'companies') {
                const r = await axios.get('/admin/companies', { params: { status: companyFilter || undefined } });
                setCompanies(r.data);
            } else if (tab === 'approvals') {
                const r = await axios.get('/admin/companies');
                setPendingCompanies(r.data.filter(c => c.approvalStatus === 'PENDING'));
            } else if (tab === 'jobs') {
                const r = await axios.get('/admin/jobs', { params: { status: jobFilter || undefined } });
                setJobs(r.data);
            } else if (tab === 'applications') {
                const r = await axios.get('/admin/applications', { params: { status: appFilter || undefined } });
                setApplications(r.data);
            } else if (tab === 'resumes') {
                const r = await axios.get('/admin/resumes');
                setResumes(r.data);
            } else if (tab === 'roles') {
                const r = await axios.get('/admin/roles');
                setRoles(r.data);
            } else if (tab === 'settings') {
                const r = await axios.get('/admin/settings');
                setSettings(r.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [userFilter, companyFilter, jobFilter, appFilter]);

    useEffect(() => { load(activeTab); }, [activeTab, load]);

    const navigateToTab = (tabId, filterValue = '') => {
        if (tabId === 'users') setUserFilter(filterValue);
        if (tabId === 'companies') setCompanyFilter(filterValue);
        if (tabId === 'jobs') setJobFilter(filterValue);
        setActiveTab(tabId);
    };

    const action = async (fn, successMsg = 'Action completed successfully') => {
        setActionLoading('loading');
        try {
            await fn();
            if (successMsg) toast.success(successMsg);
        } catch (err) {
            console.error('Action error:', err);
            toast.error(err.response?.data?.msg || 'Error performing action');
        } finally {
            setActionLoading('');
        }
    };

    const handleDeleteUser = (id) => action(async () => {
        if (!window.confirm('Delete this user?')) return;
        await axios.delete(`/admin/users/${id}`);
        setUsers(prev => prev.filter(x => x._id !== id));
    }, 'User deleted successfully');

    const handleToggleBlock = (id, type) => action(async () => {
        const r = await axios.patch(`/admin/${type}/${id}/block`);
        if (type === 'users') setUsers(prev => prev.map(x => x._id === id ? { ...x, isBlocked: r.data.isBlocked } : x));
        else setCompanies(prev => prev.map(x => x._id === id ? { ...x, isBlocked: r.data.isBlocked } : x));
    }, `Status updated successfully`);

    const handleToggleActive = (id) => action(async () => {
        const r = await axios.patch(`/admin/users/${id}/active`);
        setUsers(prev => prev.map(x => x._id === id ? { ...x, isActive: r.data.isActive } : x));
    }, `Status updated successfully`);

    const handleDeleteCompany = (id) => action(async () => {
        if (!window.confirm('Delete this company and all their jobs?')) return;
        await axios.delete(`/admin/companies/${id}`);
        setCompanies(prev => prev.filter(x => x._id !== id));
        setPendingCompanies(prev => prev.filter(x => x._id !== id));
    }, 'Company deleted successfully');

    const handleCompanyApproval = (id, status) => action(async () => {
        let reason = '';
        if (status === 'REJECTED') {
            reason = window.prompt('Please provide a reason for rejection:');
            if (reason === null) return;
        }

        await axios.patch(`/admin/companies/${id}/approval`, { status, reason });
        setPendingCompanies(prev => prev.filter(x => x._id !== id));
    }, `Company ${status.toLowerCase()} successfully`);

    const handleDeleteJob = (id) => action(async () => {
        if (!window.confirm('Delete this job posting?')) return;
        await axios.delete(`/admin/jobs/${id}`);
        setJobs(prev => prev.filter(x => x._id !== id));
    }, 'Job deleted successfully');

    const handleToggleJobStatus = (id) => action(async () => {
        const r = await axios.patch(`/admin/jobs/${id}/status`);
        setJobs(prev => prev.map(x => x._id === id ? { ...x, status: r.data.status } : x));
        toast.success(`Job status changed to ${r.data.status}`);
    }, null);

    const handleToggleJobVisibility = (id, currentIsActive) => action(async () => {
        const actionText = currentIsActive ? 'deactivate' : 'activate';
        if (!window.confirm(`Are you sure you want to ${actionText} this job's visibility?`)) return;
        const r = await axios.patch(`/admin/jobs/${id}/toggle-visibility`);
        setJobs(prev => prev.map(x => x._id === id ? { ...x, isActive: r.data.isActive } : x));
    }, `Visibility updated successfully`);

    const handleAppStatusChange = async (id, status) => {
        await axios.patch(`/admin/applications/${id}/status`, { status });
        setApplications(a => a.map(x => x._id === id ? { ...x, status } : x));
    };

    const handleSettingsSave = async () => {
        await axios.put('/admin/settings', settings);
        setSettingsSaved(true);
        setTimeout(() => setSettingsSaved(false), 3000);
    };

    const handleDeleteRole = (id) => action(async () => {
        if (!window.confirm('Delete this role? This will stop it from appearing in future resume matching.')) return;
        await axios.delete(`/admin/roles/${id}`);
        setRoles(r => r.filter(x => x._id !== id));
    });

    const handleSaveRole = async (roleData) => {
        setLoading(true);
        try {
            if (editingRole) {
                const r = await axios.put(`/admin/roles/${editingRole._id}`, roleData);
                setRoles(prev => prev.map(x => x._id === editingRole._id ? r.data : x));
            } else {
                const r = await axios.post('/admin/roles', roleData);
                setRoles(prev => [r.data, ...prev]);
            }
            setShowRoleForm(false);
            setEditingRole(null);
        } catch (err) {
            alert(err.response?.data?.msg || 'Error saving role');
        } finally {
            setLoading(false);
        }
    };

    const handleViewUserApps = async (userId) => {
        const r = await axios.get(`/admin/users/${userId}/applications`);
        setUserApps(r.data);
        setUserAppsModal(userId);
    };

    const filteredJobs = jobs.filter(j =>
        !jobSearch || j.title?.toLowerCase().includes(jobSearch.toLowerCase()) ||
        j.company?.toLowerCase().includes(jobSearch.toLowerCase())
    );
    const filteredUsers = users.filter(u =>
        !userSearch || u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase())
    );
    const filteredApps = applications.filter(a =>
        !appSearch || a.applicantDetails?.name?.toLowerCase().includes(appSearch.toLowerCase()) ||
        a.jobId?.title?.toLowerCase().includes(appSearch.toLowerCase())
    );

    const APP_STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interviewing', 'Selected', 'Rejected'];

    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex overflow-hidden">
            {/* Sidebar Overlay for Mobile */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="h-full flex flex-col">
                    {/* Sidebar Header */}
                    <div className="h-16 flex items-center px-6 border-b border-gray-100">
                        <div className="bg-blue-600 p-1.5 rounded-lg">
                            <FileText className="h-5 w-5 text-white" />
                        </div>
                        <span className="ml-3 text-lg font-bold text-gray-900">AdminPanel</span>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveTab(tab.id);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className={`w-full flex items-center px-4 py-3 text-sm font-bold rounded-xl transition-all ${isActive
                                        ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
                                        }`}
                                >
                                    <Icon className={`h-5 w-5 mr-3 transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                                    {tab.label}
                                    {tab.id === 'approvals' && stats.pendingApprovals > 0 && (
                                        <span className="ml-auto bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full ring-2 ring-white">
                                            {stats.pendingApprovals}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="p-4 border-t border-gray-100">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        >
                            <LogOut className="h-5 w-5 mr-3" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* Minimal Topbar */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8">
                    <div className="flex items-center">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2 -ml-2 text-gray-500 rounded-lg hover:bg-gray-100 lg:hidden"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <h1 className="ml-2 lg:ml-0 text-lg font-black text-gray-900 tracking-tight">
                            {TABS.find(t => t.id === activeTab)?.label}
                        </h1>
                    </div>

                    <div className="flex items-center space-x-3">
                        <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors relative">
                            <Bell className="h-5 w-5" />
                            {stats.pendingApprovals > 0 && (
                                <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                            )}
                        </button>
                        <div className="h-8 border-l border-gray-200 mx-2 hidden sm:block"></div>
                        <div className="flex items-center space-x-3 pl-2 group cursor-pointer">
                            <div className="hidden sm:block text-right">
                                <p className="text-xs font-black text-gray-900 leading-none">{user?.name || 'Administrator'}</p>
                                <p className="text-[10px] font-bold text-gray-500 mt-1 uppercase tracking-tighter">System Admin</p>
                            </div>
                            <div className="h-9 w-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-black text-sm shadow-md ring-2 ring-white transition-transform group-hover:scale-110">
                                {user?.name?.[0]?.toUpperCase() || 'A'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto bg-gray-50/50 p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn">

                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
                                <p className="text-sm font-bold text-gray-400 animate-pulse">Synchronizing Data...</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-200/60 overflow-hidden">

                                {/* ── OVERVIEW ── */}
                                {activeTab === 'overview' && (
                                    <div className="p-8 space-y-6">
                                        <h2 className="text-xl font-black text-gray-900">System Overview</h2>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <StatCard label="Total Users" value={stats.users} icon={Users} color="bg-blue-100 text-blue-600" onClick={() => navigateToTab('users')} />
                                            <StatCard label="Companies" value={stats.companies} icon={Building2} color="bg-purple-100 text-purple-600" onClick={() => navigateToTab('companies')} />
                                            <StatCard label="Job Postings" value={stats.jobs} icon={Briefcase} color="bg-green-100 text-green-600" onClick={() => navigateToTab('jobs')} />
                                            <StatCard label="Applications" value={stats.applications} icon={FileText} color="bg-orange-100 text-orange-600" onClick={() => navigateToTab('applications')} />
                                            <StatCard label="Resumes" value={stats.resumes} icon={FileText} color="bg-cyan-100 text-cyan-600" onClick={() => navigateToTab('resumes')} />
                                            <StatCard label="IT Roles" value={stats.roles} icon={Shield} color="bg-indigo-100 text-indigo-600" onClick={() => navigateToTab('roles')} />
                                            <StatCard label="Pending Approvals" value={stats.pendingApprovals} icon={RefreshCw} color="bg-amber-100 text-amber-600" onClick={() => navigateToTab('approvals')} />
                                            <StatCard label="Blocked Users" value={stats.blockedUsers} icon={ShieldOff} color="bg-red-100 text-red-600" onClick={() => navigateToTab('users', 'blocked')} />
                                        </div>
                                    </div>
                                )}

                                {/* ── USERS ── */}
                                {activeTab === 'users' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
                                            <h2 className="text-xl font-black text-gray-900">User Management</h2>
                                            <div className="flex gap-3 flex-wrap items-center">
                                                <select value={userFilter} onChange={e => setUserFilter(e.target.value)} className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold outline-none focus:border-blue-400">
                                                    <option value="">All Users</option>
                                                    <option value="active">Active Only</option>
                                                    <option value="blocked">Blocked Only</option>
                                                </select>
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search users..." className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-medium outline-none focus:border-blue-400 transition-colors" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">Name</th>
                                                        <th className="px-6 py-3">Email</th>
                                                        <th className="px-6 py-3">Status</th>
                                                        <th className="px-6 py-3">Joined</th>
                                                        <th className="px-6 py-3 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {filteredUsers.map(user => (
                                                        <tr key={user._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4 text-sm font-bold text-gray-900">{user.name}</td>
                                                            <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex gap-1 flex-wrap">
                                                                    <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${user.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                                        {user.isBlocked ? 'Blocked' : 'Active'}
                                                                    </span>
                                                                    {!user.isActive && <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-gray-100 text-gray-500">Inactive</span>}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <button onClick={() => handleViewUserApps(user._id)} title="View Applications" className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                                                        <Eye className="h-4 w-4" />
                                                                    </button>
                                                                    <button onClick={() => handleToggleBlock(user._id, 'users')} title={user.isBlocked ? 'Unblock' : 'Block'} className={`p-1.5 rounded-lg transition-colors ${user.isBlocked ? 'text-green-500 hover:bg-green-50' : 'text-orange-500 hover:bg-orange-50'}`}>
                                                                        {user.isBlocked ? <Shield className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
                                                                    </button>
                                                                    <button onClick={() => handleToggleActive(user._id)} title={user.isActive ? 'Deactivate' : 'Activate'} className={`p-1.5 rounded-lg transition-colors ${user.isActive ? 'text-gray-500 hover:bg-gray-100' : 'text-green-500 hover:bg-green-50'}`}>
                                                                        {user.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                                                                    </button>
                                                                    <button onClick={() => handleDeleteUser(user._id)} title="Delete" className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {filteredUsers.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">No users found.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── COMPANIES ── */}
                                {activeTab === 'companies' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
                                            <h2 className="text-xl font-black text-gray-900">Company Management</h2>
                                            <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)} className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold outline-none focus:border-blue-400">
                                                <option value="">All Companies</option>
                                                <option value="active">Active Only</option>
                                                <option value="blocked">Blocked Only</option>
                                            </select>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">Company</th>
                                                        <th className="px-6 py-3">Email</th>
                                                        <th className="px-6 py-3">Jobs</th>
                                                        <th className="px-6 py-3">Status</th>
                                                        <th className="px-6 py-3">Joined</th>
                                                        <th className="px-6 py-3 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {companies.map(c => (
                                                        <tr key={c._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4 text-sm font-bold text-gray-900">{c.companyDetails?.companyName || c.name}</td>
                                                            <td className="px-6 py-4 text-sm text-gray-500">{c.email}</td>
                                                            <td className="px-6 py-4 text-sm font-bold text-indigo-600">{c.jobCount}</td>
                                                            <td className="px-6 py-4">
                                                                <span className={`px-2.5 py-1 text-[10px] font-black rounded-full ${c.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                                    {c.isBlocked ? 'Blocked' : 'Active'}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <button onClick={() => handleToggleBlock(c._id, 'companies')} title={c.isBlocked ? 'Unblock' : 'Block'} className={`p-1.5 rounded-lg transition-colors ${c.isBlocked ? 'text-green-500 hover:bg-green-50' : 'text-orange-500 hover:bg-orange-50'}`}>
                                                                        {c.isBlocked ? <Shield className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
                                                                    </button>
                                                                    <button onClick={() => handleDeleteCompany(c._id)} title="Delete Company" className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {companies.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">No companies found.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── APPROVALS ── */}
                                {activeTab === 'approvals' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
                                            <h2 className="text-xl font-black text-gray-900">Company Approvals</h2>
                                            <p className="text-xs text-gray-400 mt-0.5">Review and verify new company registrations</p>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">Company</th>
                                                        <th className="px-6 py-3">Industry</th>
                                                        <th className="px-6 py-3">Website</th>
                                                        <th className="px-6 py-3">Applied</th>
                                                        <th className="px-6 py-3 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {pendingCompanies.map(c => (
                                                        <tr key={c._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4">
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-bold text-gray-900">{c.companyDetails?.companyName || c.name}</span>
                                                                    <span className="text-[10px] text-gray-400">{c.email}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-600">{c.companyDetails?.industry || 'N/A'}</td>
                                                            <td className="px-6 py-4 text-sm font-medium text-blue-600">
                                                                {c.companyDetails?.website ? (
                                                                    <a href={c.companyDetails.website.startsWith('http') ? c.companyDetails.website : `https://${c.companyDetails.website}`} target="_blank" rel="noreferrer" className="hover:underline">
                                                                        {c.companyDetails.website}
                                                                    </a>
                                                                ) : 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4 text-right">
                                                                <div className="flex items-center justify-end gap-2">
                                                                    <button
                                                                        onClick={() => handleCompanyApproval(c._id, 'REJECTED')}
                                                                        className="px-4 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-black hover:bg-red-100 transition-colors"
                                                                    >
                                                                        Reject
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleCompanyApproval(c._id, 'APPROVED')}
                                                                        className="px-4 py-1.5 rounded-lg bg-green-50 text-green-600 text-xs font-black hover:bg-green-100 transition-colors"
                                                                    >
                                                                        Approve
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {pendingCompanies.length === 0 && (
                                                        <tr>
                                                            <td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm font-bold">
                                                                All companies are processed. No pending approvals.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── JOBS ── */}
                                {activeTab === 'jobs' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
                                            <h2 className="text-xl font-black text-gray-900">Job Management</h2>
                                            <div className="flex gap-3 flex-wrap items-center">
                                                <select value={jobFilter} onChange={e => setJobFilter(e.target.value)} className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold outline-none focus:border-blue-400 transition-colors">
                                                    <option value="">All Jobs</option>
                                                    <option value="Active">Active Only</option>
                                                    <option value="Closed">Closed Only</option>
                                                </select>
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input value={jobSearch} onChange={e => setJobSearch(e.target.value)} placeholder="Search jobs..." className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-medium outline-none focus:border-blue-400 transition-colors" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">Title</th>
                                                        <th className="px-6 py-3">Company</th>
                                                        <th className="px-6 py-3">Location</th>
                                                        <th className="px-6 py-3">Status</th>
                                                        <th className="px-6 py-3">Posted</th>
                                                        <th className="px-6 py-3 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {filteredJobs.map(job => (
                                                        <tr key={job._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4 text-sm font-bold text-gray-900">{job.title}</td>
                                                            <td className="px-6 py-4 text-sm text-gray-600">{job.company}</td>
                                                            <td className="px-6 py-4 text-sm text-gray-500">{job.location}</td>
                                                            <td className="px-6 py-4"><StatusBadge status={job.status} /></td>
                                                            <td className="px-6 py-4 text-sm text-gray-400">{new Date(job.date).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <button onClick={() => setEditingJob(job)} title="Edit Job" className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                                                        <Edit className="h-4 w-4" />
                                                                    </button>
                                                                    <button onClick={() => handleDeleteJob(job._id)} title="Delete Job" className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {filteredJobs.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">No jobs found.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── APPLICATIONS ── */}
                                {activeTab === 'applications' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
                                            <h2 className="text-xl font-black text-gray-900">Application Management</h2>
                                            <div className="flex gap-3 flex-wrap">
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input value={appSearch} onChange={e => setAppSearch(e.target.value)} placeholder="Search..." className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-medium outline-none focus:border-blue-400" />
                                                </div>
                                                <select value={appFilter} onChange={e => { setAppFilter(e.target.value); }} className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold outline-none focus:border-blue-400 appearance-none">
                                                    <option value="">All Statuses</option>
                                                    {APP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                                <button onClick={() => load('applications')} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors">Apply Filter</button>
                                            </div>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">Applicant</th>
                                                        <th className="px-6 py-3">Job</th>
                                                        <th className="px-6 py-3">Type</th>
                                                        <th className="px-6 py-3">Match</th>
                                                        <th className="px-6 py-3">Status</th>
                                                        <th className="px-6 py-3">Applied</th>
                                                        <th className="px-6 py-3 text-right">Force Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {filteredApps.map(app => (
                                                        <tr key={app._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4">
                                                                <p className="text-sm font-bold text-gray-900">{app.applicantDetails?.name}</p>
                                                                <p className="text-xs text-gray-400">{app.applicantDetails?.email}</p>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-700 font-medium">{app.jobId?.title || '—'}</td>
                                                            <td className="px-6 py-4">
                                                                {app.candidateType && (
                                                                    <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${app.candidateType === 'Fresher' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                                                        {app.candidateType}
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-bold text-indigo-600">{app.matchPercentage}%</td>
                                                            <td className="px-6 py-4"><StatusBadge status={app.status} /></td>
                                                            <td className="px-6 py-4 text-xs text-gray-400">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4 text-right">
                                                                <select
                                                                    value={app.status}
                                                                    onChange={e => handleAppStatusChange(app._id, e.target.value)}
                                                                    className="text-xs px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 font-bold outline-none focus:border-blue-400 appearance-none"
                                                                >
                                                                    {APP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                                                </select>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {filteredApps.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400 text-sm">No applications found.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── RESUMES ── */}
                                {activeTab === 'resumes' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100">
                                            <h2 className="text-xl font-black text-gray-900">Resume Records</h2>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">File Name</th>
                                                        <th className="px-6 py-3">Uploaded By</th>
                                                        <th className="px-6 py-3">Size</th>
                                                        <th className="px-6 py-3">Status</th>
                                                        <th className="px-6 py-3">Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {resumes.map(r => (
                                                        <tr key={r._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4 text-sm font-bold text-gray-900">{r.fileName}</td>
                                                            <td className="px-6 py-4">
                                                                <p className="text-sm font-bold text-gray-900">{r.userId?.name || 'Guest/Extracted'}</p>
                                                                <p className="text-xs text-gray-400">{r.userId?.email || r.analysisResults?.email || 'N/A'}</p>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-500">{(r.size / 1024).toFixed(1)} KB</td>
                                                            <td className="px-6 py-4">
                                                                <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${r.status === 'Analyzed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                                    {r.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-400">{new Date(r.date).toLocaleDateString()}</td>
                                                        </tr>
                                                    ))}
                                                    {resumes.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">No resumes found.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── ROLE MANAGEMENT ── */}
                                {activeTab === 'roles' && (
                                    <div>
                                        <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
                                            <div>
                                                <h2 className="text-xl font-black text-gray-900">IT Role Management</h2>
                                                <p className="text-xs text-gray-400 mt-0.5">Define master roles for AI resume matching</p>
                                            </div>
                                            <button
                                                onClick={() => { setEditingRole(null); setShowRoleForm(true); }}
                                                className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
                                            >
                                                <Plus className="h-4 w-4" /> Add New Role
                                            </button>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black">
                                                    <tr>
                                                        <th className="px-6 py-3">Role Name</th>
                                                        <th className="px-6 py-3">Category</th>
                                                        <th className="px-6 py-3">Skills</th>
                                                        <th className="px-6 py-3">Created</th>
                                                        <th className="px-6 py-3 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {roles.map(role => (
                                                        <tr key={role._id} className="hover:bg-gray-50/80 transition-colors">
                                                            <td className="px-6 py-4 text-sm font-bold text-gray-900">{role.roleName}</td>
                                                            <td className="px-6 py-4">
                                                                <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-indigo-50 text-indigo-700 uppercase tracking-wider border border-indigo-100">
                                                                    {role.category}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 max-w-xs">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {role.requiredSkills.slice(0, 5).map((s, i) => (
                                                                        <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[9px] font-bold rounded-lg border border-gray-200">{s}</span>
                                                                    ))}
                                                                    {role.requiredSkills.length > 5 && <span className="text-[9px] font-bold text-gray-400">+{role.requiredSkills.length - 5} more</span>}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-gray-400">{new Date(role.createdAt).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <button
                                                                        onClick={() => { setEditingRole(role); setShowRoleForm(true); }}
                                                                        title="Edit Role"
                                                                        className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                                    >
                                                                        <Edit className="h-4 w-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDeleteRole(role._id)}
                                                                        title="Delete Role"
                                                                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {roles.length === 0 && (
                                                        <tr>
                                                            <td colSpan={5} className="px-6 py-12 text-center">
                                                                <div className="inline-flex p-4 bg-gray-50 rounded-3xl mb-4">
                                                                    <Shield className="h-8 w-8 text-gray-300" />
                                                                </div>
                                                                <p className="text-gray-400 text-sm font-bold">No custom roles added yet.</p>
                                                                <p className="text-xs text-gray-300 mt-1">Starting adding roles to customize resume evaluation.</p>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ── SETTINGS ── */}
                                {activeTab === 'settings' && (
                                    <div className="p-8 max-w-xl">
                                        <h2 className="text-xl font-black text-gray-900 mb-6">System Settings</h2>
                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Minimum Skill Match % Required to Apply</label>
                                                <div className="flex items-center gap-4">
                                                    <input
                                                        type="number"
                                                        min="0" max="100"
                                                        value={settings.minSkillMatchPercent}
                                                        onChange={e => setSettings(s => ({ ...s, minSkillMatchPercent: Number(e.target.value) }))}
                                                        className="w-32 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-2xl font-black text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-200 transition-all text-center"
                                                    />
                                                    <span className="text-2xl font-black text-gray-400">%</span>
                                                </div>
                                                <p className="text-xs text-gray-400">Currently {settings.minSkillMatchPercent}% — candidates below this won't be able to apply.</p>
                                            </div>

                                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900">Allow Guest Applications</p>
                                                    <p className="text-xs text-gray-400 mt-0.5">Allow applications without logging in</p>
                                                </div>
                                                <button
                                                    onClick={() => setSettings(s => ({ ...s, allowGuestApplications: !s.allowGuestApplications }))}
                                                    className={`relative w-12 h-6 rounded-full transition-colors ${settings.allowGuestApplications ? 'bg-indigo-600' : 'bg-gray-300'}`}
                                                >
                                                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${settings.allowGuestApplications ? 'left-7' : 'left-1'}`} />
                                                </button>
                                            </div>

                                            <button
                                                onClick={handleSettingsSave}
                                                className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm transition-all shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2"
                                            >
                                                {settingsSaved ? <><CheckCircle className="h-5 w-5" /> Settings Saved!</> : 'Save Settings'}
                                            </button>
                                        </div>
                                    </div>
                                )}

                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* User Applications Modal */}
            {userAppsModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setUserAppsModal(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-auto p-8" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-black text-gray-900">User Application History</h3>
                            <button onClick={() => setUserAppsModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">✕</button>
                        </div>
                        {userApps.length === 0 ? (
                            <p className="text-gray-400 text-center py-8">No applications found for this user.</p>
                        ) : (
                            <div className="space-y-3">
                                {userApps.map(app => (
                                    <div key={app._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{app.jobId?.title || 'Unknown Job'}</p>
                                            <p className="text-xs text-gray-400">{app.jobId?.company} · {new Date(app.appliedAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold text-indigo-600">{app.matchPercentage}%</span>
                                            <StatusBadge status={app.status} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <EditJobModal
                isOpen={!!editingJob}
                job={editingJob}
                onClose={() => setEditingJob(null)}
                onSaveSuccess={(updatedJob) => {
                    setJobs(prev => prev.map(j => j._id === updatedJob._id ? updatedJob : j));
                    toast.success('Job details updated successfully');
                }}
            />

            <RoleFormModal
                isOpen={showRoleForm}
                onClose={() => { setShowRoleForm(false); setEditingRole(null); }}
                onSave={handleSaveRole}
                editingRole={editingRole}
            />
        </div>
    );
};

export default AdminDashboard;
