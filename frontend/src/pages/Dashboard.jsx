import React, { useState, useEffect } from 'react';
import ResumeUpload from '../components/ResumeUpload';
import ProfileView from '../components/ProfileView';
import JobDetailsModal from '../components/JobDetailsModal';
import { FileText, Eye, TrendingUp, Star, MapPin, DollarSign, UploadCloud, ArrowRight, ArrowLeft, CheckCircle, Clock, Briefcase } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';

const Dashboard = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [resumes, setResumes] = useState([]);
    const [latestAnalysis, setLatestAnalysis] = useState(location.state?.resume || null);
    const [jobMatches, setJobMatches] = useState(location.state?.jobMatches || []);
    const [loading, setLoading] = useState(true);
    const [hasToken, setHasToken] = useState(!!localStorage.getItem('token'));
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [selectedResumeId, setSelectedResumeId] = useState(null);
    const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);

    useEffect(() => {
        if (hasToken) {
            fetchData();
        } else {
            setLoading(false);
        }
    }, [hasToken, location]);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const headers = { Authorization: `Bearer ${token}` };

            const [resumesRes, jobsRes] = await Promise.all([
                axios.get('/resumes/user', { headers }).catch(() => ({ data: [] })),
                axios.get('/jobs', { headers }).catch(() => ({ data: [] }))
            ]);

            setResumes(resumesRes.data);
            setJobMatches(prev => prev.length > 0 ? prev : jobsRes.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching dashboard data:", err);
            setLoading(false);
        }
    };

    const handleUploadSuccess = (data) => {
        setLatestAnalysis(data.resume);
        setJobMatches(data.jobMatches);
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

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    // Initial State: Full Screen Upload Icon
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
                {/* Back Button */}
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

                    {/* Results Section */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* User Stats Card */}
                        <div data-profile-section className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 animate-fadeIn">
                            <div className="flex items-center space-x-4">
                                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-200">
                                    {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).name.charAt(0) : 'U'}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 leading-tight">Your Profile</h2>
                                    <p className="text-sm text-gray-500 font-medium">{localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : ''}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 w-full md:w-auto">
                                <div className="flex-1 bg-blue-50/50 p-4 rounded-2xl border border-blue-100 text-center min-w-[140px]">
                                    <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest opacity-60 mb-1">Uploaded</p>
                                    <p className="text-2xl font-black text-blue-600">{resumes.length}</p>
                                </div>
                                <div className="flex-1 bg-violet-50/50 p-4 rounded-2xl border border-violet-100 text-center min-w-[140px]">
                                    <p className="text-[10px] font-black text-violet-900 uppercase tracking-widest opacity-60 mb-1">Viewed</p>
                                    <p className="text-2xl font-black text-violet-600">{resumes.filter(r => r.status === 'Analyzed').length}</p>
                                </div>
                            </div>
                        </div>

                        {/* Analysis Header */}
                        {latestAnalysis && (
                            <div className="bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-blue-100 overflow-hidden animate-fadeIn">
                                <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <div className="p-2 bg-blue-600 rounded-lg text-white">
                                                <FileText className="h-6 w-6" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-gray-900 truncate max-w-md">{latestAnalysis.fileName}</h2>
                                        </div>
                                        <p className="text-gray-500 font-medium">Analysis completed successfully</p>
                                    </div>
                                    <div className="flex items-center space-x-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Overall Match</p>
                                            <p className="text-3xl font-black text-blue-600">{latestAnalysis.analysisResults?.overallScore}%</p>
                                        </div>
                                        <div className="h-12 w-[1px] bg-gray-200 mx-2"></div>
                                        <TrendingUp className="h-8 w-8 text-blue-500 opacity-50" />
                                    </div>
                                </div>

                                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-widest flex items-center">
                                            <Star className="h-4 w-4 mr-2 text-yellow-500 fill-yellow-500" />
                                            Extracted Skills
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {latestAnalysis.analysisResults?.skills?.map((skill, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs rounded-lg font-bold border border-blue-100 shadow-sm">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-widest flex items-center">
                                            <Briefcase className="h-4 w-4 mr-2 text-blue-500" />
                                            Career Summary
                                        </h3>
                                        <p className="text-gray-600 leading-relaxed text-sm bg-gray-50 p-4 rounded-xl border border-gray-100 italic">
                                            "{latestAnalysis.analysisResults?.summary}"
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Job Recommendations */}
                        {jobMatches.length > 0 && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between px-2">
                                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center">
                                        <Star className="h-6 w-6 mr-3 text-yellow-500 fill-yellow-500" />
                                        Advanced Career Matches
                                    </h2>
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Based on detailed skill analysis</span>
                                </div>
                                <div className="grid grid-cols-1 gap-8">
                                    {jobMatches.map((job, idx) => (
                                        <div key={idx} className="group bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:border-blue-200 transition-all duration-500 overflow-hidden">
                                            <div className="p-8">
                                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                                                    <div>
                                                        <h4 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors text-2xl tracking-tight">{job.title}</h4>
                                                        <div className="flex items-center mt-2 space-x-3">
                                                            <span className="text-blue-600 font-black text-xs tracking-widest uppercase bg-blue-50 px-3 py-1 rounded-lg">{job.company}</span>
                                                            <span className="text-gray-400 text-xs font-bold flex items-center">
                                                                <MapPin className="h-3 w-3 mr-1" /> {job.location}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="bg-gray-900 text-white px-6 py-3 rounded-2xl flex flex-col items-center justify-center min-w-[120px] shadow-xl shadow-blue-900/10">
                                                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Match</span>
                                                        <span className="text-2xl font-black">{job.matchPercentage}%</span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                                    {/* Matching Skills */}
                                                    <div className="space-y-4">
                                                        <h5 className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em] flex items-center bg-green-50 w-fit px-3 py-1 rounded-full border border-green-100">
                                                            <CheckCircle className="h-3 w-3 mr-2" /> Matching Skills
                                                        </h5>
                                                        <div className="flex flex-wrap gap-2">
                                                            {job.matchingSkills?.map((skill, i) => (
                                                                <span key={i} className="px-3 py-1.5 bg-gray-50 text-gray-700 text-[11px] rounded-xl font-bold border border-gray-100 shadow-sm transition-transform hover:scale-105">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Missing Skills */}
                                                    <div className="space-y-4">
                                                        <h5 className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] flex items-center bg-red-50 w-fit px-3 py-1 rounded-full border border-red-100">
                                                            <Briefcase className="h-3 w-3 mr-2" /> Growth Areas
                                                        </h5>
                                                        <div className="flex flex-wrap gap-2">
                                                            {job.missingSkills?.map((skill, i) => (
                                                                <span key={i} className="px-3 py-1.5 bg-white text-gray-400 text-[11px] rounded-xl font-bold border border-dashed border-gray-200">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Upskilling Resources */}
                                                {job.learningResources?.length > 0 && (
                                                    <div className="bg-blue-50/50 rounded-3xl p-6 border border-blue-100/50">
                                                        <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-4 opacity-60">Personalized Learning Roadmap</p>
                                                        <div className="flex flex-wrap gap-3">
                                                            {job.learningResources.map((res, i) => (
                                                                <a
                                                                    key={i}
                                                                    href={res.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center space-x-2 bg-white px-4 py-2 rounded-xl text-blue-700 text-xs font-black border border-blue-100 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm group/link"
                                                                >
                                                                    <span>Learn {res.skill}</span>
                                                                    <ArrowRight className="h-3 w-3 transform group-hover/link:translate-x-1 transition-transform" />
                                                                </a>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="p-4 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center px-8">
                                                <div className="flex items-center text-[10px] font-extrabold text-gray-400 tracking-tighter uppercase">
                                                    <Clock className="h-3 w-3 mr-2" /> Posted 2 days ago
                                                </div>
                                                <button
                                                    onClick={() => handleViewJobDetails(job)}
                                                    className="flex items-center font-black text-xs text-blue-600 hover:text-blue-800 transition-colors py-2 px-4 rounded-xl hover:bg-white tracking-widest uppercase"
                                                >
                                                    View Details <ArrowRight className="h-4 w-4 ml-2" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: History & Stats */}
                    <div className="lg:col-span-4 space-y-8">
                        {/* Smaller Upload Corner */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm overflow-hidden group">
                            <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center">
                                <UploadCloud className="h-4 w-4 mr-2 text-blue-600" />
                                Profile Update
                            </h3>
                            <div className="transform transition-transform group-hover:scale-[1.01]">
                                <ResumeUpload onUploadSuccess={handleUploadSuccess} />
                            </div>
                        </div>

                        {/* Recent History Table */}
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h2 className="text-[10px] font-black text-gray-900 uppercase tracking-widest flex items-center">
                                    <Clock className="h-4 w-4 mr-2 text-blue-600" />
                                    Upload History
                                </h2>
                                <span className="text-[10px] font-black text-blue-600 bg-blue-100/50 px-2 py-0.5 rounded-full">{resumes.length}</span>
                            </div>

                            <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
                                {resumes.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <p className="text-gray-400 text-xs font-bold italic">No history found</p>
                                    </div>
                                ) : resumes.map((resume) => (
                                    <div key={resume._id} className="p-4 hover:bg-blue-50/30 transition-colors flex items-center justify-between group">
                                        <div className="flex items-center min-w-0">
                                            <div className="p-2 bg-white rounded-xl shadow-sm border border-gray-100 group-hover:border-blue-200 transition-colors">
                                                <FileText className="h-4 w-4 text-red-500" />
                                            </div>
                                            <div className="ml-3 truncate">
                                                <p className="text-xs font-bold text-gray-900 truncate tracking-tight">{resume.fileName}</p>
                                                <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">{new Date(resume.date).toLocaleDateString()}</p>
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

            {/* Profile Modal */}
            <ProfileView
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
            />

            {/* Job Details Modal */}
            <JobDetailsModal
                isOpen={showJobDetailsModal}
                onClose={() => setShowJobDetailsModal(false)}
                job={selectedJob}
                resumeSkills={latestAnalysis?.analysisResults?.skills || []}
            />
        </div>
    );
};

export default Dashboard;
