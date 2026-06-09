import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle,
    Clock,
    Globe,
    Layers,
    Rocket,
    Star,
    Wrench,
    TrendingUp,
    Zap,
    ChevronRight,
    PlayCircle
} from 'lucide-react';

const CareerRoadmap = () => {
    const { role } = useParams();
    const navigate = useNavigate();
    const [roadmap, setRoadmap] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRoadmap = async () => {
            try {
                if (!role) {
                    setError('No role specified.');
                    setLoading(false);
                    return;
                }
                setLoading(true);
                const response = await axios.get(`/career-roadmap/${encodeURIComponent(role)}`);
                setRoadmap(response.data);
                setError(null);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching roadmap:', err);
                setError(err.response?.data?.msg || 'Failed to load roadmap. Please try again later.');
                setLoading(false);
            }
        };

        fetchRoadmap();
        window.scrollTo(0, 0);
    }, [role]);

    if (loading) {
        return (
            <div className="min-h-screen pt-24 flex items-center justify-center bg-gray-50">
                <div className="text-center animate-pulse">
                    <div className="h-12 w-12 bg-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                        <Rocket className="h-6 w-6 text-white animate-bounce" />
                    </div>
                    <p className="text-gray-500 font-black uppercase tracking-widest text-xs">Generating your path...</p>
                </div>
            </div>
        );
    }

    if (error || !roadmap) {
        return (
            <div className="min-h-screen pt-24 px-4 bg-gray-50">
                <div className="max-w-2xl mx-auto text-center bg-white p-12 rounded-[2.5rem] border border-red-100 shadow-xl shadow-red-500/5">
                    <div className="h-20 w-20 bg-red-50 text-red-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                        <Layers className="h-10 w-10" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900 mb-2">Roadmap Not Found</h2>
                    <p className="text-gray-500 font-medium mb-8">{error || "We couldn't find a roadmap for this specific role yet."}</p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all hover:-translate-y-1 active:scale-95 flex items-center mx-auto gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
            <div className="max-w-5xl mx-auto">
                {/* Header Navigation */}
                <button
                    onClick={() => navigate('/dashboard')}
                    className="mb-8 flex items-center space-x-2 text-gray-500 hover:text-blue-600 transition-colors font-bold group"
                >
                    <div className="p-2 rounded-xl bg-white border border-gray-100 group-hover:border-blue-200 group-hover:bg-blue-50 transition-all shadow-sm">
                        <ArrowLeft className="h-5 w-5" />
                    </div>
                    <span className="text-sm">Return to Dashboard</span>
                </button>

                {/* Hero Section */}
                <div className="bg-white rounded-[3rem] p-10 md:p-16 border border-gray-100 shadow-xl shadow-blue-500/5 mb-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                        <Rocket className="h-64 w-64 rotate-12" />
                    </div>

                    <div className="relative z-10">
                        <span className="px-4 py-1.5 bg-blue-100 text-blue-600 text-[10px] font-black rounded-lg uppercase tracking-widest border border-blue-200 mb-6 inline-block">Career Roadmap</span>
                        <h1 className="text-4xl md:text-6xl font-black text-gray-900 leading-tight mb-6">
                            Mastering <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{String(roadmap.roleName || 'Expert')}</span>
                        </h1>
                        <p className="text-lg text-gray-500 font-medium max-w-2xl mb-10 leading-relaxed">
                            A step-by-step guide to becoming a world-class {String(roadmap.roleName || 'professional')}. Follow the path, master the tools, and land your dream role.
                        </p>

                        <div className="flex flex-wrap gap-8 pt-8 border-t border-gray-50">
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Required Skills</p>
                                <p className="text-2xl font-black text-gray-900">{Array.isArray(roadmap.requiredSkills) ? roadmap.requiredSkills.length : 0}</p>
                            </div>
                            <div className="h-12 w-px bg-gray-100"></div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Roadmap Steps</p>
                                <p className="text-2xl font-black text-gray-900">{Array.isArray(roadmap.roadmapSteps) ? roadmap.roadmapSteps.length : 0}</p>
                            </div>
                            <div className="h-12 w-px bg-gray-100"></div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Estimated Time</p>
                                <p className="text-2xl font-black text-gray-900">3-6 Months</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left Side: Steps */}
                    <div className="lg:col-span-8 space-y-12">
                        <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                            <TrendingUp className="h-6 w-6 text-blue-600" />
                            The Learning Path
                        </h2>

                        <div className="space-y-16 relative">
                            {/* Vertical Line Connector */}
                            <div className="absolute left-10 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-100 via-blue-200 to-transparent rounded-full opacity-50"></div>

                            {Array.isArray(roadmap.roadmapSteps) && roadmap.roadmapSteps.map((step, idx) => (
                                <div key={idx} className="relative pl-24 group">
                                    {/* Number Circle */}
                                    <div className="absolute left-0 top-0 h-20 w-20 bg-white border-4 border-blue-50 rounded-full flex items-center justify-center text-2xl font-black text-blue-600 shadow-xl group-hover:scale-110 group-hover:border-blue-500 transition-all z-10">
                                        {idx + 1}
                                    </div>

                                    <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-blue-500/5 group-hover:-translate-y-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{String(step?.step || '')}</p>
                                            <div className="flex gap-1">
                                                <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                                                <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                                                <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                                            </div>
                                        </div>
                                        <h3 className="text-2xl font-black text-gray-900 mb-4">{String(step?.title || '')}</h3>
                                        <p className="text-gray-500 font-medium mb-8 leading-relaxed">{String(step?.description || '')}</p>

                                        <div className="flex flex-wrap gap-2">
                                            {Array.isArray(step?.skills) && step.skills.map((skill, si) => {
                                                if (!skill) return null;
                                                const name = (typeof skill === 'object' && skill !== null) ? String(skill.name || '') : String(skill);
                                                const url = (typeof skill === 'object' && skill !== null) ? String(skill.url || '#') : `https://www.google.com/search?q=learn+${encodeURIComponent(name || '')}+official+documentation`;
                                                return (
                                                    <a
                                                        key={si}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-4 py-2 bg-gray-50 text-gray-700 text-xs font-black rounded-xl border border-gray-100 flex items-center gap-2 group/skill hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all cursor-pointer shadow-sm hover:shadow-md"
                                                    >
                                                        <CheckCircle className="h-3 w-3 text-blue-500 group-hover/skill:text-blue-100" />
                                                        {name}
                                                    </a>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Finale Milestone */}
                            <div className="relative pl-24 pt-4">
                                <div className="absolute left-0 top-0 h-20 w-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-xl shadow-green-500/20">
                                    <Rocket className="h-10 w-10 text-white" />
                                </div>
                                <div className="bg-green-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-green-600/20">
                                    <h3 className="text-3xl font-black mb-4">Job Ready!</h3>
                                    <p className="font-bold text-green-50/80 leading-relaxed mb-0">
                                        Complete these steps, build 2-3 quality portfolio projects, and you'll be ready to interview for {String(roadmap.roleName || 'this')} positions.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Extras */}
                    <div className="lg:col-span-4 space-y-8">
                        {/* Skill Tier Section */}
                        <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-8 flex items-center gap-2">
                                <Layers className="h-4 w-4 text-blue-600" />
                                Skill Progression
                            </h3>

                            <div className="space-y-8">
                                <div className="relative pl-4 border-l-2 border-green-200">
                                    <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-3 flex items-center justify-between">
                                        Beginner
                                        <Zap className="h-3 w-3" />
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {Array.isArray(roadmap.beginnerSkills) && roadmap.beginnerSkills.map((s, i) => (
                                            <a
                                                key={i}
                                                href={`https://www.google.com/search?q=learn+${encodeURIComponent(String(s || ''))}+official+documentation`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1.5 bg-green-50 text-green-700 text-[10px] font-black rounded-lg border border-green-100 hover:bg-green-600 hover:text-white transition-all cursor-pointer"
                                            >
                                                {String(s || '')}
                                            </a>
                                        ))}
                                    </div>
                                </div>

                                <div className="relative pl-4 border-l-2 border-orange-200">
                                    <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-3 flex items-center justify-between">
                                        Intermediate
                                        <Zap className="h-3 w-3" />
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {Array.isArray(roadmap.intermediateSkills) && roadmap.intermediateSkills.map((s, i) => (
                                            <a
                                                key={i}
                                                href={`https://www.google.com/search?q=learn+${encodeURIComponent(String(s || ''))}+official+documentation`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1.5 bg-orange-50 text-orange-700 text-[10px] font-black rounded-lg border border-orange-100 hover:bg-orange-600 hover:text-white transition-all cursor-pointer"
                                            >
                                                {String(s || '')}
                                            </a>
                                        ))}
                                    </div>
                                </div>

                                <div className="relative pl-4 border-l-2 border-purple-200">
                                    <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-3 flex items-center justify-between">
                                        Advanced
                                        <Zap className="h-3 w-3" />
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {Array.isArray(roadmap.advancedSkills) && roadmap.advancedSkills.map((s, i) => (
                                            <a
                                                key={i}
                                                href={`https://www.google.com/search?q=learn+${encodeURIComponent(String(s || ''))}+official+documentation`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1.5 bg-purple-50 text-purple-700 text-[10px] font-black rounded-lg border border-purple-100 hover:bg-purple-600 hover:text-white transition-all cursor-pointer"
                                            >
                                                {String(s || '')}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tools Section */}
                        <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-xl shadow-gray-900/10">
                            <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Globe className="h-4 w-4 text-blue-400" />
                                Recommended Tools
                            </h3>
                            <div className="space-y-4">
                                {Array.isArray(roadmap.recommendedTools) && roadmap.recommendedTools.map((tool, i) => (
                                    <a
                                        key={i}
                                        href={String(tool?.url || '#')}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 group hover:bg-white/20 hover:border-blue-500/50 transition-all cursor-pointer block"
                                    >
                                        <span className="font-bold flex items-center gap-3">
                                            <div className="h-2 w-2 rounded-full bg-blue-400 group-hover:bg-blue-300"></div>
                                            {String(tool?.name || 'Tool')}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black text-white/30 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Visit Official Site</span>
                                            <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Resources Preview */}
                        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-600/20">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
                                    <BookOpen className="h-6 w-6" />
                                </div>
                                <h3 className="text-xl font-black">Free Resources</h3>
                            </div>
                            <p className="text-blue-100 font-bold mb-8 text-sm leading-relaxed">
                                We've curated the best free courses and documentation to help you clear each milestone.
                            </p>
                            <div className="space-y-3">
                                <a
                                    href={String(roadmap.tutorialUrl || '#')}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full flex items-center justify-between px-6 py-4 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-800/20 hover:-translate-y-1 hover:shadow-blue-500/10 transition-all block text-center"
                                >
                                    Explore Tutorials
                                    <PlayCircle className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CareerRoadmap;
