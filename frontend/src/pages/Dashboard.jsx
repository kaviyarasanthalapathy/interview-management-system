import React, { useState, useEffect } from 'react';
import ResumeUpload from '../components/ResumeUpload';
import ProfileView from '../components/ProfileView';
import JobDetailsModal from '../components/JobDetailsModal';
import ApplicationForm from '../components/ApplicationForm';
import EligibilityVerificationModal from '../components/EligibilityVerificationModal';
import ApplicationStatus from '../components/ApplicationStatus';
import { FileText, Eye, TrendingUp, Star, MapPin, DollarSign, UploadCloud, ArrowRight, ArrowLeft, CheckCircle, Clock, Briefcase, Send, Search as SearchIcon, Filter, X, AlertCircle, Ban } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';
import { checkEligibility } from '../utils/checkEligibility';

// ── Skill Match Pie Chart ──────────────────────────────────────────────────────
const SkillPieChart = ({ matchPercentage, size = 72 }) => {
    const r = (size / 2) - 6;
    const circ = 2 * Math.PI * r;
    const filled = (matchPercentage / 100) * circ;
    const color = matchPercentage >= 75 ? '#22c55e' : matchPercentage >= 50 ? '#f59e0b' : '#ef4444';
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f5f9" strokeWidth="8" />
            <circle
                cx={size / 2} cy={size / 2} r={r}
                fill="none" stroke={color} strokeWidth="8"
                strokeDasharray={`${filled} ${circ}`}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: 'stroke-dasharray 0.6s ease' }}
            />
            <text x={size / 2} y={size / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill={color}>
                {matchPercentage}%
            </text>
        </svg>
    );
};

// ── Hiring Status Badge ────────────────────────────────────────────────────────
const HiringBadge = ({ status }) => {
    if (status === 'ACTIVE') return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-100 text-green-700 border border-green-200">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>Actively Hiring
        </span>
    );
    if (status === 'INACTIVE') return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-yellow-100 text-yellow-700 border border-yellow-200">
            <AlertCircle className="h-3 w-3" />Hiring Paused
        </span>
    );
    return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-gray-100 text-gray-500 border border-gray-200">
            <Ban className="h-3 w-3" />Position Filled
        </span>
    );
};

// --- Session cache helpers ---
const readCache = (key) => {
    try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
};
const writeCache = (key, val) => {
    try { sessionStorage.setItem(key, JSON.stringify(val)); } catch { }
};

