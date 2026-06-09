import React, { useState, useEffect } from 'react';
import { ShieldAlert, Monitor, ChevronRight, Search, Filter, AlertTriangle, Shield, Target, User, Calendar, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance';

const MalpracticeAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const navigate = useNavigate();

    const fetchAlerts = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/interviews/alerts');
            setAlerts(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching alerts:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const filteredAlerts = alerts.filter(alert => {
        const matchesSearch = alert.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            alert.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterType === 'All' ||
            (filterType === 'High Severity' && alert.hasMalpractice) ||
            (filterType === 'Warnings' && !alert.hasMalpractice);
        return matchesSearch && matchesFilter;
    });

    const eventTypes = ['All', 'High Severity', 'Warnings'];

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-red-600 rounded-xl shadow-lg shadow-red-200">
                                <ShieldAlert className="h-6 w-6 text-white" />
                            </div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">AI Proctoring Security Center</h1>
                        </div>
                        <p className="text-gray-500 font-medium ml-1">Monitor real-time candidate behavior and integrity scores across all active technical rounds.</p>
                    </div>

                    <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                        {eventTypes.map(type => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterType === type ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm mb-8 flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                        <input
                            type="text"
                            placeholder="Search by candidate name or job title..."
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500/20 font-medium text-gray-600"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="h-10 w-[1px] bg-gray-100"></div>
                    <div className="flex items-center gap-4 px-4 text-gray-400">
                        <Filter className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{filteredAlerts.length} Results</span>
                    </div>
                </div>

                {/* Alerts List */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[3rem] border border-gray-100">
                        <div className="h-12 w-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-400 font-bold italic">Analyzing behavior patterns...</p>
                    </div>
                ) : filteredAlerts.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-[3rem] border border-gray-100 shadow-sm">
                        <Shield className="h-16 w-16 text-emerald-100 mx-auto mb-6" />
                        <h3 className="text-xl font-black text-gray-900 mb-2">Maximum Integrity Confirmed</h3>
                        <p className="text-gray-400 font-medium">No behavioral anomalies detected for the current filters.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredAlerts.map((alert) => (
                            <div
                                key={alert._id}
                                className={`group bg-white p-6 rounded-[2.5rem] border transition-all hover:shadow-2xl hover:-translate-y-1 flex flex-col md:flex-row items-center gap-8 ${alert.hasMalpractice ? 'border-red-100 hover:border-red-200' : 'border-gray-100'
                                    }`}
                            >
                                {/* Left Section: Candidate Info */}
                                <div className="flex items-center gap-5 min-w-[280px]">
                                    <div className={`h-16 w-16 rounded-[1.5rem] flex items-center justify-center border-2 ${alert.hasMalpractice ? 'bg-red-50 border-red-100 text-red-600' : 'bg-gray-50 border-gray-100 text-gray-400'
                                        }`}>
                                        <User className="h-8 w-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{alert.candidateName}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{alert.jobTitle}</span>
                                            <span className="h-1 w-1 rounded-full bg-gray-300"></span>
                                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">{alert.round}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Center Section: Behavior Stats */}
                                <div className="flex-1 flex flex-wrap items-center gap-10">
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Behavior Integrity</p>
                                        <div className="flex items-center gap-3">
                                            <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-1000 ${alert.integrityScore >= 80 ? 'bg-emerald-500' :
                                                            alert.integrityScore >= 60 ? 'bg-orange-500' : 'bg-red-500'
                                                        }`}
                                                    style={{ width: `${alert.integrityScore}%` }}
                                                ></div>
                                            </div>
                                            <span className={`text-sm font-black ${alert.integrityScore >= 80 ? 'text-emerald-600' :
                                                    alert.integrityScore >= 60 ? 'text-orange-600' : 'text-red-600'
                                                }`}>{alert.integrityScore}%</span>
                                        </div>
                                    </div>

                                    <div className="h-10 w-[1px] bg-gray-100 hidden lg:block"></div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Alert Event</p>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${alert.eventType === 'Tab Switch' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                    alert.eventType === 'Copy Paste' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                        'bg-blue-50 text-blue-600 border-blue-100'
                                                }`}>
                                                {alert.eventType}
                                            </span>
                                            <span className="text-[10px] font-medium text-gray-500 ml-2">{alert.description}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Section: Actions */}
                                <div className="flex items-center gap-4">
                                    <div className="text-right hidden xl:block">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Logged At</p>
                                        <p className="text-xs font-bold text-gray-900 mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                                    </div>
                                    <button
                                        onClick={() => navigate(`/company/application/${alert.applicationId}`)}
                                        className="px-6 py-3 bg-gray-50 text-gray-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all border border-gray-100 shadow-sm flex items-center gap-2"
                                    >
                                        Review Profile
                                        <ChevronRight className="h-3 w-3" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Footer Insight */}
                <div className="mt-12 p-8 bg-blue-600 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 border border-blue-500 shadow-2xl shadow-blue-200 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110"></div>
                    <div className="relative z-10 flex items-center gap-6">
                        <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
                            <Monitor className="h-8 w-8" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black uppercase tracking-wider">Secure Assessment Protocol</h3>
                            <p className="text-blue-100 font-medium opacity-80">All results are automatically logged in the interview history for future reference and compliance audits.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MalpracticeAlerts;
