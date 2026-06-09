import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    ArrowLeft, Mail, Phone, GraduationCap, Briefcase,
    FileText, User, Calendar, CheckCircle, XCircle,
    Clock, ExternalLink, Download, MapPin, DollarSign,
    Target, Award, MessageSquare, ChevronRight, Video,
    Shield, ShieldAlert, Monitor, AlertTriangle
} from 'lucide-react';
import axios from '../utils/axiosInstance';

const ApplicationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // Round Action Modal States
    const [roundActionModalOpen, setRoundActionModalOpen] = useState(false);
    const [currentActionRound, setCurrentActionRound] = useState(null);
    const [modalMode, setModalMode] = useState('schedule'); // 'schedule' or 'evaluate'
    const [actionData, setActionData] = useState({
        scheduledAt: '',
        scheduledTime: '',
        videoLink: '',
        notes: '',
        result: 'Passed',
        feedback: ''
    });

    const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    const fetchApplication = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`/applications/${id}`);
            setApplication(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching application details:", err);
            setLoading(false);
        }
    };

    const handleScheduleRoundSubmit = async (e) => {
        e.preventDefault();
        try {
            setUpdating(true);
            await axios.post('/interviews/schedule-round', {
                applicationId: id,
                roundNumber: currentActionRound.roundNumber,
                ...actionData
            });
            setRoundActionModalOpen(false);
            fetchApplication();
            alert(`${currentActionRound.roundName} scheduled successfully!`);
        } catch (err) {
            console.error("Error scheduling round:", err);
            alert(err.response?.data?.msg || "Error scheduling round");
        } finally {
            setUpdating(false);
        }
    };

    const handleEvaluateRoundSubmit = async (e) => {
        e.preventDefault();
        if (!actionData.feedback.trim()) return alert("Feedback is required.");
        try {
            setUpdating(true);
            await axios.post('/interviews/evaluate-round', {
                applicationId: id,
                roundNumber: currentActionRound.roundNumber,
                result: actionData.result,
                feedback: actionData.feedback
            });
            setRoundActionModalOpen(false);
            fetchApplication();
            alert(`${currentActionRound.roundName} evaluated as ${actionData.result}`);
        } catch (err) {
            console.error("Error evaluating round:", err);
            alert(err.response?.data?.msg || "Error evaluating round");
        } finally {
            setUpdating(false);
        }
    };

    const handleStatusUpdate = async (newStatus, newStage = null) => {
        try {
            setUpdating(true);
            const updateData = { status: newStatus };
            if (newStage) updateData.interviewStage = newStage;
            if (newStatus === 'Rejected' && rejectionReason) updateData.rejectionReason = rejectionReason;

            await axios.put(`/applications/status/${id}`, updateData);
            setApplication(prev => ({
                ...prev,
                status: newStatus,
                rejectionReason: rejectionReason || prev.rejectionReason,
                interviewStage: newStage || prev.interviewStage
            }));
            setRejectionModalOpen(false);
            setRejectionReason('');
            setUpdating(false);
            alert(`Status updated: ${newStatus}`);
        } catch (err) {
            console.error("Error updating status:", err);
            setUpdating(false);
            alert("Failed to update status.");
        }
    };

    useEffect(() => {
        if (id) fetchApplication();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-500 font-bold">Fetching Application Details...</p>
            </div>
        );
    }

    if (!application) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50 p-4">
                <div className="bg-white p-8 rounded-3xl shadow-sm text-center max-w-md">
                    <div className="bg-red-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <XCircle className="h-8 w-8 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900">Application Not Found</h2>
                    <p className="text-gray-500 mt-2 font-medium">The application you're looking for might have been deleted or moved.</p>
                    <button onClick={() => navigate('/company-dashboard')} className="mt-6 bg-gray-900 text-white px-8 py-3 rounded-2xl font-bold transition-all">
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const { applicantDetails, jobId, status, appliedAt, resumeId } = application;

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 animate-fadeIn">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <button onClick={() => navigate(-1)} className="flex items-center space-x-2 text-gray-500 hover:text-indigo-600 font-black transition-all group px-5 py-2.5 bg-white rounded-2xl border border-gray-100 shadow-sm w-fit">
                        <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs uppercase tracking-widest">Back</span>
                    </button>
                    <div className="flex items-center space-x-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-3">Live Status:</span>
                        <span className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider border ${status === 'Selected' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                            status === 'Rejected' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                                'bg-indigo-100 text-indigo-700 border-indigo-200'
                            }`}>
                            {status}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Candidate Details */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/30 rounded-bl-[6rem] -mr-12 -mt-12 transition-all group-hover:bg-indigo-100/30"></div>

                            <div className="flex flex-col md:flex-row gap-10 relative z-10">
                                <div className="h-40 w-40 rounded-[2.5rem] overflow-hidden bg-gray-100 border-4 border-white shadow-2xl shrink-0">
                                    {applicantDetails?.photo ? (
                                        <img src={`http://localhost:5000${applicantDetails.photo}`} alt={applicantDetails.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-gray-300">
                                            <User className="h-16 w-16" />
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <h1 className="text-5xl font-black text-gray-900 tracking-tight">{applicantDetails?.name}</h1>
                                        <p className="text-xl font-bold text-indigo-600 mt-2">Targeting: {jobId?.title}</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                                        <div className="flex items-center text-gray-500 font-bold">
                                            <Mail className="h-5 w-5 mr-3 text-indigo-500" />
                                            {applicantDetails?.email}
                                        </div>
                                        <div className="flex items-center text-gray-500 font-bold">
                                            <Phone className="h-5 w-5 mr-3 text-emerald-500" />
                                            {applicantDetails?.phone || 'N/A'}
                                        </div>
                                        <div className="flex items-center text-gray-500 font-bold">
                                            <Calendar className="h-5 w-5 mr-3 text-purple-500" />
                                            Joined {new Date(appliedAt).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center text-gray-500 font-bold">
                                            <Target className="h-5 w-5 mr-3 text-rose-500" />
                                            Type: {application.candidateType}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Interview Journey Card */}
                        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10">
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center">
                                    <Clock className="h-7 w-7 text-indigo-600 mr-4" />
                                    <h3 className="text-2xl font-black text-gray-900">Interview Journey</h3>
                                </div>
                                <div className="px-5 py-2 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{application.interviewFlow?.length} Stages</span>
                                </div>
                            </div>

                            <div className="space-y-8">
                                {application.interviewFlow?.map((round, idx) => {
                                    const isPassed = round.status === 'Passed' || round.status === 'Completed';
                                    const isFailed = round.status === 'Failed';
                                    const isScheduled = round.status === 'Scheduled';
                                    const isActive = round.status === 'Pending' || round.status === 'Scheduled' || round.status === 'In Progress';
                                    const isLocked = round.status === 'Locked';

                                    return (
                                        <div key={idx} className={`relative flex gap-8 ${isLocked ? 'opacity-40' : ''}`}>
                                            <div className="flex flex-col items-center">
                                                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl z-10 ${isPassed ? 'bg-emerald-500' : isFailed ? 'bg-rose-500' : isActive ? 'bg-indigo-600' : 'bg-gray-200'
                                                    }`}>
                                                    {isPassed ? <CheckCircle className="h-6 w-6 text-white" /> :
                                                        isFailed ? <XCircle className="h-6 w-6 text-white" /> :
                                                            isLocked ? <Shield className="h-5 w-5 text-gray-500" /> :
                                                                <span className="text-sm font-black text-white">{round.roundNumber}</span>}
                                                </div>
                                                {idx < application.interviewFlow.length - 1 && (
                                                    <div className={`w-1 flex-1 my-2 rounded-full ${isPassed ? 'bg-emerald-500' : 'bg-gray-100'}`}></div>
                                                )}
                                            </div>

                                            <div className="flex-1 bg-gray-50/50 rounded-[2rem] p-8 border border-gray-100/50 hover:bg-white hover:shadow-xl transition-all group">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div>
                                                        <h4 className="text-xl font-black text-gray-900">{round.roundName}</h4>
                                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{round.roundType}</p>
                                                    </div>
                                                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${isPassed ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                                        isFailed ? 'bg-rose-100 text-rose-700 border-rose-200' :
                                                            isActive ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                                                                'bg-gray-100 text-gray-400'
                                                        }`}>
                                                        {round.status}
                                                    </span>
                                                </div>

                                                {isScheduled && (
                                                    <div className="flex flex-wrap gap-6 p-4 bg-white rounded-2xl border border-indigo-50 shadow-sm mb-6">
                                                        <div className="flex items-center text-xs font-black text-indigo-900">
                                                            <Calendar className="h-4 w-4 mr-2 text-indigo-600" />
                                                            {round.scheduledAt && new Date(round.scheduledAt).toLocaleDateString()} @ {round.scheduledTime}
                                                        </div>
                                                        {round.videoLink && (
                                                            <a href={round.videoLink} target="_blank" rel="noreferrer" className="flex items-center text-xs font-black text-blue-600 hover:underline">
                                                                <Video className="h-4 w-4 mr-2" /> Join Meeting
                                                            </a>
                                                        )}
                                                    </div>
                                                )}

                                                {round.feedback && (
                                                    <div className="mb-6 bg-white p-5 rounded-2xl border border-gray-50 italic text-sm font-medium text-gray-500">
                                                        "{round.feedback}"
                                                    </div>
                                                )}

                                                {!isLocked && (round.status !== 'Passed' && round.status !== 'Failed') && (
                                                    <div className="flex gap-4">
                                                        {(round.status === 'Pending' || round.status === 'Scheduled') && (
                                                            <button
                                                                onClick={() => {
                                                                    setCurrentActionRound(round);
                                                                    setModalMode('schedule');
                                                                    setActionData({ ...actionData, scheduledAt: round.scheduledAt ? round.scheduledAt.split('T')[0] : '', scheduledTime: round.scheduledTime || '', videoLink: round.videoLink || '', notes: round.notes || '' });
                                                                    setRoundActionModalOpen(true);
                                                                }}
                                                                className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-100"
                                                            >
                                                                {isScheduled ? 'Reschedule' : 'Set Schedule'}
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => {
                                                                setCurrentActionRound(round);
                                                                setModalMode('evaluate');
                                                                setActionData({ ...actionData, result: 'Passed', feedback: '' });
                                                                setRoundActionModalOpen(true);
                                                            }}
                                                            className="flex-1 py-4 bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                                                        >
                                                            Evaluate
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-8">
                        <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-500/20">
                            <h3 className="text-xl font-black mb-10 flex items-center">
                                <Shield className="h-6 w-6 mr-3" />
                                Final Decisions
                            </h3>
                            <div className="space-y-4">
                                <button
                                    onClick={() => setRejectionModalOpen(true)}
                                    disabled={status === 'Rejected' || status === 'Selected'}
                                    className="w-full flex items-center justify-between px-6 py-5 bg-rose-500 hover:bg-rose-600 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-rose-900/10 disabled:opacity-50"
                                >
                                    <div className="flex items-center">
                                        <XCircle className="h-5 w-5 mr-4" /> Reject Candidate
                                    </div>
                                    <ChevronRight className="h-4 w-4" />
                                </button>

                                <button
                                    onClick={() => handleStatusUpdate('Selected')}
                                    disabled={status === 'Selected' || status === 'Rejected'}
                                    className="w-full flex items-center justify-between px-6 py-5 bg-emerald-500 hover:bg-emerald-600 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-900/10 disabled:opacity-50"
                                >
                                    <div className="flex items-center">
                                        <CheckCircle className="h-5 w-5 mr-4" /> Final Selection
                                    </div>
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-sm">
                            <div className="flex items-center mb-8">
                                <FileText className="h-6 w-6 text-rose-500 mr-4" />
                                <h3 className="text-xl font-black text-gray-900">Documents</h3>
                            </div>
                            <div className="space-y-4">
                                <a href={`http://localhost:5000/api/resumes/download/${resumeId}`} target="_blank" rel="noreferrer" className="w-full flex items-center justify-center p-5 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-lg">
                                    <ExternalLink className="h-4 w-4 mr-3" /> View Resume
                                </a>
                                <a href={`http://localhost:5000/api/resumes/download/${resumeId}?download=true`} className="w-full flex items-center justify-center p-5 bg-gray-50 text-gray-700 rounded-2xl font-black text-xs uppercase tracking-widest border border-gray-200 hover:bg-gray-100 transition-all">
                                    <Download className="h-4 w-4 mr-3" /> Download PDF
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {roundActionModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-[3rem] w-full max-w-lg shadow-2xl animate-slideUp overflow-hidden">
                        <div className={`p-10 text-white ${modalMode === 'schedule' ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-3xl font-black tracking-tighter uppercase">{modalMode} Round</h2>
                                    <p className="text-white/70 font-bold mt-2">{currentActionRound?.roundName}</p>
                                </div>
                                <button onClick={() => setRoundActionModalOpen(false)} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
                                    <XCircle className="h-6 w-6" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={modalMode === 'schedule' ? handleScheduleRoundSubmit : handleEvaluateRoundSubmit} className="p-10 space-y-8">
                            {modalMode === 'schedule' ? (
                                <>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Date</label>
                                            <input type="date" required value={actionData.scheduledAt} onChange={e => setActionData({ ...actionData, scheduledAt: e.target.value })} className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Time</label>
                                            <input type="time" required value={actionData.scheduledTime} onChange={e => setActionData({ ...actionData, scheduledTime: e.target.value })} className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                                        </div>
                                    </div>
                                    {/* Meeting Link — ONLY for HR rounds */}
                                    {(() => {
                                        const roundLabel = (currentActionRound?.roundName || currentActionRound?.roundType || '').toLowerCase();
                                        const isHR = /\bhr\b/.test(roundLabel);
                                        console.log('[ApplicationDetail] Schedule modal round:', { roundLabel, isHR });
                                        return isHR ? (
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Meeting Link <span className="text-red-500">*</span></label>
                                                <input
                                                    type="url"
                                                    required
                                                    value={actionData.videoLink}
                                                    onChange={e => setActionData({ ...actionData, videoLink: e.target.value })}
                                                    placeholder="Meeting Link (https://...)"
                                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                                />
                                            </div>
                                        ) : null;
                                    })()}
                                    <textarea rows={3} value={actionData.notes} onChange={e => setActionData({ ...actionData, notes: e.target.value })} placeholder="Additional notes for candidate..." className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-medium text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                                </>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        {['Passed', 'Failed'].map(r => (
                                            <button key={r} type="button" onClick={() => setActionData({ ...actionData, result: r })} className={`py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border-2 ${actionData.result === r ? (r === 'Passed' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-rose-50 border-rose-500 text-rose-700') : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                    <textarea rows={4} required value={actionData.feedback} onChange={e => setActionData({ ...actionData, feedback: e.target.value })} placeholder="Candidate feedback..." className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
                                </>
                            )}
                            <button disabled={updating} type="submit" className={`w-full py-5 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl disabled:opacity-50 ${modalMode === 'schedule' ? 'bg-indigo-600 shadow-indigo-200' : 'bg-emerald-600 shadow-emerald-200'}`}>
                                {updating ? 'Saving...' : `Confirm ${modalMode}`}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {rejectionModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[3rem] w-full max-w-md shadow-2xl p-10 space-y-8 animate-slideUp">
                        <div className="flex justify-between items-center text-rose-600">
                            <h2 className="text-3xl font-black uppercase tracking-tighter">Reject</h2>
                            <button onClick={() => setRejectionModalOpen(false)}><XCircle className="h-6 w-6" /></button>
                        </div>
                        <textarea rows={4} value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} placeholder="Reason for rejection..." className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-medium text-sm outline-none focus:ring-2 focus:ring-rose-500 resize-none" />
                        <button onClick={() => handleStatusUpdate('Rejected')} disabled={!rejectionReason.trim() || updating} className="w-full py-5 bg-rose-600 hover:bg-rose-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl transition-all disabled:opacity-50">
                            {updating ? 'Processing...' : 'Confirm Rejection'}
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .animate-slideUp { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
            `}</style>
        </div>
    );
};

export default ApplicationDetail;