const Dashboard = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Priority: location.state (fresh upload) → sessionStorage (navigation back) → null
    const locState = location.state;
    const cachedAnalysis = readCache('dash_latestAnalysis');
    const cachedMatches = readCache('dash_jobMatches');
    const cachedSuggestions = readCache('dash_roleSuggestions');

    const hasCachedData = !!(locState?.resume || cachedAnalysis);
    const [resumes, setResumes] = useState([]);
    const [latestAnalysis, setLatestAnalysis] = useState(locState?.resume || cachedAnalysis || null);
    const [jobMatches, setJobMatches] = useState(locState?.jobMatches || cachedMatches || []);
    // If we already have cached data, don't show the loading spinner - render immediately
    const [loading, setLoading] = useState(!hasCachedData);
    const [hasToken, setHasToken] = useState(!!localStorage.getItem('token'));
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [selectedResumeId, setSelectedResumeId] = useState(null);
    const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);

    // New State for Application
    const [showApplicationForm, setShowApplicationForm] = useState(false);
    const [showEligibilityModal, setShowEligibilityModal] = useState(false);
    const [applicationJob, setApplicationJob] = useState(null);
    const [showApplications, setShowApplications] = useState(false);

    // Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [userApplications, setUserApplications] = useState([]);

    const [activeTab, setActiveTab] = useState('suggestions');
    const [roleSuggestions, setRoleSuggestions] = useState(locState?.roleSuggestions || cachedSuggestions || []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const headers = { Authorization: `Bearer ${token}` };

            const [resumesRes, jobsRes, appsRes] = await Promise.all([
                axios.get('/resumes/user', { headers }).catch(() => ({ data: [] })),
                axios.get('/jobs', { headers }).catch(() => ({ data: [] })),
                axios.get('/applications/my-applications', { headers }).catch(() => ({ data: [] }))
            ]);

            setResumes(resumesRes.data);
            let latest = null;
            if (resumesRes.data.length > 0) {
                const sorted = resumesRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));
                latest = sorted[0];
                setLatestAnalysis(latest);
                writeCache('dash_latestAnalysis', latest); // persist
            }

            // Calculate active hiring jobs
            const candidateSkills = latest?.analysisResults?.skills || [];
            const rawText = latest?.analysisResults?.extractedText || '';

            const hiringJobs = jobsRes.data.map(job => {
                const jobSkills = job.requiredSkills || [];
                const candidateSkillsNormalized = latest?.analysisResults?.normalizedSkills || latest?.analysisResults?.skills || [];
                const candidateSkillsLower = candidateSkillsNormalized.map(s => s.toLowerCase().trim());

                const matchedSkills = jobSkills.filter(js => {
                    const normJs = js.toLowerCase().trim();
                    return candidateSkillsLower.includes(normJs);
                });

                const missingSkills = jobSkills.filter(js => {
                    const normJs = js.toLowerCase().trim();
                    return !candidateSkillsLower.includes(normJs);
                });

                const matchPercentage = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;

                return { ...job, matchPercentage, matchedSkills, missingSkills };
            })
                .filter(j => j.isActive && (j.hiringStatus === 'ACTIVE' || j.status === 'Active'))
                .sort((a, b) => b.matchPercentage - a.matchPercentage);

            setJobMatches(hiringJobs);
            writeCache('dash_jobMatches', hiringJobs); // persist

            if (latest?.analysisResults?.roleSuggestions) {
                setRoleSuggestions(latest.analysisResults.roleSuggestions);
                writeCache('dash_roleSuggestions', latest.analysisResults.roleSuggestions); // persist
            }

            setUserApplications(appsRes.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching dashboard data:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (hasToken) {
            fetchData();
        } else {
            setLoading(false);
        }
        // Only re-run when token state changes, NOT on location changes
        // (location change would wipe out data when navigating back)
    }, [hasToken]);

    useEffect(() => {
        let result = activeTab === 'suggestions' ? roleSuggestions : jobMatches;

        if (selectedCategory) {
            result = result.filter(job => job.category === selectedCategory);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(job =>
                (job.title?.toLowerCase().includes(query) || job.role?.toLowerCase().includes(query)) ||
                (job.description?.toLowerCase().includes(query)) ||
                (job.requiredSkills?.some(skill => skill.toLowerCase().includes(query)))
            );
        }

        setFilteredJobs(result);
    }, [searchQuery, selectedCategory, jobMatches, roleSuggestions, activeTab]);

    const handleUploadSuccess = (data) => {
        setLatestAnalysis(data.resume);
        setJobMatches(data.jobMatches);
        setRoleSuggestions(data.roleSuggestions);
        // Persist newly uploaded data to session cache
        writeCache('dash_latestAnalysis', data.resume);
        writeCache('dash_jobMatches', data.jobMatches);
        writeCache('dash_roleSuggestions', data.roleSuggestions);
        setActiveTab('suggestions');
        if (hasToken) {
            fetchData();
        }
    };

    const handleViewResume = (resumeId) => {
        setSelectedResumeId(resumeId);
        setShowProfileModal(true);
    };

    const handleViewJobDetails = (job) => {
        setSelectedJob(job);
        setShowJobDetailsModal(true);
    };

    const handleApplyJob = (job) => {
        setSelectedJob(job);
        setShowJobDetailsModal(true);
    };

    const handleApplicationSuccess = () => {
        fetchData(); // Refresh list to show 'Already Applied'
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    if (!latestAnalysis && resumes.length === 0) {
        return (
            <div className="min-h-screen pt-10 flex flex-col items-center justify-center bg-gradient-to-br from-white to-blue-50/30 px-4">
                <div className="max-w-xl w-full text-center space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
                            Ready to find your <span className="text-blue-600">Dream Job?</span>
                        </h1>
                        <p className="text-lg text-gray-600">Upload your resume to get an instant AI analysis and discover matching job opportunities.</p>
                    </div>
                    <div className="transform hover:scale-[1.02] transition-transform duration-300">
                        <ResumeUpload onUploadSuccess={handleUploadSuccess} />
                    </div>
                    <div className="flex items-center justify-center space-x-8 text-gray-400">
                        <div className="flex flex-col items-center">
                            <CheckCircle className="h-6 w-6 mb-1" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Fast Analysis</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <Star className="h-6 w-6 mb-1" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Skill Matching</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <TrendingUp className="h-6 w-6 mb-1" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Smart Scores</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
            <div className="max-w-7xl mx-auto">
                <button
                    onClick={() => navigate('/')}
                    className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors font-semibold group"
                >
                    <div className="p-2 rounded-xl bg-white border border-gray-200 group-hover:border-blue-300 group-hover:bg-blue-50 transition-all shadow-sm">
                        <ArrowLeft className="h-5 w-5" />
                    </div>
                    <span className="text-sm">Back to Home</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8 space-y-8">
                        {/* Summary Header */}
                        {latestAnalysis && (
                            <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm animate-fadeIn">
                                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-20 w-20 rounded-3xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-200">
                                            <FileText className="h-10 w-10" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 leading-tight truncate max-w-xs">{latestAnalysis.fileName}</h2>
                                            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Analysis Complete</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Top Skills</p>
                                            <div className="flex gap-1 justify-end">
                                                {latestAnalysis.analysisResults?.skills?.slice(0, 3).map((s, i) => (
                                                    <span key={i} className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-lg border border-blue-100 uppercase">{s}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="h-10 w-[1px] bg-gray-100 mx-2"></div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Score</p>
                                            <p className="text-2xl font-black text-blue-600">{latestAnalysis.analysisResults?.overallScore}%</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Custom Tabs */}
                        <div className="flex p-1.5 bg-gray-200/50 backdrop-blur-sm rounded-2xl w-fit mx-auto md:mx-0 shadow-inner">
                            <button
                                onClick={() => setActiveTab('suggestions')}
                                className={`px-8 py-3 rounded-[14px] text-xs font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-2 ${activeTab === 'suggestions'
                                    ? 'bg-white text-blue-600 shadow-lg transform scale-105'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                                    }`}
                            >
                                <TrendingUp className={`h-4 w-4 ${activeTab === 'suggestions' ? 'text-blue-600' : 'text-gray-400'}`} />
                                Job Role Suggestions
                            </button>
                            <button
                                onClick={() => setActiveTab('hiring')}
                                className={`px-8 py-3 rounded-[14px] text-xs font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-2 ${activeTab === 'hiring'
                                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-200 transform scale-105'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                                    }`}
                            >
                                <Briefcase className={`h-4 w-4 ${activeTab === 'hiring' ? 'text-white' : 'text-gray-400'}`} />
                                Hiring Jobs
                            </button>
                        </div>

                        {/* Results list */}
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-2">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                                        {activeTab === 'suggestions' ? 'Recommended Roles' : 'Actively Hiring Positions'}
                                    </h2>
                                    <p className="text-sm text-gray-400 font-medium">
                                        {activeTab === 'suggestions'
                                            ? 'Potential career paths based on your skill set.'
                                            : 'Direct openings from companies looking for your skills.'}
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                    <div className="relative">
                                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <select
                                            value={selectedCategory}
                                            onChange={(e) => setSelectedCategory(e.target.value)}
                                            className="appearance-none pl-11 pr-10 py-3 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm font-bold shadow-sm cursor-pointer min-w-[180px]"
                                        >
                                            <option value="">All Categories</option>
                                            <option value="Software Development">Development</option>
                                            <option value="Data & AI">Data & AI</option>
                                            <option value="Cybersecurity">Cybersecurity</option>
                                            <option value="Cloud & DevOps">Cloud & DevOps</option>
                                            <option value="UI/UX & Design">UI/UX & Design</option>
                                        </select>
                                    </div>
                                    <div className="relative w-full sm:w-64">
                                        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-gray-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm font-bold shadow-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {filteredJobs.length === 0 ? (
                                <div className="bg-white rounded-[3rem] p-20 text-center border border-gray-100 shadow-sm">
                                    <div className="h-20 w-20 bg-gray-50 text-gray-300 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                        <SearchIcon className="h-10 w-10" />
                                    </div>
                                    <h3 className="text-xl font-black text-gray-900 mb-2">No {activeTab} found</h3>
                                    <p className="text-gray-400 font-medium">Try a different search or upload a more detailed resume.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-6">
                                    {filteredJobs.map((job, idx) => {
                                        const isSuggestion = activeTab === 'suggestions';
                                        const alreadyApplied = !isSuggestion && userApplications.some(app => app.jobId?._id === job._id || app.jobId === job._id);
                                        const { isEligible, reason } = !isSuggestion ? checkEligibility(job, latestAnalysis) : { isEligible: true };
                                        const canApply = !isSuggestion && job.hiringStatus === 'ACTIVE';
                                        const isMatchTooLow = job.matchPercentage < 50;

                                        return (
                                            <div key={idx} className={`bg-white border rounded-[2.5rem] p-8 transition-all duration-300 ${isSuggestion
                                                ? 'border-gray-100 hover:shadow-xl'
                                                : 'border-blue-100 shadow-lg shadow-blue-500/5 ring-1 ring-blue-50 hover:shadow-2xl hover:border-blue-300'
                                                }`}>
                                                <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex flex-wrap items-center gap-3 mb-4">
                                                            {isSuggestion ? (
                                                                <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[10px] font-black rounded-lg uppercase tracking-widest border border-gray-200">Role Insight</span>
                                                            ) : (
                                                                <HiringBadge status={job.hiringStatus} />
                                                            )}
                                                            {job.category && (
                                                                <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-lg border border-blue-100 uppercase tracking-widest">{job.category}</span>
                                                            )}
                                                        </div>
                                                        <h4 className="text-2xl font-black text-gray-900 mb-2 truncate break-words">{job.title || job.role}</h4>
                                                        {!isSuggestion && (
                                                            <p className="text-sm font-black text-blue-600 mb-4">{job.company}</p>
                                                        )}
                                                        <div className="flex flex-wrap items-center gap-4">
                                                            <span className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                                <MapPin className="h-3.5 w-3.5 mr-1.5 text-blue-400" />{job.location || 'Remote Available'}
                                                            </span>
                                                            {job.salary && (
                                                                <span className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                                    <DollarSign className="h-3.5 w-3.5 mr-1.5 text-blue-400" />{job.salary}
                                                                </span>
                                                            )}
                                                            {job.experience && (
                                                                <span className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                                    <Briefcase className="h-3.5 w-3.5 mr-1.5 text-blue-400" />{job.experience}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-center gap-2 bg-gray-50/50 p-4 rounded-3xl border border-gray-100 shrink-0">
                                                        <SkillPieChart matchPercentage={job.matchPercentage} size={88} />
                                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Match Quality</span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                                    <div className="bg-green-50/50 rounded-[2rem] p-6 border border-green-100">
                                                        <p className="text-[10px] font-black text-green-800 uppercase tracking-widest mb-4 flex items-center">
                                                            <CheckCircle className="h-4 w-4 mr-2" /> Matched Skills
                                                        </p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {job.matchedSkills?.length > 0 ? job.matchedSkills.map((s, i) => (
                                                                <span key={i} className="px-3 py-1.5 bg-white text-green-700 text-[10px] font-black rounded-xl border border-green-100 shadow-sm uppercase">{s}</span>
                                                            )) : <span className="text-[10px] text-gray-400 italic font-bold">No overlap yet</span>}
                                                        </div>
                                                    </div>
                                                    <div className="bg-red-50/30 rounded-[2rem] p-6 border border-red-100">
                                                        <p className="text-[10px] font-black text-red-800 uppercase tracking-widest mb-4 flex items-center">
                                                            <X className="h-4 w-4 mr-2" /> Missing Skills
                                                        </p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {job.missingSkills?.length > 0 ? job.missingSkills.map((s, i) => (
                                                                <span key={i} className="px-3 py-1.5 bg-white text-red-600 text-[10px] font-black rounded-xl border border-red-100 shadow-sm opacity-60 line-through uppercase">{s}</span>
                                                            )) : <span className="text-[10px] text-green-600 font-black">All requirements met! ✨</span>}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-gray-100">
                                                    <button
                                                        onClick={() => {
                                                            if (isSuggestion) {
                                                                const roleSlug = (job.title || job.role).toLowerCase().replace(/\s+/g, '-');
                                                                navigate(`/career-roadmap/${roleSlug}`);
                                                            } else {
                                                                handleViewJobDetails(job);
                                                            }
                                                        }}
                                                        className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] hover:text-blue-600 transition-all flex items-center gap-2 group"
                                                    >
                                                        {isSuggestion ? 'View Career Roadmap' : 'Full Job Specifications'}
                                                        <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1" />
                                                    </button>

                                                    {!isSuggestion && (
                                                        <div className="flex flex-col items-end gap-1">
                                                            {alreadyApplied ? (
                                                                <button disabled className="px-8 py-4 bg-green-100 text-green-700 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2">
                                                                    <CheckCircle className="h-4 w-4" /> Application Sent
                                                                </button>
                                                            ) : !canApply ? (
                                                                <HiringBadge status={job.hiringStatus} />
                                                            ) : isMatchTooLow ? (
                                                                <>
                                                                    <button disabled className="px-8 py-4 bg-gray-100 text-gray-400 rounded-2xl font-black text-xs uppercase tracking-widest cursor-not-allowed">Match Too Low</button>
                                                                    <span className="text-[9px] font-bold text-orange-500 mt-1 max-w-[150px] text-right">Min 50% match needed to apply</span>
                                                                </>
                                                            ) : !isEligible ? (
                                                                <>
                                                                    <button disabled className="px-8 py-4 bg-gray-100 text-gray-400 rounded-2xl font-black text-xs uppercase tracking-widest cursor-not-allowed">Not Eligible</button>
                                                                    <span className="text-[9px] font-bold text-red-500 mt-1 max-w-[150px] text-right">{reason}</span>
                                                                </>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleApplyJob(job)}
                                                                    className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-3"
                                                                >
                                                                    Apply Now
                                                                    <Send className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: History & Stats */}
                    <div className="lg:col-span-4 space-y-8">
                        {/* Application Status Section */}
                        <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm overflow-hidden">
                            <ApplicationStatus />
                        </div>

                        {/* Smaller Upload Corner */}
                        <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm group">
                            <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center">
                                <UploadCloud className="h-4 w-4 mr-2 text-blue-600" />
                                Profile Update
                            </h3>
                            <div className="transform transition-transform group-hover:scale-[1.01]">
                                <ResumeUpload onUploadSuccess={handleUploadSuccess} />
                            </div>
                        </div>

                        {/* Recent History Table */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h2 className="text-[10px] font-black text-gray-900 uppercase tracking-widest flex items-center">
                                    <Clock className="h-4 w-4 mr-2 text-blue-600" />
                                    Upload History
                                </h2>
                                <span className="text-[10px] font-black text-blue-600 bg-blue-100/50 px-2 py-0.5 rounded-full">{resumes.length}</span>
                            </div>

                            <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto">
                                {resumes.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <p className="text-gray-400 text-xs font-bold italic">No history found</p>
                                    </div>
                                ) : resumes.map((resume) => (
                                    <div key={resume._id} className="p-4 hover:bg-blue-50/30 transition-colors flex items-center justify-between group">
                                        <div className="flex items-center min-w-0">
                                            <div className="p-2.5 bg-white rounded-xl shadow-sm border border-gray-100 group-hover:border-blue-200 transition-colors">
                                                <FileText className="h-5 w-5 text-red-500" />
                                            </div>
                                            <div className="ml-3 truncate">
                                                <p className="text-xs font-bold text-gray-900 truncate tracking-tight">{resume.fileName}</p>
                                                <p className="text-[9px] text-gray-400 font-bold">{new Date(resume.date).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="text-right">
                                                <p className="text-xs font-black text-blue-600">{resume.analysisResults?.overallScore || 0}%</p>
                                            </div>
                                            <button
                                                onClick={() => handleViewResume(resume._id)}
                                                className="p-2 text-gray-300 hover:text-blue-600 transition-colors bg-gray-50 rounded-lg"
                                            >
                                                <Eye className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <ProfileView
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
            />

            {/* Job Details Modal */}
            <JobDetailsModal
                isOpen={showJobDetailsModal}
                onClose={() => setShowJobDetailsModal(false)}
                job={selectedJob}
                resume={latestAnalysis}
                onApply={() => {
                    setShowJobDetailsModal(false);
                    setApplicationJob(selectedJob);
                    setShowEligibilityModal(true);
                }}
            />

            <EligibilityVerificationModal
                isOpen={showEligibilityModal}
                onClose={() => setShowEligibilityModal(false)}
                job={applicationJob}
                resume={latestAnalysis}
                onProceed={() => {
                    setShowEligibilityModal(false);
                    setShowApplicationForm(true);
                }}
            />

            <ApplicationForm
                isOpen={showApplicationForm}
                onClose={() => setShowApplicationForm(false)}
                job={applicationJob}
                resume={latestAnalysis}
                onApplicationSuccess={handleApplicationSuccess}
            />
        </div>
    );
};

export default Dashboard;
