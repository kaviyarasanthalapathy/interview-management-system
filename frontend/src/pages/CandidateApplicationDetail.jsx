import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    ArrowLeft, Calendar, Clock, Video, ExternalLink,
    Briefcase, MapPin, DollarSign, CheckCircle, Info,
    MessageSquare, AlertCircle, ChevronRight, Award, XCircle, Bell, Target,
    ShieldCheck, Mic, Camera, Globe, Cpu, FileText, Layout, UserCheck, Timer,
    Monitor, Smartphone, AlertTriangle, X, Shield
} from 'lucide-react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const CandidateApplicationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isStarting, setIsStarting] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [systemCheck, setSystemCheck] = useState({
        camera: 'pending', // 'pending', 'success', 'error'
        mic: 'pending',
        internet: 'pending',
        device: 'pending'
    });

    const application = data?.application;
    const interviews = data?.interviews || [];

    // ── Source of truth: application.interviewFlow ──────────────────────────
    // All status/scheduling data lives here; Interview docs are only for token/assessment start.
    const interviewFlow = application?.interviewFlow || [];

    // Current active round from interviewFlow (first non-completed, non-failed, non-locked)
    const currentFlowRound = interviewFlow[application?.currentRoundIndex] || interviewFlow.find(r =>
        ['Pending', 'Scheduled', 'In Progress'].includes(r.status)
    );

    // Match the Interview doc (for token) to the current flow round
    const currentInterview = currentFlowRound
        ? interviews.find(i => i.round?.toLowerCase() === currentFlowRound.roundName?.toLowerCase() || i.round === `Round ${currentFlowRound.roundNumber}`)
        : interviews.find(i => ['Scheduled', 'Pending', 'In Progress'].includes(i.status));

    // For the legacy HR card — find first HR round that's scheduled in interviewFlow
    const hrFlowRound = interviewFlow.find(r => /\bhr\b/i.test(r.roundName) && r.status === 'Scheduled');
    const hrInterview = hrFlowRound
        ? { ...hrFlowRound, scheduledAt: hrFlowRound.scheduledAt, videoLink: hrFlowRound.videoLink, notes: hrFlowRound.notes }
        : interviews.find(i => i.round?.toLowerCase().includes('hr') && i.status === 'Scheduled');

    const offlineInterview = interviews.find(i => i.round?.toLowerCase().includes('offline') && i.status === 'Scheduled');
    const latestInterview = interviews[0];
    const isHRScheduled = hrFlowRound != null;
    const isOfflineScheduled = application?.interviewStage?.toLowerCase().includes('offline') && application?.interviewStage?.toLowerCase().includes('scheduled');

    // Debug log so we can verify data sync
    console.log('[CandidateDetail] interviewFlow:', interviewFlow.map(r => ({ name: r.roundName, status: r.status, scheduledAt: r.scheduledAt })));
    console.log('[CandidateDetail] currentFlowRound:', currentFlowRound?.roundName, '| appStatus:', application?.status);

    const getStageDisplay = (stage) => {
        if (!stage) return 'Assessment';
        if (stage.toLowerCase().includes('technical')) return 'Technical Round';
        if (stage.toLowerCase().includes('hr')) return 'HR Round';
        if (stage.toLowerCase().includes('offline')) return 'Offline Interview';
        if (stage.toLowerCase().includes('practical') || stage.toLowerCase().includes('scenario')) return 'Scenario Round';
        if (stage === 'Final Interview') return 'Final Interview';
        return stage;
    };

    useEffect(() => {
        if (showModal) {
            performSystemChecks();
        }
    }, [showModal]);

    const performSystemChecks = async () => {
        // 1. Internet Check
        setSystemCheck(prev => ({ ...prev, internet: navigator.onLine ? 'success' : 'error' }));

        // 2. Device Check (Simplistic)
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        setSystemCheck(prev => ({ ...prev, device: isMobile ? 'error' : 'success' }));

        // 3. Camera & Mic Permissions
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setSystemCheck(prev => ({ ...prev, camera: 'success', mic: 'success' }));
            // Stop tracks immediately after check
            stream.getTracks().forEach(track => track.stop());
        } catch (err) {
            console.error("Permission Error:", err);
            setSystemCheck(prev => ({ ...prev, camera: 'error', mic: 'error' }));
        }
    };

    const handleStartInterview = async () => {
        if (!currentInterview?.token) return;

        try {
            setIsStarting(true);
            // 1. Mark as started in backend
            await axios.post(`/dynamic-interviews/start/${currentInterview.token}`);

            // 2. Navigate to actual interview
            navigate(`/technical-interview/${currentInterview.token}`);
        } catch (err) {
            console.error("Start Interview Error:", err);
            toast.error(err.response?.data?.msg || "Failed to start interview. Please try again.");
            setIsStarting(false);
        }
    };

    useEffect(() => {
        fetchApplicationDetails();

        // Auto-refresh every 30 seconds so candidate always sees latest company changes
        const interval = setInterval(() => {
            fetchApplicationDetails();
        }, 30000);

        return () => clearInterval(interval);
    }, [id]);

    const handleManualRefresh = () => {
        fetchApplicationDetails();
        toast.info('Refreshing data...', { autoClose: 1500 });
    };

    const fetchApplicationDetails = async () => {
        try {
            setLoading(prev => data ? false : true); // only full-screen loader on first load
            const res = await axios.get(`/applications/candidate/${id}`);
            setData(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching application details:", err);
            if (!data) toast.error("Failed to load application details"); // only toast on first load
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!data) return null;

    // Derive effective status from interviewFlow when DB status is stale
    const hasActiveFlow = application?.interviewFlow?.some(r =>
        ['Scheduled', 'In Progress', 'Passed', 'Completed', 'Failed'].includes(r.status)
    );
    const hasStartedInterviews = hasActiveFlow || (application?.currentRoundIndex > 0);
    const effectiveStatus = (
        (application?.status === 'Applied' || application?.status === 'Under Review') && hasStartedInterviews
    ) ? 'Interviewing' : application?.status;

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 pt-24 animate-fadeIn">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header Navigation */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate('/application-tracker')}
                        className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 font-bold transition-colors group"
                    >
                        <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
                        <span>Back to Tracker</span>
                    </button>
                    <button
                        onClick={handleManualRefresh}
                        className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-300 rounded-xl font-bold text-xs transition-all shadow-sm"
                        title="Refresh data"
                    >
                        <Clock className="h-3.5 w-3.5" />
                        <span>REFRESH</span>
                    </button>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden">
                    {/* Hero Section */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 md:p-12 text-white">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="space-y-3">
                                <span className="px-4 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest">
                                    {effectiveStatus}
                                </span>
                                {isHRScheduled && (
                                    <span className="ml-2 px-4 py-1 bg-white/30 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">
                                        🎥 HR Interview Scheduled
                                    </span>
                                )}
                                <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
                                    {application.jobId?.title}
                                </h1>
                                <p className="text-xl font-bold opacity-90">{application.jobId?.company}</p>
                            </div>

                            {effectiveStatus === 'Interviewing' && (
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 flex flex-col items-center justify-center min-w-[200px]">
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-2">Current Stage</p>
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-blue-500 p-2 rounded-xl">
                                            <Calendar className="h-5 w-5" />
                                        </div>
                                        <span className="text-lg font-black">{getStageDisplay(application.interviewStage)}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-8 md:p-12 space-y-10">
                        {/* ── Direct Attend Interview CTA (Active Action) ── */}
                        {currentFlowRound && ['Scheduled', 'Pending', 'In Progress'].includes(currentFlowRound.status) && (() => {
                            const isHRRoundCTA = /\bhr\b/i.test(currentFlowRound.roundName || '');
                            return (
                                <div className="bg-gradient-to-r from-indigo-600 to-blue-700 p-8 rounded-[2.5rem] shadow-2xl shadow-blue-200 border border-blue-400/20 flex flex-col md:flex-row items-center justify-between gap-6 animate-slideUp">
                                    <div className="flex items-center space-x-6 text-white">
                                        <div className="h-16 w-16 bg-white/20 backdrop-blur-xl rounded-[1.5rem] flex items-center justify-center border border-white/30">
                                            {isHRRoundCTA ? <Video className="h-8 w-8" /> : <Target className="h-8 w-8" />}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-200 mb-1">Active Interview Session</p>
                                            <h3 className="text-2xl font-black tracking-tight">{currentFlowRound.roundName}</h3>
                                            <p className="text-sm font-bold opacity-80 mt-1">
                                                {isHRRoundCTA
                                                    ? 'A video call has been scheduled with our HR team.'
                                                    : 'AI-monitored assessment is ready for you.'}
                                            </p>
                                        </div>
                                    </div>
                                    {isHRRoundCTA ? (
                                        currentFlowRound.videoLink ? (
                                            <a
                                                href={currentFlowRound.videoLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="w-full md:w-auto px-10 py-5 bg-emerald-500 text-white rounded-2xl font-black text-sm hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-900/20 transform hover:scale-105 flex items-center justify-center space-x-3"
                                            >
                                                <Video className="h-5 w-5" />
                                                <span>JOIN MEETING</span>
                                                <ExternalLink className="h-4 w-4" />
                                            </a>
                                        ) : (
                                            <div className="w-full md:w-auto px-10 py-5 bg-white/10 text-white/60 rounded-2xl font-black text-sm border border-white/20 flex items-center justify-center space-x-3 cursor-default">
                                                <Clock className="h-5 w-5" />
                                                <span>Link Pending from Recruiter</span>
                                            </div>
                                        )
                                    ) : (
                                        <button
                                            onClick={() => setShowModal(true)}
                                            className="w-full md:w-auto px-10 py-5 bg-white text-blue-700 rounded-2xl font-black text-sm hover:bg-blue-50 transition-all shadow-xl shadow-blue-900/20 transform hover:scale-105 flex items-center justify-center space-x-3"
                                        >
                                            <span>START ASSESSMENT</span>
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Status Alert */}
                        <div className="flex items-start bg-blue-50/50 border border-blue-100 p-6 rounded-3xl space-x-4">
                            <div className="bg-blue-600 p-3 rounded-2xl text-white mt-1">
                                <Info className="h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-gray-900">Current Progress</h4>
                                <p className="text-gray-600 font-medium mt-1">
                                    {application.status === 'Interviewing'
                                        ? `You are currently in the ${getStageDisplay(application.interviewStage)}. Be prepared and good luck!`
                                        : application.status === 'Rejected'
                                            ? `Sorry, your application was not selected at this time.`
                                            : `Your application is currently: ${application.status}. We will notify you of any changes.`}
                                </p>
                                {application.status === 'Rejected' && application.rejectionReason && (
                                    <div className="mt-4 bg-red-50/50 border border-red-100 p-4 rounded-2xl">
                                        <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1 flex items-center">
                                            <XCircle className="h-3 w-3 mr-1.5" />
                                            Reason for Rejection
                                        </p>
                                        <p className="text-sm font-bold text-red-700 leading-relaxed italic">
                                            "{application.rejectionReason}"
                                        </p>
                                    </div>
                                )}
                                {application.status === 'Interviewing' && (
                                    <button
                                        onClick={() => setShowMore(!showMore)}
                                        className="mt-4 flex items-center text-sm font-black text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest"
                                    >
                                        {showMore ? 'HIDE DETAILS' : 'MORE DETAILS'}
                                        <ChevronRight className={`h-4 w-4 ml-1 transition-transform ${showMore ? 'rotate-90' : ''}`} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* ── Personalized Interview Flow Visualization ── */}
                        {application.interviewFlow && application.interviewFlow.length > 0 && (
                            <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm space-y-8 animate-fadeIn">
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                        <Award className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Your Interview Journey</h3>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-0.5">Customized for your {application.candidateType} profile</p>
                                    </div>
                                </div>

                                <div className="relative">
                                    <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gray-100"></div>
                                    <div className="space-y-6">
                                        {application.interviewFlow.map((round, idx) => {
                                            const isPassed = round.status === 'Passed' || round.status === 'Completed';
                                            const isFailed = round.status === 'Failed';
                                            const isScheduled = round.status === 'Scheduled';
                                            const isInProgress = round.status === 'In Progress';
                                            const isPending = round.status === 'Pending';
                                            const isLocked = round.status === 'Locked';
                                            const isActive = isPending || isScheduled || isInProgress;

                                            return (
                                                <div key={idx} className={`relative flex items-start space-x-6 pl-12 transition-all ${isLocked ? 'opacity-40 grayscale' : 'opacity-100'}`}>
                                                    <div className={`absolute left-0 top-1 h-12 w-12 rounded-2xl flex items-center justify-center z-10 border-4 border-white shadow-sm transition-all ${isPassed ? 'bg-green-500 text-white' :
                                                        isFailed ? 'bg-red-500 text-white' :
                                                            isActive ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
                                                                'bg-gray-100 text-gray-400'
                                                        }`}>
                                                        {isPassed ? <CheckCircle className="h-6 w-6" /> :
                                                            isFailed ? <XCircle className="h-6 w-6" /> :
                                                                isLocked ? <Shield className="h-5 w-5" /> :
                                                                    <span className="text-sm font-black">{round.roundNumber}</span>}
                                                    </div>

                                                    <div className={`flex-1 p-6 rounded-3xl border transition-all ${isActive ? 'bg-blue-50/50 border-blue-100 shadow-lg' :
                                                        isPassed ? 'bg-green-50/30 border-green-100' :
                                                            'bg-white border-gray-100'
                                                        }`}>
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <h4 className={`text-lg font-black ${isActive ? 'text-blue-900' : 'text-gray-900'}`}>
                                                                    {round.roundName}
                                                                </h4>
                                                                <div className="flex items-center space-x-3 mt-1">
                                                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{round.roundType}</span>
                                                                    {round.isAutoEvaluated && (
                                                                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest rounded-md border border-indigo-100">AI Driven</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-col items-end space-y-2">
                                                                <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${isPassed ? 'bg-green-100 text-green-700 border-green-200' :
                                                                    isFailed ? 'bg-red-100 text-red-700 border-red-200' :
                                                                        isScheduled ? 'bg-blue-600 text-white border-blue-700' :
                                                                            isActive ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                                                                'bg-gray-100 text-gray-400 border-gray-200'
                                                                    }`}>
                                                                    {isLocked ? 'LOCKED' : round.status}
                                                                </span>
                                                                {isLocked && <p className="text-[8px] font-black text-gray-400">Unlock after {application.interviewFlow[idx - 1]?.roundName}</p>}
                                                            </div>
                                                        </div>

                                                        {isScheduled && (
                                                            <div className="mt-4 p-4 bg-white border border-blue-100 rounded-2xl space-y-3 shadow-sm">
                                                                <div className="grid grid-cols-2 gap-4">
                                                                    <div className="space-y-1">
                                                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Date & Time</p>
                                                                        <div className="flex items-center text-sm font-bold text-gray-900">
                                                                            <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                                                                            {round.scheduledAt
                                                                                ? `${new Date(round.scheduledAt).toLocaleDateString()} at ${round.scheduledTime || ''}`
                                                                                : 'To be confirmed'}
                                                                        </div>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Mode</p>
                                                                        <div className="flex items-center text-sm font-bold text-gray-900">
                                                                            {/\bhr\b/i.test(round.roundName || '') ? (
                                                                                <><Video className="h-4 w-4 mr-2 text-purple-600" />Video Call</>
                                                                            ) : (
                                                                                <><Target className="h-4 w-4 mr-2 text-indigo-600" />AI Assessment</>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                {round.videoLink && (
                                                                    <a href={round.videoLink} target="_blank" rel="noreferrer"
                                                                        className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-black text-xs hover:bg-purple-700 transition-all w-fit mt-2">
                                                                        <Video className="h-3.5 w-3.5" />
                                                                        <span>JOIN MEETING</span>
                                                                        <ExternalLink className="h-3 w-3" />
                                                                    </a>
                                                                )}
                                                                {round.notes && (
                                                                    <div className="mt-2 p-3 bg-blue-50 border border-blue-100 rounded-xl">
                                                                        <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1">📝 Recruiter Notes</p>
                                                                        <p className="text-xs font-bold text-blue-700 italic">{round.notes}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {isPending && !isScheduled && (
                                                            <div className="mt-4 p-3 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center space-x-3">
                                                                <Clock className="h-4 w-4 text-indigo-600" />
                                                                <p className="text-xs font-bold text-indigo-700 italic">Waiting for recruiter to schedule this round...</p>
                                                            </div>
                                                        )}

                                                        {/* Direct Action Button in Timeline */}
                                                        {isActive && currentInterview && currentInterview.round?.toLowerCase() === round.roundName?.toLowerCase() && (
                                                            <div className="mt-4">
                                                                {currentInterview.interviewType === 'Assessment' ? (
                                                                    <button
                                                                        onClick={() => setShowModal(true)}
                                                                        className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-xs hover:bg-blue-700 transition-all shadow-md group"
                                                                    >
                                                                        <Target className="h-4 w-4" />
                                                                        <span>START ASSESSMENT</span>
                                                                        <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                                                                    </button>
                                                                ) : currentInterview.videoLink && (
                                                                    <a
                                                                        href={currentInterview.videoLink}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="inline-flex items-center space-x-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-black text-xs hover:bg-emerald-700 transition-all shadow-md group"
                                                                    >
                                                                        <Video className="h-4 w-4" />
                                                                        <span>JOIN MEETING</span>
                                                                        <ExternalLink className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Offline Interview Card ── */}
                        {isOfflineScheduled && offlineInterview && (
                            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-[2rem] p-8 text-white shadow-xl shadow-emerald-200/40 animate-fadeIn">
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="bg-white/20 p-3 rounded-2xl">
                                        <Target className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200">Round 3 \u2013 Offline Interview</p>
                                        <h3 className="text-2xl font-black tracking-tight">Final Interview Scheduled!</h3>
                                    </div>
                                    <div className="ml-auto bg-white/20 px-3 py-1.5 rounded-xl">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Official Invite</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1">Date & Time</p>
                                        <p className="font-black text-lg">
                                            {new Date(`${application.round3Date}T${application.round3Time || '00:00'}:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                            {' at '}
                                            {application.round3Time}
                                        </p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1">Salary Offered</p>
                                        <p className="font-black text-lg">{application.salaryOffered}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1 flex items-center">
                                            <MapPin className="h-3 w-3 mr-2" />
                                            Interview Location
                                        </p>
                                        <p className="font-black text-base leading-tight">{application.round3Location}</p>
                                    </div>
                                    {application.jobId?.location && (
                                        <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1 flex items-center">
                                                <Briefcase className="h-3 w-3 mr-2" />
                                                Office Address
                                            </p>
                                            <p className="font-black text-base leading-tight">{application.jobId.location}</p>
                                        </div>
                                    )}
                                </div>

                                {application.jobId?.contactInfo && (
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4 mb-6">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1 flex items-center">
                                            <Bell className="h-3 w-3 mr-2" />
                                            Contact Person / Info
                                        </p>
                                        <p className="font-black text-base">{application.jobId.contactInfo}</p>
                                    </div>
                                )}

                                {application.round3Notes && (
                                    <div className="bg-white/10 rounded-2xl p-4 mb-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1">📝 Special Instructions</p>
                                        <p className="text-sm text-emerald-100 font-medium italic">{application.round3Notes}</p>
                                    </div>
                                )}

                                <div className="bg-white/10 rounded-2xl p-4 space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200">Important Instructions</p>
                                    <ul className="text-sm space-y-1 text-emerald-100 font-medium">
                                        <li>\u2022 Please bring a physical copy of your resume and ID proof.</li>
                                        <li>\u2022 Arrive at the location at least 15 minutes before the scheduled time.</li>
                                        <li>\u2022 Follow any specific security protocols at the venue.</li>
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* ── HR Interview Card ── */}
                        {isHRScheduled && hrInterview && (
                            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-[2rem] p-8 text-white shadow-xl shadow-purple-200/40 animate-fadeIn">
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="bg-white/20 p-3 rounded-2xl">
                                        <Video className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-purple-200">Round 2 – HR Interview</p>
                                        <h3 className="text-2xl font-black tracking-tight">Video Call Scheduled!</h3>
                                    </div>
                                    <div className="ml-auto bg-white/20 px-3 py-1.5 rounded-xl">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Confirmed</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-purple-200 mb-1">Method</p>
                                        <p className="font-black text-lg">Video Call</p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-purple-200 mb-1">Date</p>
                                        <p className="font-black">{new Date(hrInterview.scheduledAt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-purple-200 mb-1">Time</p>
                                        <p className="font-black">{new Date(hrInterview.scheduledAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                                    </div>
                                </div>

                                {hrInterview.videoLink && (
                                    <a
                                        href={hrInterview.videoLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center justify-center space-x-3 w-full py-4 bg-white text-purple-700 rounded-2xl font-black text-sm hover:bg-purple-50 transition-all shadow-lg mb-4"
                                    >
                                        <Video className="h-5 w-5" />
                                        <span>JOIN VIDEO CALL</span>
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                )}

                                {hrInterview.notes && (
                                    <div className="bg-white/10 rounded-2xl p-4 mb-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-purple-200 mb-1">📝 Notes from Company</p>
                                        <p className="text-sm text-purple-100 font-medium italic">{hrInterview.notes}</p>
                                    </div>
                                )}

                                <div className="bg-white/10 rounded-2xl p-4 space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-purple-200">Instructions</p>
                                    <ul className="text-sm space-y-1 text-purple-100 font-medium">
                                        <li>• Join 5 minutes before the scheduled time</li>
                                        <li>• Ensure a stable internet connection and working camera</li>
                                        <li>• Keep your identity documents ready if requested</li>
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* AI Score for Technical Rounds */}
                        {interviews.some(i => i.interviewType === 'Assessment' && i.status === 'Completed') && (
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-8 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-100">
                                        <Award className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black text-gray-900 tracking-tight">Technical Assessment Result</h4>
                                        <p className="text-gray-500 font-medium text-sm mt-1">Your AI-generated evaluation score for Round 1</p>
                                    </div>
                                </div>
                                <div className="flex items-baseline space-x-2 bg-white px-8 py-4 rounded-2xl shadow-sm border border-blue-100">
                                    <span className="text-4xl font-black text-blue-600">
                                        {interviews.filter(i => i.interviewType === 'Assessment' && i.status === 'Completed').pop()?.score || 0}
                                    </span>
                                    <span className="text-xl font-black text-blue-300">%</span>
                                </div>
                            </div>
                        )}

                        {/* Expandable Interview Details */}
                        {showMore && application.status === 'Interviewing' && latestInterview && (
                            <div className="animate-fadeIn space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Interview Schedule */}
                                    <div className="bg-gray-50 p-6 rounded-3xl space-y-4">
                                        <h5 className="text-xs font-black text-gray-400 uppercase tracking-widest">Schedule Info</h5>
                                        {latestInterview.scheduledAt ? (
                                            <div className="space-y-4">
                                                <div className="flex items-center space-x-3 text-gray-700">
                                                    <Calendar className="h-5 w-5 text-blue-600" />
                                                    <span className="font-bold">{new Date(latestInterview.scheduledAt).toLocaleDateString(undefined, { dateStyle: 'full' })}</span>
                                                </div>
                                                <div className="flex items-center space-x-3 text-gray-700">
                                                    <Clock className="h-5 w-5 text-blue-600" />
                                                    <span className="font-bold">{new Date(latestInterview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center space-x-3 text-gray-500 italic font-medium">
                                                <Clock className="h-5 w-5 opacity-50" />
                                                <span>Waiting for schedule confirmation...</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Quick Actions */}
                                    <div className="bg-gray-50 p-6 rounded-3xl space-y-4">
                                        <h5 className="text-xs font-black text-gray-400 uppercase tracking-widest">Meeting & Links</h5>
                                        {latestInterview.interviewType === 'Assessment' ? (
                                            <button
                                                onClick={() => setShowModal(true)}
                                                className="flex items-center justify-center space-x-2 w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                                <span>START ASSESSMENT</span>
                                            </button>
                                        ) : latestInterview.videoLink ? (
                                            <a
                                                href={latestInterview.videoLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex items-center justify-center space-x-2 w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                                            >
                                                <Video className="h-4 w-4" />
                                                <span>JOIN VIDEO CALL</span>
                                            </a>
                                        ) : (
                                            <div className="flex items-center justify-center py-4 text-gray-400 text-xs font-bold uppercase tracking-widest italic border border-dashed border-gray-200 rounded-2xl">
                                                No link available yet
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Instructions */}
                                <div className="bg-indigo-50/30 border border-indigo-100 p-8 rounded-[2rem] space-y-4">
                                    <div className="flex items-center space-x-3 text-indigo-600">
                                        <AlertCircle className="h-5 w-5" />
                                        <h5 className="text-sm font-black uppercase tracking-widest">Important Instructions</h5>
                                    </div>
                                    <ul className="space-y-3 text-sm text-gray-600 font-medium list-disc list-inside px-2">
                                        <li>Please join the meeting 5 minutes before the scheduled time.</li>
                                        <li>Ensure you have a stable internet connection and functioning hardware.</li>
                                        <li>Keep your identity documents ready if requested by the interviewer.</li>
                                        <li>The interview link is secure and unique to your application.</li>
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* Job Details Section */}
                        <div className="space-y-8 pt-8 border-t border-gray-50">
                            <h4 className="text-2xl font-black text-gray-900">Job Information</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="space-y-2">
                                    <div className="flex items-center text-xs font-black text-gray-400 uppercase tracking-widest">
                                        <MapPin className="h-4 w-4 mr-2" /> Location
                                    </div>
                                    <p className="font-bold text-gray-800">{application.jobId?.location}</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center text-xs font-black text-gray-400 uppercase tracking-widest">
                                        <DollarSign className="h-4 w-4 mr-2" /> Salary
                                    </div>
                                    <p className="font-bold text-gray-800">{application.jobId?.salary}</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center text-xs font-black text-gray-400 uppercase tracking-widest">
                                        <Briefcase className="h-4 w-4 mr-2" /> Role Type
                                    </div>
                                    <p className="font-bold text-gray-800">Full Time</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h5 className="text-sm font-black text-gray-900 uppercase tracking-widest">Description</h5>
                                <p className="text-gray-600 leading-relaxed font-medium">
                                    {application.jobId?.description || "No detailed description provided."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* ── Pre-Interview Assessment Modal ── */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-fadeIn">
                    <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-scaleIn">
                        {/* Modal Header */}
                        <div className="p-6 md:p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-blue-600 rounded-2xl text-white">
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Assessment Preparation</h2>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Verify your environment before starting</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                            >
                                <X className="h-6 w-6 text-gray-400" />
                            </button>
                        </div>

                        {/* Modal Content - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-12 custom-scrollbar">
                            {/* 1. Job & Interview Scope */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <section className="space-y-4">
                                    <div className="flex items-center text-blue-600 space-x-2">
                                        <Briefcase className="h-5 w-5" />
                                        <h4 className="text-sm font-black uppercase tracking-widest">Job Details</h4>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Title</span>
                                            <span className="text-sm font-black text-gray-800">{application.jobId?.title}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Company</span>
                                            <span className="text-sm font-black text-blue-600">{application.jobId?.company}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Location</span>
                                            <span className="text-sm font-black text-gray-800">{application.jobId?.location || 'Remote'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Experience</span>
                                            <span className="text-sm font-black text-gray-800">{application.jobId?.minExperienceYears}+ Years</span>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <div className="flex items-center text-indigo-600 space-x-2">
                                        <Target className="h-5 w-5" />
                                        <h4 className="text-sm font-black uppercase tracking-widest">Interview Scope</h4>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Round</span>
                                            <span className="text-sm font-black text-gray-800">{currentInterview?.round || 'Round 1'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Type</span>
                                            <span className="text-sm font-black text-indigo-600">
                                                {currentInterview?.round?.includes('Technical') ? 'Advanced Technical' :
                                                    currentInterview?.round?.includes('Scenario') ? 'Practical/Scenario' :
                                                        currentInterview?.round?.includes('Managerial') ? 'Managerial/Behavioral' :
                                                            currentInterview?.round?.includes('HR') ? 'HR/Personality' : 'AI Assessment'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Duration</span>
                                            <span className="text-sm font-black text-gray-800">
                                                {currentInterview?.round?.includes('Technical') ? '30 Minutes' :
                                                    currentInterview?.round?.includes('Scenario') ? '45 Minutes' :
                                                        '20 Minutes'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs font-bold text-gray-400 uppercase">Questions</span>
                                            <span className="text-sm font-black text-gray-800">
                                                {currentInterview?.round?.includes('Technical') ? '10 Questions' : '5 Questions'}
                                            </span>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* 2. Rules & Instructions */}
                            <section className="space-y-6">
                                <div className="flex items-center text-orange-600 space-x-2">
                                    <AlertTriangle className="h-5 w-5" />
                                    <h4 className="text-sm font-black uppercase tracking-widest">Rules & Instructions</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { text: "Camera & Microphone access is mandatory", icon: Camera },
                                        { text: "Stable internet connection is required", icon: Globe },
                                        { text: "No tab switching or Copy-Paste allowed", icon: Layout },
                                        { text: "Do not move away from assessment screen", icon: Monitor },
                                        { text: "Quiet environment with no distractions", icon: Smartphone },
                                        { text: "One attempt only. Do not refresh or close", icon: Timer }
                                    ].map((rule, i) => (
                                        <div key={i} className="flex items-center space-x-4 p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
                                            <div className="p-2 bg-white rounded-xl shadow-sm">
                                                <rule.icon className="h-4 w-4 text-orange-600" />
                                            </div>
                                            <span className="text-xs font-bold text-gray-700">{rule.text}</span>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest text-center mt-4">
                                    ⚠️ Failure to follow rules may lead to suspected malpractice & rejection
                                </p>
                            </section>

                            {/* 3. System Hardware Check */}
                            <section className="space-y-6">
                                <div className="flex items-center text-emerald-600 space-x-2">
                                    <Cpu className="h-5 w-5" />
                                    <h4 className="text-sm font-black uppercase tracking-widest">System Readiness Check</h4>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <SystemCheckItem
                                        label="Camera"
                                        status={systemCheck.camera}
                                        icon={Camera}
                                        errorMsg="Access Denied"
                                    />
                                    <SystemCheckItem
                                        label="Microphone"
                                        status={systemCheck.mic}
                                        icon={Mic}
                                        errorMsg="Access Denied"
                                    />
                                    <SystemCheckItem
                                        label="Internet"
                                        status={systemCheck.internet}
                                        icon={Globe}
                                        errorMsg="Offline"
                                    />
                                    <SystemCheckItem
                                        label="Device"
                                        status={systemCheck.device}
                                        icon={Monitor}
                                        errorMsg="Desktop Only"
                                    />
                                </div>
                            </section>
                        </div>

                        {/* Modal Footer / Action Buttons */}
                        <div className="p-8 md:p-10 border-t border-gray-100 bg-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="text-center md:text-left">
                                <p className="text-sm font-black text-gray-900">Are you ready to begin?</p>
                                <p className="text-xs font-bold text-gray-400">Timer starts immediately after clicking start</p>
                            </div>
                            <div className="flex items-center space-x-4 w-full md:w-auto">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-8 py-4 text-sm font-black text-gray-500 hover:text-gray-700 transition-colors uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    disabled={
                                        Object.values(systemCheck).some(s => s !== 'success') || isStarting
                                    }
                                    onClick={handleStartInterview}
                                    className={`flex-1 md:flex-none px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl flex items-center justify-center space-x-3 
                                        ${Object.values(systemCheck).every(s => s === 'success')
                                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                                            : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'}`}
                                >
                                    {isStarting ? (
                                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <span>Start Interview</span>
                                            <ChevronRight className="h-5 w-5" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const SystemCheckItem = ({ label, status, icon: Icon, errorMsg }) => {
    return (
        <div className={`p-6 rounded-3xl border flex flex-col items-center justify-center space-y-3 transition-all ${status === 'success' ? 'bg-emerald-50 border-emerald-100' :
            status === 'error' ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'
            }`}>
            <div className={`p-3 rounded-2xl ${status === 'success' ? 'bg-emerald-500 text-white' :
                status === 'error' ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-400'
                }`}>
                <Icon className="h-5 w-5" />
            </div>
            <div className="text-center">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
                <div className="flex items-center justify-center space-x-2">
                    {status === 'pending' && <div className="h-3 w-3 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin"></div>}
                    {status === 'success' && <CheckCircle className="h-4 w-4 text-emerald-600" />}
                    {status === 'error' && <XCircle className="h-4 w-4 text-red-600" />}
                    <span className={`text-xs font-black ${status === 'success' ? 'text-emerald-700' :
                        status === 'error' ? 'text-red-700' : 'text-gray-400'
                        }`}>
                        {status === 'success' ? 'Ready' : status === 'error' ? errorMsg : 'Verifying...'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CandidateApplicationDetail;
