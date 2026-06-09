import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ChevronLeft, Brain, Plus, Trash2, Edit, Save, X,
    AlertCircle, CheckCircle2, RefreshCw, Layers,
    Filter, HelpCircle, Briefcase, User
} from 'lucide-react';
import axios from '../utils/axiosInstance';
import { toast } from 'react-toastify';

const JobQuestionManagement = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [filterRound, setFilterRound] = useState('All');
    const [filterSkill, setFilterSkill] = useState('All');

    const [formLoading, setFormLoading] = useState(false);
    const [formData, setFormData] = useState({
        roundNumber: 1,
        skillName: '',
        questionText: '',
        questionType: 'MCQ',
        options: ['', '', '', ''],
        correctAnswer: '',
        difficultyLevel: 'Intermediate',
        candidateType: 'Fresher'
    });

    useEffect(() => {
        fetchJobDetails();
        fetchQuestions();
    }, [jobId]);

    const fetchJobDetails = async () => {
        try {
            const res = await axios.get(`/jobs/${jobId}`);
            setJob(res.data);
        } catch (err) {
            console.error("Error fetching job:", err);
            toast.error("Failed to load job details");
        }
    };

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`/job-questions/job/${jobId}`);
            setQuestions(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching questions:", err);
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        try {
            setGenerating(true);
            await axios.post(`/job-questions/generate/${jobId}`);
            await fetchQuestions();
            toast.success("AI Questions Generated Successfully!");
            setGenerating(false);
        } catch (err) {
            console.error("Error generating questions:", err);
            toast.error("Failed to generate questions");
            setGenerating(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this question?")) return;
        try {
            await axios.delete(`/job-questions/${id}`);
            setQuestions(questions.filter(q => q._id !== id));
            toast.success("Question deleted");
        } catch (err) {
            toast.error("Failed to delete question");
        }
    };

    const handleEdit = (question) => {
        setEditingQuestion(question);
        setFormData({
            ...question,
            options: question.options && question.options.length > 0 ? question.options : ['', '', '', '']
        });
        setShowAddModal(true);
    };

    const handleAddClick = () => {
        setEditingQuestion(null);
        setFormData({
            roundNumber: 1,
            skillName: job?.requiredSkills?.[0] || '',
            questionText: '',
            questionType: 'MCQ',
            options: ['', '', '', ''],
            correctAnswer: '',
            difficultyLevel: 'Intermediate',
            candidateType: 'Fresher'
        });
        setShowAddModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            if (editingQuestion) {
                const res = await axios.put(`/job-questions/${editingQuestion._id}`, formData);
                setQuestions(questions.map(q => q._id === res.data._id ? res.data : q));
                toast.success("Question updated");
            } else {
                const res = await axios.post(`/job-questions`, { ...formData, jobId });
                setQuestions([...questions, res.data]);
                toast.success("Question added");
            }
            setShowAddModal(false);
        } catch (err) {
            toast.error("Error saving question");
        } finally {
            setFormLoading(false);
        }
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const filteredQuestions = questions.filter(q => {
        const roundMatch = filterRound === 'All' || q.roundNumber.toString() === filterRound;
        const skillMatch = filterSkill === 'All' || q.skillName === filterSkill;
        return roundMatch && skillMatch;
    });

    const uniqueSkills = ['All', ...new Set(questions.map(q => q.skillName))];
    const uniqueRounds = ['All', ...new Set(questions.map(q => q.roundNumber.toString()))].sort();

    if (loading && !questions.length) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fadeIn">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200 shadow-sm group"
                        >
                            <ChevronLeft className="h-6 w-6 text-gray-600 group-hover:text-blue-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                                <Brain className="h-8 w-8 text-blue-600" />
                                Interview <span className="text-blue-600">Generator</span>
                            </h1>
                            <p className="text-gray-500 font-medium">
                                {job ? `Managing questions for ${job.title}` : 'Dynamic AI Question Management'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-sm hover:shadow-xl hover:shadow-blue-200 transition-all disabled:opacity-50"
                        >
                            {generating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                            {generating ? 'GENERATING...' : 'GENERATE AI QUESTIONS'}
                        </button>
                        <button
                            onClick={handleAddClick}
                            className="flex items-center gap-2 bg-white text-gray-900 border border-gray-200 px-6 py-3 rounded-2xl font-black text-sm hover:bg-gray-50 transition-all shadow-sm"
                        >
                            <Plus className="h-4 w-4 text-blue-600" />
                            ADD CUSTOM
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-wrap items-center gap-6 animate-slideUp">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                            <Filter className="h-5 w-5" />
                        </div>
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">Filter By:</h4>
                    </div>

                    <div className="flex items-center gap-4 flex-1 min-w-[300px]">
                        <div className="flex-1">
                            <select
                                value={filterRound}
                                onChange={(e) => setFilterRound(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                            >
                                <option disabled>Round</option>
                                {uniqueRounds.map(r => <option key={r} value={r}>{r === 'All' ? 'All Rounds' : `Round ${r}`}</option>)}
                            </select>
                        </div>
                        <div className="flex-1">
                            <select
                                value={filterSkill}
                                onChange={(e) => setFilterSkill(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                            >
                                <option disabled>Skill</option>
                                {uniqueSkills.map(s => <option key={s} value={s}>{s === 'All' ? 'All Skills' : s}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-6 px-6 border-l border-gray-100">
                        <div className="text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Total Questions</p>
                            <p className="text-xl font-black text-blue-600">{questions.length}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">AI Generated</p>
                            <p className="text-xl font-black text-indigo-600">{questions.filter(q => !q.isCustom).length}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Custom</p>
                            <p className="text-xl font-black text-emerald-600">{questions.filter(q => q.isCustom).length}</p>
                        </div>
                    </div>
                </div>

                {/* Questions Grid */}
                {filteredQuestions.length === 0 ? (
                    <div className="bg-white p-20 rounded-[3rem] border-2 border-dashed border-gray-200 text-center animate-slideUp">
                        <div className="h-24 w-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                            <HelpCircle className="h-12 w-12" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900">No Questions Found</h3>
                        <p className="text-gray-500 mt-2 max-w-md mx-auto font-medium">
                            Generate questions using AI or add custom questions to build your interview pool for this job.
                        </p>
                        <button
                            onClick={handleGenerate}
                            className="mt-8 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
                        >
                            GENERATE NOW
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 animate-slideUp pb-12">
                        {filteredQuestions.map((q, idx) => (
                            <div key={q._id} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                                {/* Decorative Badge */}
                                <div className={`absolute top-0 right-0 px-6 py-2 rounded-bl-3xl text-[10px] font-black uppercase tracking-widest ${q.isCustom ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {q.isCustom ? 'Manual Entry' : 'AI Generated'}
                                </div>

                                <div className="flex flex-col lg:flex-row gap-8">
                                    {/* Sidebar Meta */}
                                    <div className="lg:w-48 flex-shrink-0 space-y-4">
                                        <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Layers className="h-3 w-3 text-blue-500" />
                                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Round</span>
                                            </div>
                                            <p className="text-lg font-black text-gray-900">Round {q.roundNumber}</p>
                                        </div>

                                        <div className="bg-blue-50/50 p-4 rounded-3xl border border-blue-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Brain className="h-3 w-3 text-indigo-500" />
                                                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Skill</span>
                                            </div>
                                            <p className="text-xs font-black text-indigo-700 truncate">{q.skillName}</p>
                                        </div>

                                        <div className="flex flex-col gap-2 pt-2">
                                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-center border ${q.difficultyLevel === 'Basic' ? 'bg-green-50 text-green-600 border-green-100' :
                                                    q.difficultyLevel === 'Intermediate' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                                                        'bg-rose-50 text-rose-600 border-rose-100'
                                                }`}>
                                                {q.difficultyLevel}
                                            </span>
                                            <span className="px-4 py-1.5 rounded-full bg-gray-50 text-gray-500 border border-gray-100 text-[9px] font-black uppercase tracking-widest text-center">
                                                {q.candidateType}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Question Content */}
                                    <div className="flex-1 space-y-6">
                                        <div className="space-y-2">
                                            <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">{q.questionType} QUESTION</span>
                                            <h4 className="text-xl font-bold text-gray-800 leading-tight">
                                                {q.questionText}
                                            </h4>
                                        </div>

                                        {q.options && q.options.length > 0 && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {q.options.map((opt, i) => (
                                                    <div
                                                        key={i}
                                                        className={`p-4 rounded-2xl border text-sm font-medium transition-all ${opt === q.correctAnswer
                                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 ring-2 ring-emerald-500/20'
                                                                : 'bg-gray-50 border-gray-100 text-gray-600'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <span className={`h-6 w-6 rounded-lg flex items-center justify-center text-[10px] font-black ${opt === q.correctAnswer ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'
                                                                }`}>
                                                                {String.fromCharCode(65 + i)}
                                                            </span>
                                                            {opt}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {q.explanation && (
                                            <div className="bg-yellow-50/50 p-4 rounded-2xl border border-yellow-100 flex items-start gap-3">
                                                <AlertCircle className="h-4 w-4 text-yellow-600 mt-1 flex-shrink-0" />
                                                <div>
                                                    <p className="text-[10px] font-black text-yellow-700 uppercase tracking-widest mb-1">AI Explanation</p>
                                                    <p className="text-xs text-yellow-800 font-medium italic">{q.explanation}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-row lg:flex-col justify-end gap-2 lg:w-16">
                                        <button
                                            onClick={() => handleEdit(q)}
                                            className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                        >
                                            <Edit className="h-5 w-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(q._id)}
                                            className="p-3 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-[3rem] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-slideUp">
                        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                                    {editingQuestion ? 'Edit Question' : 'Add New Question'}
                                </h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                                    Manage technical interview details
                                </p>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200">
                                <X className="h-6 w-6 text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Round Number</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formData.roundNumber}
                                        onChange={(e) => setFormData({ ...formData, roundNumber: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Skill Category</label>
                                    <select
                                        required
                                        value={formData.skillName}
                                        onChange={(e) => setFormData({ ...formData, skillName: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                    >
                                        <option value="">Select Skill</option>
                                        {job?.requiredSkills?.map(s => <option key={s} value={s}>{s}</option>)}
                                        <option value="General">General/Soft Skills</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Candidate Type</label>
                                    <select
                                        value={formData.candidateType}
                                        onChange={(e) => setFormData({ ...formData, candidateType: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                    >
                                        <option value="Fresher">Fresher</option>
                                        <option value="Experienced">Experienced</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Difficulty</label>
                                    <select
                                        value={formData.difficultyLevel}
                                        onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                                    >
                                        <option value="Basic">Basic</option>
                                        <option value="Intermediate">Intermediate</option>
                                        <option value="Advanced">Advanced</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Question Type</label>
                                <div className="flex bg-gray-100 p-1 rounded-2xl">
                                    {['MCQ', 'Short Answer', 'Scenario Based'].map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, questionType: type })}
                                            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.questionType === type ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Question Text</label>
                                <textarea
                                    required
                                    rows="3"
                                    value={formData.questionText}
                                    onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                                    placeholder="Enter your technical question here..."
                                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                                />
                            </div>

                            {formData.questionType === 'MCQ' && (
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Options & Correct Answer</label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {formData.options.map((opt, i) => (
                                            <div key={i} className="relative group">
                                                <input
                                                    type="text"
                                                    required
                                                    value={opt}
                                                    onChange={(e) => handleOptionChange(i, e.target.value)}
                                                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                                                    className={`w-full bg-gray-50 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 transition-all ${formData.correctAnswer === opt && opt !== '' ? 'ring-2 ring-emerald-500 bg-emerald-50' : ''}`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, correctAnswer: opt })}
                                                    className={`absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 rounded-lg flex items-center justify-center transition-all ${formData.correctAnswer === opt && opt !== '' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-gray-200 text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-500'}`}
                                                >
                                                    {formData.correctAnswer === opt && opt !== '' ? <CheckCircle2 className="h-4 w-4" /> : String.fromCharCode(65 + i)}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {formData.questionType !== 'MCQ' && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Correct Answer / Key Points</label>
                                    <textarea
                                        required
                                        rows="2"
                                        value={formData.correctAnswer}
                                        onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Explanation (Optional)</label>
                                <textarea
                                    rows="2"
                                    value={formData.explanation || ''}
                                    onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                                />
                            </div>
                        </form>

                        <div className="p-8 border-t border-gray-50 bg-gray-50/50 flex justify-end gap-4">
                            <button
                                type="button"
                                onClick={() => setShowAddModal(false)}
                                className="px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                            >
                                DISCARD
                            </button>
                            <button
                                type="submit"
                                onClick={handleFormSubmit}
                                disabled={formLoading}
                                className="flex items-center gap-2 bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all transform active:scale-95 disabled:opacity-70"
                            >
                                {formLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                {formLoading ? 'SAVING...' : 'SAVE QUESTION'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.5s ease-out;
                }
                .animate-slideUp {
                    animation: slideUp 0.6s ease-out;
                }
            `}</style>
        </div>
    );
};

export default JobQuestionManagement;
