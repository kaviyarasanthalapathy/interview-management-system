import React, { useState } from 'react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

/**
 * Returns true ONLY if the round is explicitly an HR-type round.
 * Checks roundName for keywords: "hr round", "hr video call",
 * "hr interview", "final hr", or a standalone "hr" word.
 * Does NOT match "managerial", "technical", "practical", etc.
 */
function checkIsHRRound(round) {
    if (!round) return false;

    const name = (round.roundName || '').toLowerCase().trim();
    const type = (round.roundType || '').toLowerCase().trim();

    // List of explicit HR-type keywords to match against
    const hrPatterns = [
        'hr round',
        'hr video call',
        'hr interview',
        'final hr',
        'basic hr',
    ];

    for (const pattern of hrPatterns) {
        if (name.includes(pattern) || type.includes(pattern)) {
            return true;
        }
    }

    // Also match the lone word "hr" surrounded by spaces or at start/end
    const hrWordRegex = /\bhr\b/i;
    if (hrWordRegex.test(name) || hrWordRegex.test(type)) {
        return true;
    }

    return false;
}

export default function DynamicInterviewManager({ application, fetchApplication }) {
    // scheduleIdx = index of round being scheduled; null = modal closed
    const [scheduleIdx, setScheduleIdx] = useState(null);
    const [finalIdx, setFinalIdx] = useState(null);

    // isModalHR is computed ONCE when modal opens and stored in state
    // This prevents any re-render from accidentally flipping the value
    const [isModalHR, setIsModalHR] = useState(false);

    const [formData, setFormData] = useState({
        date: '', time: '', validUntil: '', link: '', notes: ''
    });
    const [decisionData, setDecisionData] = useState({
        decision: '', reason: '', salary: '', location: ''
    });

    if (!application || !application.interviewFlow || application.interviewFlow.length === 0) {
        return null;
    }

    // ── Open schedule modal ──────────────────────────────────────────────────
    const openScheduleModal = (idx) => {
        const round = application.interviewFlow[idx];
        const hrResult = checkIsHRRound(round);

        // Log for easy debugging in browser console
        console.log('[DynamicInterviewManager] Opening modal for round:', {
            roundName: round?.roundName,
            roundType: round?.roundType,
            isHR: hrResult,
        });

        setIsModalHR(hrResult);
        setFormData({ date: '', time: '', validUntil: '', link: '', notes: '' });
        setScheduleIdx(idx);
    };

    // ── Submit schedule ──────────────────────────────────────────────────────
    const handleSchedule = async (e) => {
        e.preventDefault();

        // Frontend validation: meeting link required only for HR rounds
        if (isModalHR && !formData.link.trim()) {
            toast.error('Meeting link is required for HR Round');
            return;
        }

        try {
            await axios.post('/dynamic-interviews/schedule', {
                applicationId: application._id,
                roundIndex: scheduleIdx,
                scheduledDate: formData.date,
                scheduledTime: formData.time,
                validUntil: formData.validUntil,
                meetingLink: isModalHR ? formData.link : '',  // only send for HR
                notes: formData.notes,
            });
            toast.success('Round Scheduled Successfully');
            setScheduleIdx(null);
            fetchApplication();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Error scheduling round');
        }
    };

    // ── Mark HR done ─────────────────────────────────────────────────────────
    const markHrDone = async () => {
        try {
            await axios.post('/dynamic-interviews/complete-hr', {
                applicationId: application._id,
            });
            toast.success('HR Round marked as completed!');
            fetchApplication();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Error marking done');
        }
    };

    // ── Final decision ───────────────────────────────────────────────────────
    const handleDecision = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/dynamic-interviews/final-decision', {
                applicationId: application._id,
                ...decisionData,
            });
            toast.success('Final Decision sent to candidate');
            setFinalIdx(null);
            fetchApplication();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Error on decision');
        }
    };

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="mt-8 bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-xl">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Interview Journey</h3>
            </div>

            {/* Round cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {application.interviewFlow.map((round, idx) => {
                    const isCurrent =
                        application.currentRoundIndex === idx &&
                        round.status !== 'Completed' &&
                        round.status !== 'Failed';
                    const isComplete = round.status === 'Completed';
                    const inProgress = round.status === 'In Progress';
                    const cardIsHR = checkIsHRRound(round);

                    return (
                        <div
                            key={idx}
                            className={`p-6 rounded-[2rem] border-2 transition-all ${isCurrent || inProgress
                                ? 'bg-indigo-50/50 border-indigo-400 font-bold'
                                : isComplete
                                    ? 'bg-green-50 border-green-200'
                                    : 'bg-gray-50 border-gray-200'
                                }`}
                        >
                            <p className="font-black underline mb-1">
                                Round {idx + 1}: {round.roundName}
                            </p>
                            <p className="text-[10px] uppercase font-black text-indigo-600 mb-2">
                                Mode: {cardIsHR ? '🎥 External Video Call' : '🤖 AI Assessment Round'}
                            </p>
                            <p
                                className={`text-xs font-black uppercase tracking-widest px-2 py-1 rounded inline-block bg-white border ${inProgress
                                    ? 'text-indigo-600 border-indigo-200'
                                    : isComplete
                                        ? 'text-green-600 border-green-200'
                                        : 'text-gray-400 border-gray-200'
                                    }`}
                            >
                                {round.status}
                            </p>

                            {isCurrent && round.status === 'Pending' && (
                                <button
                                    onClick={() => openScheduleModal(idx)}
                                    className="mt-4 w-full py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase hover:bg-indigo-700 transition-all shadow-md"
                                >
                                    Schedule {cardIsHR ? 'HR Call' : 'AI Round'}
                                </button>
                            )}

                            {isCurrent && cardIsHR && inProgress && (
                                <button
                                    onClick={markHrDone}
                                    className="mt-4 w-full py-2 bg-purple-600 text-white rounded-xl text-xs font-black uppercase hover:bg-purple-700 shadow-md"
                                >
                                    Mark as Done
                                </button>
                            )}

                            {isComplete && cardIsHR && !application.finalStatus && (
                                <div className="flex gap-2 mt-4">
                                    <button
                                        onClick={() => {
                                            setDecisionData({ ...decisionData, decision: 'Selected' });
                                            setFinalIdx(idx);
                                        }}
                                        className="flex-1 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-emerald-700 shadow-md"
                                    >
                                        Selected
                                    </button>
                                    <button
                                        onClick={() => {
                                            setDecisionData({ ...decisionData, decision: 'Rejected' });
                                            setFinalIdx(idx);
                                        }}
                                        className="flex-1 py-2 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-red-700 shadow-md"
                                    >
                                        Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* ── Schedule Modal ─────────────────────────────────────────────── */}
            {scheduleIdx !== null && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white p-8 rounded-[2rem] w-full max-w-md shadow-2xl">

                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">
                                Schedule {application.interviewFlow[scheduleIdx]?.roundName}
                            </h3>
                            <div className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${isModalHR
                                ? 'bg-purple-50 text-purple-600'
                                : 'bg-indigo-50 text-indigo-600'
                                }`}>
                                {isModalHR ? '🎥 Video Call' : '🤖 AI Assessment'}
                            </div>
                        </div>

                        <form onSubmit={handleSchedule} className="flex flex-col gap-4">

                            {/* Date */}
                            <div>
                                <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-1 block">Interview Date</label>
                                <input
                                    required
                                    type="date"
                                    className="w-full p-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>

                            {/* Time row */}
                            <div className={`grid gap-4 ${!isModalHR ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-1 block">Start Time</label>
                                    <input
                                        required
                                        type="time"
                                        className="w-full p-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                        value={formData.time}
                                        onChange={e => setFormData({ ...formData, time: e.target.value })}
                                    />
                                </div>

                                {/* "Valid Until" only for AI rounds */}
                                {!isModalHR && (
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-1 block">Valid Until</label>
                                        <input
                                            type="time"
                                            className="w-full p-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                            value={formData.validUntil}
                                            onChange={e => setFormData({ ...formData, validUntil: e.target.value })}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* ── Meeting Link: ONLY for HR rounds ── */}
                            {isModalHR && (
                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-1 block">
                                        Meeting Link <span className="text-red-500">*</span> (Zoom / Meet / Teams)
                                    </label>
                                    <input
                                        required
                                        type="url"
                                        placeholder="https://meet.google.com/..."
                                        className="w-full p-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-purple-500 transition-all"
                                        value={formData.link}
                                        onChange={e => setFormData({ ...formData, link: e.target.value })}
                                    />
                                </div>
                            )}

                            {/* Additional Notes */}
                            <div>
                                <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-1 block">Additional Notes (Optional)</label>
                                <textarea
                                    placeholder="Any specific instructions for the candidate..."
                                    className="w-full p-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                                    rows={2}
                                    value={formData.notes}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>

                            {/* Info banner */}
                            <div className={`p-4 rounded-2xl border mt-2 ${isModalHR ? 'bg-purple-50/50 border-purple-100' : 'bg-blue-50/50 border-blue-100'}`}>
                                <p className={`text-[10px] font-bold leading-relaxed ${isModalHR ? 'text-purple-700' : 'text-blue-700'}`}>
                                    {isModalHR
                                        ? '📧 Candidate will receive an email with the meeting link. This is a manual video interview round.'
                                        : '🤖 This is an AI-proctored assessment. Questions will be automatically generated based on round topic and candidate skills.'}
                                </p>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3 mt-2">
                                <button
                                    type="submit"
                                    className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl font-black uppercase text-xs transition-all shadow-lg"
                                >
                                    Schedule &amp; Notify
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setScheduleIdx(null)}
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 py-3 rounded-2xl font-black uppercase text-xs transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Final Decision Modal ───────────────────────────────────────── */}
            {finalIdx !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl">
                        <h3 className="font-black mb-4 text-lg">Final Decision</h3>
                        <form onSubmit={handleDecision} className="flex flex-col gap-3">
                            {decisionData.decision !== 'Rejected' && (
                                <>
                                    <select
                                        required
                                        className="p-2 border rounded-xl"
                                        value={decisionData.decision}
                                        onChange={e => setDecisionData({ ...decisionData, decision: e.target.value })}
                                    >
                                        <option value="">Select Status</option>
                                        <option value="Selected">Selected</option>
                                    </select>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Salary Offered"
                                        className="p-2 border rounded-xl"
                                        value={decisionData.salary}
                                        onChange={e => setDecisionData({ ...decisionData, salary: e.target.value })}
                                    />
                                    <input
                                        required
                                        type="text"
                                        placeholder="Work Location"
                                        className="p-2 border rounded-xl"
                                        value={decisionData.location}
                                        onChange={e => setDecisionData({ ...decisionData, location: e.target.value })}
                                    />
                                </>
                            )}
                            {decisionData.decision === 'Rejected' && (
                                <input
                                    required
                                    type="text"
                                    placeholder="Reason for rejection"
                                    className="p-2 border rounded-xl"
                                    value={decisionData.reason}
                                    onChange={e => setDecisionData({ ...decisionData, reason: e.target.value })}
                                />
                            )}
                            <div className="flex gap-2 mt-2">
                                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold">
                                    Confirm &amp; Email
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFinalIdx(null)}
                                    className="flex-1 bg-gray-200 py-2 rounded-xl font-bold"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
