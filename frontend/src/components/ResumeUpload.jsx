import React, { useState } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, FileText, Loader2, Search, Eye } from 'lucide-react';
import axios from '../utils/axiosInstance';

const ResumeUpload = ({ onUploadSuccess, existingResumeId }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState(null);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [resumeId, setResumeId] = useState(null);

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setError(null);
            setUploadSuccess(false);
            setResumeId(null);

            // Trigger automatic upload
            await autoUpload(selectedFile);
        }
    };

    const autoUpload = async (selectedFile) => {
        const formData = new FormData();
        formData.append('resume', selectedFile);

        setUploading(true);
        setError(null);

        try {
            const res = await axios.post('/resumes/upload', formData);

            setResumeId(res.data.resumeId);
            setUploadSuccess(true);

            // Auto-trigger analysis for "as before" behavior
            await performAnalysis(res.data.resumeId);
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.error || err.response?.data?.msg || err.message || "Upload failed. Please try again.";
            setError(msg);

            if (msg.toLowerCase().includes('limit reached')) {
                window.alert("FREE TRIAL LIMIT: You've already used your one free analysis. Please login or register to upload more resumes or update your existing one!");
            }

            setFile(null);
        } finally {
            setUploading(false);
        }
    };

    const performAnalysis = async (id) => {
        setAnalyzing(true);
        setError(null);

        try {
            const res = await axios.post(`/resumes/analyze/${id}`);
            if (onUploadSuccess) {
                onUploadSuccess(res.data);
            }
        } catch (err) {
            console.error(err);
            const statusCode = err.response?.status;
            let errMsg = err.response?.data?.msg || err.message || "Analysis failed. Please try again.";

            // Friendly messages for specific failure modes
            if (statusCode === 422) {
                errMsg = err.response?.data?.msg || "This PDF could not be read. It may be corrupted, scanned (image-only), or password-protected. Please try a different file or re-save it as a standard PDF.";
            } else if (statusCode === 400) {
                errMsg = err.response?.data?.msg || "No readable text found in this file. Try a text-based PDF or DOCX.";
            } else if (statusCode === 500) {
                errMsg = "Server error while analysing. The PDF may be non-standard. Try re-saving it or upload a DOCX instead.";
            }

            setError(errMsg);
            // Reset so they can try a new file
            setFile(null);
            setUploadSuccess(false);
        } finally {
            setAnalyzing(false);
        }
    };

    const handleAnalysis = async () => {
        if (!resumeId) return;
        await performAnalysis(resumeId);
    };

    const handleViewPDF = () => {
        const id = resumeId || existingResumeId;
        if (id) {
            window.open(`http://localhost:5000/api/resumes/download/${id}`, '_blank');
        }
    };

    return (
        <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform transition-all">
            <div className="p-8">
                <div role="presentation" className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-500 relative group
                    ${file ? 'border-blue-400 bg-blue-50/30' : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'}`}
                >
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        disabled={uploading || analyzing}
                    />

                    {file ? (
                        <div className="flex flex-col items-center animate-fadeIn">
                            <div className="relative">
                                <div className="w-20 h-20 bg-white shadow-lg rounded-2xl flex items-center justify-center mb-4 border border-blue-100">
                                    <FileText className={`h-10 w-10 ${uploadSuccess ? 'text-blue-600' : 'text-gray-400'}`} />
                                </div>
                                {uploadSuccess && (
                                    <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1 shadow-lg animate-bounce">
                                        <CheckCircle className="h-5 w-5" />
                                    </div>
                                )}
                                {uploading && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-2xl">
                                        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                                    </div>
                                )}
                            </div>
                            <span className="text-gray-900 font-bold text-lg truncate max-w-[200px]">{file.name}</span>
                            <div className="flex items-center mt-1 space-x-2">
                                <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                <span className="h-1 w-1 bg-gray-300 rounded-full"></span>
                                <span className={`text-xs font-bold uppercase tracking-widest ${uploadSuccess ? 'text-green-600' : 'text-blue-600'}`}>
                                    {uploading ? 'Uploading...' : uploadSuccess ? 'Ready' : 'Selected'}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center py-4">
                            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:scale-110 transition-all duration-500 shadow-inner group-hover:shadow-blue-200">
                                <UploadCloud className="h-10 w-10 text-gray-400 group-hover:text-white transition-colors" />
                            </div>
                            <h4 className="text-gray-900 font-black text-xl mb-1">Upload Resume</h4>
                            <p className="text-gray-400 text-sm font-medium tracking-tight">Drop your PDF here</p>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="mt-6 flex flex-col text-red-600 bg-red-50 p-6 rounded-3xl border border-red-100 animate-slideDown">
                        <div className="flex items-center mb-4">
                            <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
                            <span className="text-sm font-bold tracking-tight">{error}</span>
                        </div>
                        {error.includes('limit reached') && (
                            <div className="flex flex-col sm:flex-row gap-3">
                                <a
                                    href="/login"
                                    className="flex-1 bg-blue-600 text-white text-center py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                                >
                                    Login
                                </a>
                                <a
                                    href="/register"
                                    className="flex-1 bg-white text-blue-600 border border-blue-200 text-center py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-50 transition-colors"
                                >
                                    Register
                                </a>
                            </div>
                        )}
                    </div>
                )}

                <button
                    onClick={handleAnalysis}
                    disabled={!uploadSuccess || analyzing}
                    className={`w-full mt-8 py-5 px-6 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all duration-500 flex items-center justify-center transform active:scale-95
                        ${!uploadSuccess || analyzing
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none border border-gray-100'
                            : 'bg-gray-900 text-white hover:bg-blue-600 hover:shadow-blue-500/40 hover:-translate-y-1'}`}
                >
                    {analyzing ? (
                        <>
                            <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <Search className="h-5 w-5 mr-3 mb-0.5" />
                            Analyze Resume
                        </>
                    )}
                </button>

                {(resumeId || existingResumeId) && (
                    <button
                        onClick={handleViewPDF}
                        className="w-full mt-4 py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border-2 border-blue-100 text-blue-600 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center transform active:scale-95"
                    >
                        <Eye className="h-5 w-5 mr-3 mb-0.5" />
                        View PDF
                    </button>
                )}
            </div>
        </div>
    );
};

export default ResumeUpload;
