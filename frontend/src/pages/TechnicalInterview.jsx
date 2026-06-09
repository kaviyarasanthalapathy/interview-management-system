import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import ContinuousMonitor from '../components/ContinuousMonitor';
import { ClipboardList, CheckCircle, Timer, AlertCircle, Play, FileText, Send } from 'lucide-react';
import CameraVerification from '../components/CameraVerification';

const TechnicalInterview = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [interviewData, setInterviewData] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes
    const [started, setStarted] = useState(false);
    const [isVerified, setIsVerified] = useState(false);

    useEffect(() => {
        const verifyToken = async () => {
            try {
                // Use dynamic-interviews API for robust question handling
                const res = await axios.get(`http://localhost:5000/api/dynamic-interviews/verify/${token}`);
                setInterviewData(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Verification Error:", err);
                toast.error(err.response?.data?.msg || 'Invalid or expired interview link');
                navigate('/');
            }
        };
        verifyToken();
    }, [token, navigate]);

    useEffect(() => {
        if (started && timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
            return () => clearInterval(timer);
        } else if (started && timeLeft === 0) {
            handleSubmit();
        }
    }, [started, timeLeft]);

    const tabSwitches = useRef(0);

    const logEvent = async (eventType, description) => {
        try {
            await axios.post(`http://localhost:5000/api/interviews/log-proctoring/${token}`, { eventType, description });
        } catch (err) { }
    };

    useEffect(() => {
        if (!started || interviewData?.round?.toLowerCase().includes('hr')) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                tabSwitches.current += 1;
                logEvent('Tab Switch', 'Candidate navigated away from the interview tab or minimized the window');
                if (tabSwitches.current === 1) {
                    toast.warning("Warning: Tab switching detected. Please stay on the interview page.", { autoClose: 5000 });
                } else if (tabSwitches.current === 2) {
                    toast.error("Final Warning: Another tab switch detected. Next one will result in suspected malpractice.", { autoClose: 5000 });
                } else if (tabSwitches.current >= 3) {
                    toast.error("Suspected Malpractice: Maximum limit exceeded.", { autoClose: 5000 });
                }
            }
        };

        const handleCopyPaste = (e) => {
            e.preventDefault();
            logEvent('Copy Paste', 'Candidate attempted to copy or paste content');
            toast.warning("Warning: Copying and pasting is not allowed during the assessment.");
        };

        const handleContextMenu = (e) => {
            e.preventDefault();
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        document.addEventListener('copy', handleCopyPaste);
        document.addEventListener('paste', handleCopyPaste);
        document.addEventListener('contextmenu', handleContextMenu);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            document.removeEventListener('copy', handleCopyPaste);
            document.removeEventListener('paste', handleCopyPaste);
            document.removeEventListener('contextmenu', handleContextMenu);
        };
    }, [started, interviewData, token]);

    const handleAnswerChange = (question, value) => {
        setAnswers({ ...answers, [question]: value });
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setSubmitting(true);

        const submissionData = {
            answers: Object.entries(answers).map(([question, answer]) => ({ question, answer }))
        };

        try {
            await axios.post(`http://localhost:5000/api/dynamic-interviews/submit/${token}`, submissionData);
            toast.success('Interview submitted successfully!');
            navigate('/application-tracker');
        } catch (err) {
            console.error("Submission Error:", err);
            toast.error(err.response?.data?.msg || 'Failed to submit interview');
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-bold">Loading interview assessment...</p>
            </div>
        </div>
    );

    if (!started) {
        return (
            <div className="interview-container">
                <header className="interview-header">
                    <div className="header-icon-badge">
                        <ClipboardList className="h-8 w-8 text-blue-600" />
                    </div>
                    <h1>{interviewData?.round || 'Interview Assessment'}</h1>
                    <div className="job-info-pills">
                        <span className="pill company-pill">{interviewData.company}</span>
                        <span className="pill job-pill">{interviewData.jobTitle}</span>
                    </div>
                </header>
                <main className="interview-start-screen">
                    {!isVerified ? (
                        <CameraVerification
                            token={token}
                            isHrRound={interviewData?.round?.toLowerCase().includes('hr')}
                            onVerified={() => setIsVerified(true)}
                        />
                    ) : (
                        <div className="info-card">
                            <div className="info-card-header">
                                <AlertCircle className="h-5 w-5 text-blue-500 mr-2" />
                                <h2>Before You Begin</h2>
                            </div>

                            <div className="instructions-container">
                                <p className="instruction-lead">Please read the following instructions carefully to ensure a smooth assessment process:</p>
                                <ul className="instruction-list">
                                    <li>
                                        <div className="bullet-dot"></div>
                                        <span className="instruction-text">This assessment consists of <strong>{interviewData.questions.length} skill-based questions</strong> tailored to your profile.</span>
                                    </li>
                                    <li>
                                        <div className="bullet-dot"></div>
                                        <span className="instruction-text">You have exactly <strong>30 minutes</strong> to complete all questions. The timer starts immediately.</span>
                                    </li>
                                    <li>
                                        <div className="bullet-dot"></div>
                                        <span className="instruction-text"><strong>Do not refresh</strong> the page or navigate away, as this will result in immediate disqualification.</span>
                                    </li>
                                    <li>
                                        <div className="bullet-dot"></div>
                                        <span className="instruction-text">Select the most appropriate answer for each question. Each question carries 1 mark.</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="start-action-container">
                                <button className="btn-start-now" onClick={() => setStarted(true)}>
                                    <Play className="h-5 w-5 mr-3 fill-current" />
                                    Start Now
                                </button>
                                <p className="start-hint">By clicking "Start Now", your 30-minute session will begin.</p>
                            </div>
                        </div>
                    )}
                </main>

                <style jsx>{`
                    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

                    .interview-container {
                        max-width: 1000px;
                        margin: 0 auto;
                        padding: 60px 24px;
                        font-family: 'Plus Jakarta Sans', sans-serif;
                        background-color: #fcfcfd;
                        min-height: 100vh;
                    }
                    
                    /* Header Styles */
                    .interview-header {
                        text-align: center;
                        margin-bottom: 50px;
                    }
                    .header-icon-badge {
                        width: 64px;
                        height: 64px;
                        background: #eff6ff;
                        border-radius: 20px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0 auto 20px;
                        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
                    }
                    .interview-header h1 {
                        font-size: 2.5rem;
                        font-weight: 800;
                        color: #0f172a;
                        letter-spacing: -0.025em;
                        margin-bottom: 12px;
                    }
                    .job-info-pills {
                        display: flex;
                        gap: 12px;
                        justify-content: center;
                        margin-top: 16px;
                    }
                    .pill {
                        padding: 6px 16px;
                        border-radius: 99px;
                        font-size: 0.875rem;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                    }
                    .company-pill { background: #f1f5f9; color: #475569; }
                    .job-pill { background: #dcfce7; color: #166534; }

                    /* Info Card / Instructions */
                    .info-card {
                        background: white;
                        padding: 48px;
                        border-radius: 32px;
                        box-shadow: 0 20px 50px rgba(0,0,0,0.04);
                        border: 1px solid #f1f5f9;
                        max-width: 700px;
                        margin: 0 auto;
                    }
                    .info-card-header {
                        display: flex;
                        align-items: center;
                        margin-bottom: 24px;
                    }
                    .info-card h2 {
                        font-size: 1.5rem;
                        font-weight: 800;
                        color: #1e293b;
                        margin: 0;
                    }
                    .instruction-lead {
                        color: #64748b;
                        font-weight: 500;
                        margin-bottom: 24px;
                    }
                    .instruction-list {
                        list-style: none;
                        padding: 0;
                        margin: 0 0 40px;
                        display: flex;
                        flex-direction: column;
                        gap: 16px;
                    }
                    .instruction-list li {
                        display: flex;
                        align-items: flex-start;
                        gap: 16px;
                    }
                    .bullet-dot {
                        width: 8px;
                        height: 8px;
                        background: #3b82f6;
                        border-radius: 50%;
                        margin-top: 8px;
                        flex-shrink: 0;
                    }
                    .instruction-text {
                        color: #334155;
                        line-height: 1.6;
                        font-size: 1.05rem;
                    }

                    /* Action Button */
                    .start-action-container {
                        text-align: center;
                        border-top: 1px solid #f1f5f9;
                        padding-top: 40px;
                    }
                    .btn-start-now {
                        background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                        color: white;
                        border: none;
                        padding: 18px 48px;
                        font-size: 1.25rem;
                        font-weight: 800;
                        border-radius: 20px;
                        cursor: pointer;
                        display: inline-flex;
                        align-items: center;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                        box-shadow: 0 10px 25px rgba(37, 99, 235, 0.3);
                    }
                    .btn-start-now:hover {
                        transform: translateY(-4px) scale(1.02);
                        box-shadow: 0 15px 35px rgba(37, 99, 235, 0.4);
                    }
                    .btn-start-now:active {
                        transform: translateY(0) scale(0.98);
                    }
                    .start-hint {
                        margin-top: 16px;
                        font-size: 0.875rem;
                        color: #94a3b8;
                        font-weight: 500;
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="assessment-container">
            {started && <ContinuousMonitor token={token} isHrRound={interviewData?.round?.toLowerCase().includes('hr')} />}
            <header className="assessment-header sticky">
                <div className="header-content">
                    <div className="header-title-group">
                        <FileText className="h-6 w-6 text-blue-600 mr-3" />
                        <h1>{interviewData.jobTitle} Assessment</h1>
                    </div>
                    <div className={`timer ${timeLeft < 300 ? 'warning' : ''}`}>
                        <Timer className="h-5 w-5 mr-2" />
                        {formatTime(timeLeft)}
                    </div>
                </div>
            </header>

            <main className="assessment-form-container">
                <form onSubmit={handleSubmit}>
                    {interviewData.questions.map((q, index) => (
                        <div key={index} className="question-card">
                            <div className="question-header">
                                <span className="question-index">Question {index + 1}</span>
                                <div className="question-skill">Skill: {q.skill}</div>
                            </div>
                            <h3 className="question-text">{q.question}</h3>

                            {q.type === 'mcq' && q.options ? (
                                <div className="options-container">
                                    {q.options.map((option, optIndex) => (
                                        <label key={optIndex} className={`option-label ${answers[q.question] === option ? 'selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name={`question-${index}`}
                                                value={option}
                                                checked={answers[q.question] === option}
                                                onChange={() => handleAnswerChange(q.question, option)}
                                                className="option-input"
                                            />
                                            <span className="option-text">{option}</span>
                                        </label>
                                    ))}
                                </div>
                            ) : (
                                <textarea
                                    required
                                    className="answer-input"
                                    placeholder="Write your technical explanation here..."
                                    value={answers[q.question] || ''}
                                    onChange={(e) => handleAnswerChange(q.question, e.target.value)}
                                    rows={6}
                                />
                            )}
                        </div>
                    ))}
                    <div className="form-actions">
                        <button type="submit" className="btn-submit-final" disabled={submitting}>
                            {submitting ? (
                                <>
                                    <div className="spinner mr-2"></div>
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    Submit Final Assessment
                                    <Send className="h-5 w-5 ml-3" />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </main>

            <style jsx>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

                .assessment-container {
                    max-width: 1000px;
                    margin: 0 auto;
                    padding: 40px 24px 80px;
                    font-family: 'Plus Jakarta Sans', sans-serif;
                    background-color: #fcfcfd;
                    min-height: 100vh;
                }

                .assessment-header.sticky {
                    position: sticky;
                    top: 0;
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(20px);
                    z-index: 100;
                    padding: 24px;
                    border-bottom: 1px solid #f1f5f9;
                    margin-bottom: 40px;
                    border-radius: 0 0 24px 24px;
                }
                .header-content {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .header-title-group {
                    display: flex;
                    align-items: center;
                }
                .header-title-group h1 {
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                }
                .timer {
                    display: flex;
                    align-items: center;
                    font-size: 1.15rem;
                    font-weight: 800;
                    color: #1e293b;
                    background: #f1f5f9;
                    padding: 8px 18px;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                }
                .timer.warning {
                    color: #ef4444;
                    background: #fee2e2;
                    border-color: #fecaca;
                    animation: pulse 1s infinite;
                }

                .question-card {
                    background: white;
                    padding: 40px;
                    border-radius: 24px;
                    margin-bottom: 32px;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.01);
                    border: 1px solid #f1f5f9;
                    transition: border-color 0.3s;
                }
                .question-card:hover { border-color: #dbeafe; }
                .question-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                }
                .question-index {
                    font-size: 0.75rem;
                    font-weight: 800;
                    color: #94a3b8;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                }
                .question-skill {
                    background: #eff6ff;
                    color: #2563eb;
                    padding: 4px 12px;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: 700;
                }
                .question-text {
                    margin: 0 0 24px;
                    color: #1e293b;
                    font-size: 1.35rem;
                    font-weight: 700;
                    line-height: 1.4;
                    letter-spacing: -0.01em;
                }
                .answer-input {
                    width: 100%;
                    padding: 20px;
                    border: 2px solid #f1f5f9;
                    border-radius: 16px;
                    font-family: inherit;
                    font-size: 1.05rem;
                    font-weight: 500;
                    transition: all 0.2s;
                    resize: vertical;
                    min-height: 160px;
                    background: #f8fafc;
                    box-sizing: border-box;
                }
                .answer-input:focus {
                    outline: none;
                    border-color: #3b82f6;
                    background: white;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.05);
                }

                .options-container {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .option-label {
                    display: flex;
                    align-items: center;
                    padding: 16px 20px;
                    background: #f8fafc;
                    border: 2px solid #f1f5f9;
                    border-radius: 16px;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .option-label:hover {
                    background: #f1f5f9;
                    border-color: #cbd5e1;
                }

                .option-label.selected {
                    background: #eff6ff;
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
                }

                .option-input {
                    width: 20px;
                    height: 20px;
                    margin-right: 16px;
                    accent-color: #2563eb;
                }

                .option-text {
                    font-size: 1.05rem;
                    font-weight: 500;
                    color: #334155;
                }

                .btn-submit-final {
                    background: #0f172a;
                    color: white;
                    border: none;
                    padding: 20px 48px;
                    font-size: 1.15rem;
                    font-weight: 800;
                    border-radius: 20px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 40px auto 0;
                    transition: all 0.3s;
                    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
                }
                .btn-submit-final:hover {
                    background: #1e293b;
                    transform: translateY(-2px);
                    box-shadow: 0 15px 30px rgba(0,0,0,0.15);
                }
                .btn-submit-final:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .spinner {
                    width: 20px;
                    height: 20px;
                    border: 3px solid rgba(255,255,255,0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(0.98); }
                    100% { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
};

export default TechnicalInterview;
