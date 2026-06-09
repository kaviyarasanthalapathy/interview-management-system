import React, { useState, useEffect } from 'react';
import { Calendar, Video, Clock, User, Briefcase, ExternalLink, Search, Filter, ChevronRight, MapPin } from 'lucide-react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const InterviewTracker = () => {
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRound, setFilterRound] = useState('All');

    useEffect(() => {
        fetchInterviews();
    }, []);

    const fetchInterviews = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/interviews/scheduled');
            setInterviews(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching scheduled interviews:", err);
            toast.error("Failed to load scheduled interviews");
            setLoading(false);
        }
    };

    const filteredInterviews = interviews.filter(interview => {
        const matchesSearch =
            interview.applicationId.applicantDetails?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            interview.applicationId.jobId?.title?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRound = filterRound === 'All' || interview.round === filterRound;

        return matchesSearch && matchesRound;
    });

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-bold">Loading Interview Tracker...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 animate-fadeIn">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Interview Tracker</h1>
                        <p className="text-gray-500 font-bold mt-1">Manage and monitor all scheduled candidate interviews.</p>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by candidate or job title..."
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <select
                                className="pl-12 pr-8 py-3 bg-gray-50 rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm appearance-none cursor-pointer"
                                value={filterRound}
                                onChange={(e) => setFilterRound(e.target.value)}
                            >
                                <option value="All">All Rounds</option>
                                <option value="Round 1">Round 1</option>
                                <option value="Round 2">Round 2</option>
                                <option value="Round 3">Round 3</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Interview Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredInterviews.length > 0 ? (
                        filteredInterviews.map((interview) => (
                            <div key={interview._id} className="bg-white rounded-[2rem] border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-[3rem] -mr-6 -mt-6 transition-all group-hover:bg-blue-100"></div>

                                <div className="relative z-10 space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="px-3 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">
                                            {interview.round}
                                        </div>
                                        <div className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${interview.status === 'Scheduled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                            }`}>
                                            {interview.status}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">
                                            {interview.applicationId.applicantDetails?.name}
                                        </h3>
                                        <p className="text-gray-500 font-bold flex items-center mt-1">
                                            <Briefcase className="h-4 w-4 mr-2 text-blue-500" />
                                            {interview.applicationId.jobId?.title}
                                        </p>
                                    </div>

                                    <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                        <div className="flex items-center text-sm font-bold text-gray-700">
                                            <Calendar className="h-4 w-4 mr-3 text-indigo-500" />
                                            {new Date(interview.scheduledAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                        </div>
                                        <div className="flex items-center text-sm font-bold text-gray-700">
                                            <Clock className="h-4 w-4 mr-3 text-orange-500" />
                                            {new Date(interview.scheduledAt).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <a
                                            href={interview.videoLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full flex items-center justify-between px-5 py-3 bg-gray-900 text-white rounded-xl font-black text-xs hover:bg-black transition-all group/btn"
                                        >
                                            <div className="flex items-center">
                                                <Video className="h-4 w-4 mr-3" />
                                                JOIN MEETING
                                            </div>
                                            <ExternalLink className="h-4 w-4 opacity-50 group-hover/btn:opacity-100 transition-opacity" />
                                        </a>
                                    </div>

                                    <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            Created {new Date(interview.createdAt).toLocaleDateString()}
                                        </span>
                                        <button
                                            onClick={() => window.location.href = `/applications/${interview.applicationId._id}`}
                                            className="text-blue-600 font-black text-[10px] uppercase tracking-widest hover:underline flex items-center"
                                        >
                                            View Candidate
                                            <ChevronRight className="h-3 w-3 ml-1" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border border-dashed border-gray-200">
                            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-black text-gray-900">No matching interviews found</h3>
                            <p className="text-gray-500 font-bold mt-1">Try adjusting your filters or search terms.</p>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default InterviewTracker;
