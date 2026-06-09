import React from 'react';
import { X, TrendingUp, CheckCircle, Briefcase, MapPin, DollarSign, ArrowRight, Star, Info, Building2, Globe, Phone, Mail, User } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { checkEligibility } from '../utils/checkEligibility';
import axios from '../utils/axiosInstance';

const JobDetailsModal = ({ isOpen, onClose, job: initialJob, resume, onApply }) => {
    const [fullJob, setFullJob] = React.useState(null);

    React.useEffect(() => {
        const fetchFullJob = async () => {
            if (isOpen && initialJob?._id) {
                try {
                    const res = await axios.get(`/jobs/${initialJob._id}`);
                    setFullJob(res.data);
                } catch (err) {
                    console.error('Error fetching job details:', err);
                }
            }
        };
        fetchFullJob();
    }, [isOpen, initialJob?._id]);

    if (!isOpen || !initialJob) return null;

    // Use fullJob if available, otherwise fallback to initialJob (props)
    const displayJob = fullJob || initialJob;

    const requiredSkills = displayJob.requiredSkills || [];
    const resumeSkills = (resume?.analysisResults?.skills || []).map(s => s.toLowerCase().trim());

    const matchedSkills = requiredSkills.filter(skill => resumeSkills.includes(skill.toLowerCase().trim()));
    const missingSkills = requiredSkills.filter(skill => !resumeSkills.includes(skill.toLowerCase().trim()));
    const matchPercentage = requiredSkills.length > 0 ? Math.round((matchedSkills.length / requiredSkills.length) * 100) : 0;

    const skillData = [
        { name: 'Matched', value: matchedSkills.length, color: '#10B981' },
        { name: 'Missing', value: missingSkills.length, color: '#EF4444' }
    ].filter(d => d.value > 0);

    const company = displayJob.companyId?.companyDetails || {};
    const hrName = displayJob.companyId?.name || displayJob.company;
    const hrEmail = displayJob.companyId?.email || '';

    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden animate-slideUp relative flex flex-col">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white relative shrink-0">
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-xl transition-colors"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h2 className="text-3xl font-black mb-2">
                                    {displayJob.isSuggestion ? `🚀 Career Roadmap: ${displayJob.title || displayJob.role}` : displayJob.title}
                                </h2>
                                <div className="flex flex-wrap items-center gap-4 text-blue-100 mb-6">
                                    <span className="font-bold">{displayJob.company}</span>
                                    <span className="flex items-center">
                                        <MapPin className="h-4 w-4 mr-1" />
                                        {displayJob.location}
                                    </span>
                                    {displayJob.salary && (
                                        <span className="flex items-center">
                                            <DollarSign className="h-4 w-4 mr-1" />
                                            {displayJob.salary}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-3">
                                <div className="bg-white/20 backdrop-blur-sm px-6 py-4 rounded-2xl text-center min-w-[120px]">
                                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">Overall Match</p>
                                    <p className="text-4xl font-black">{matchPercentage}%</p>
                                </div>
                                {(() => {
                                    if (displayJob.isSuggestion) return null;
                                    const isHiringActive = displayJob.hiringStatus === 'ACTIVE';

                                    if (!isHiringActive) {
                                        return (
                                            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/20">
                                                Hiring Paused / Closed
                                            </div>
                                        );
                                    }

                                    return (
                                        <div className="bg-white/20 backdrop-blur-sm px-6 py-4 rounded-2xl text-center">
                                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Status</p>
                                            <p className="text-sm font-black uppercase tracking-widest">Actively Hiring</p>
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8 overflow-y-auto flex-1">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                            {/* Left Column: Job Details & Company Info */}
                            <div className="lg:col-span-12 space-y-10">

                                {/* 1. Job Description */}
                                <div className="space-y-4">
                                    <h3 className="text-xl font-black text-gray-900 flex items-center">
                                        <Info className="h-6 w-6 mr-3 text-blue-600" />
                                        Job Description
                                    </h3>
                                    <div className="bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100 text-gray-600 leading-relaxed font-medium">
                                        {displayJob.description || 'No description provided.'}
                                    </div>
                                </div>

                                {/* 2. Required Skills & Analysis */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <h3 className="text-xl font-black text-gray-900 flex items-center mb-6">
                                            <Star className="h-6 w-6 mr-3 text-blue-600" />
                                            Required Skills
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="bg-green-50/50 rounded-[2rem] p-6 border border-green-100">
                                                <p className="text-[10px] font-black text-green-800 uppercase tracking-widest mb-4 flex items-center">
                                                    <CheckCircle className="h-4 w-4 mr-2" /> Matching Skills
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {matchedSkills.length > 0 ? matchedSkills.map((s, i) => (
                                                        <span key={i} className="px-3 py-1.5 bg-white text-green-700 text-[10px] font-black rounded-xl border border-green-100 shadow-sm uppercase">{s}</span>
                                                    )) : <span className="text-[10px] text-gray-400 italic font-bold">No overlap yet</span>}
                                                </div>
                                            </div>
                                            <div className="bg-red-50/30 rounded-[2rem] p-6 border border-red-100">
                                                <p className="text-[10px] font-black text-red-800 uppercase tracking-widest mb-4 flex items-center">
                                                    <X className="h-4 w-4 mr-2" /> Missing Skills
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {missingSkills.length > 0 ? missingSkills.map((s, i) => (
                                                        <span key={i} className="px-3 py-1.5 bg-white text-red-600 text-[10px] font-black rounded-xl border border-red-100 shadow-sm opacity-60 line-through uppercase">{s}</span>
                                                    )) : <span className="text-[10px] text-green-600 font-black">All requirements met! ✨</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col items-center justify-center gap-4">
                                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest text-center">Match Score</p>
                                        <div className="relative flex justify-center items-center w-32 h-32">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={skillData}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={45}
                                                        outerRadius={60}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                        stroke="none"
                                                    >
                                                        {skillData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                                <span className={`text-2xl font-black ${matchPercentage >= 70 ? 'text-green-600' : 'text-orange-500'}`}>{matchPercentage}%</span>
                                            </div>
                                        </div>
                                        <div className="flex w-full items-center justify-center gap-6 mt-2 text-xs font-bold">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                                <span className="text-gray-600">Matched ({matchedSkills.length})</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                                <span className="text-gray-600">Missing ({missingSkills.length})</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Eligibility Criteria */}
                                <div className="space-y-4">
                                    <h3 className="text-xl font-black text-gray-900 flex items-center">
                                        <CheckCircle className="h-6 w-6 mr-3 text-blue-600" />
                                        Eligibility Criteria
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Education</p>
                                            <p className="font-bold text-gray-900">{displayJob.educationLevel || 'Not Specified'}</p>
                                        </div>
                                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Experience</p>
                                            <p className="font-bold text-gray-900">{displayJob.experience || 'Not Specified'}</p>
                                        </div>
                                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Work Mode</p>
                                            <p className="font-bold text-gray-900">{displayJob.workMode || 'On-site'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* 4. About Company Section */}
                                {!displayJob.isSuggestion && (
                                    <div className="space-y-4 pt-4">
                                        <h3 className="text-xl font-black text-gray-900 flex items-center">
                                            <Building2 className="h-6 w-6 mr-3 text-blue-600" />
                                            About Company
                                        </h3>
                                        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-blue-500/5 p-8 overflow-hidden relative group">
                                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                                                <Building2 className="h-32 w-32" />
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                                                {/* Left side: Basic info */}
                                                <div className="space-y-6">
                                                    <div>
                                                        <h4 className="text-2xl font-black text-gray-900 mb-1">{company.companyName || displayJob.company}</h4>
                                                        <div className="flex items-center text-blue-600 font-bold text-sm">
                                                            <Globe className="h-4 w-4 mr-2" />
                                                            <a href={company.website?.startsWith('http') ? company.website : `https://${company.website}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                                                {company.website || 'Visit Website'}
                                                            </a>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-4">
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 bg-gray-50 rounded-lg shrink-0">
                                                                <Briefcase className="h-4 w-4 text-gray-400" />
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Industry</p>
                                                                <p className="text-sm font-bold text-gray-700">{company.industry || displayJob.industry || 'Not Specified'}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 bg-gray-50 rounded-lg shrink-0">
                                                                <MapPin className="h-4 w-4 text-gray-400" />
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Location</p>
                                                                <p className="text-sm font-bold text-gray-700">{company.location || displayJob.location || 'Not Specified'}</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {company.description && (
                                                        <div className="pt-4 border-t border-gray-50">
                                                            <p className="text-sm text-gray-500 leading-relaxed italic line-clamp-4">
                                                                "{company.description}"
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Right side: Contact person */}
                                                <div className="bg-gray-50/50 rounded-[2rem] p-8 border border-gray-100 flex flex-col justify-center">
                                                    <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Recruitment Contact</h5>

                                                    <div className="space-y-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-blue-600">
                                                                <User className="h-6 w-6" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-black text-gray-900">{hrName}</p>
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase">HR / Recruiter</p>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-3">
                                                            <div className="flex items-center text-sm font-bold text-gray-600 gap-3">
                                                                <Mail className="h-4 w-4 text-blue-500" />
                                                                {hrEmail || 'Not provided'}
                                                            </div>
                                                            <div className="flex items-center text-sm font-bold text-gray-600 gap-3">
                                                                <Phone className="h-4 w-4 text-blue-500" />
                                                                {company.contactNumber || 'Not provided'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Apply Action Bar (Bottom) */}
                                {!displayJob.isSuggestion && (
                                    <div className="pt-8 border-t border-gray-100 flex flex-col items-center gap-4">
                                        {(() => {
                                            const { isEligible, reason } = checkEligibility(displayJob, resume);
                                            const isMatchTooLow = matchPercentage < 50;
                                            const isHiringActive = displayJob.hiringStatus === 'ACTIVE';
                                            const cantApply = isMatchTooLow || !isEligible || !isHiringActive;

                                            if (!isHiringActive) return null;

                                            return (
                                                <>
                                                    <button
                                                        onClick={() => {
                                                            onClose();
                                                            onApply();
                                                        }}
                                                        disabled={cantApply}
                                                        className={`w-full md:w-auto px-16 py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-2xl transition-all transform flex items-center justify-center gap-4 ${cantApply
                                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                            : 'bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-1 shadow-blue-500/25'
                                                            }`}
                                                    >
                                                        {cantApply ? 'Cannot Apply' : 'Proceed to Apply'}
                                                        <ArrowRight className="h-5 w-5" />
                                                    </button>
                                                    {cantApply && (
                                                        <div className="flex items-center gap-2 text-red-500 font-bold text-sm bg-red-50 px-6 py-2 rounded-xl border border-red-100">
                                                            <X className="h-4 w-4" />
                                                            {isMatchTooLow ? 'Minimum 50% match score required' : reason}
                                                        </div>
                                                    )}
                                                </>
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetailsModal;
