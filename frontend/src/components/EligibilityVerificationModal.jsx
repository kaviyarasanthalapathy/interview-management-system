import React, { useState, useEffect } from 'react';
import { X, CheckCircle, XCircle, AlertCircle, ArrowRight } from 'lucide-react';

const EligibilityVerificationModal = ({ isOpen, onClose, job, resume, onProceed }) => {
    if (!isOpen || !job || !resume) return null;

    const [checks, setChecks] = useState([]);
    const [isEligible, setIsEligible] = useState(false);

    useEffect(() => {
        // Evaluate eligibility based on job requirements and resume data
        const analysisResults = resume.analysisResults || {};

        // --- 1. Education Level Check (Hierarchy-aware) ---
        let eduPassed = true;
        const levels = ['Primary', 'Secondary', 'Diploma', 'Undergraduate', 'Postgraduate', 'Doctorate'];
        const userLevel = analysisResults.highestEducationLevel || 'Undergraduate';

        if (job.educationLevel && job.educationLevel !== 'Any') {
            const jobLevel = job.educationLevel;
            const userIdx = levels.indexOf(userLevel);
            const jobIdx = levels.indexOf(jobLevel);
            if (userIdx < jobIdx && jobIdx !== -1) eduPassed = false;
        }

        // 2. Passing Year Validation (Range-aware)
        const userYear = parseInt(analysisResults.passoutYear);
        let yearPassed = true;
        let yearRequiredStr = 'Any';

        const minYear = job.minPassingYear || job.passoutYear;
        const maxYear = job.maxPassingYear;

        if (minYear || maxYear) {
            if (minYear && maxYear) yearRequiredStr = `${minYear} - ${maxYear}`;
            else if (minYear) yearRequiredStr = `${minYear} or later`;
            else if (maxYear) yearRequiredStr = `Up to ${maxYear}`;

            if (isNaN(userYear) || analysisResults.passoutYear === 'not found') {
                yearPassed = false;
            } else {
                if (minYear && userYear < minYear) yearPassed = false;
                if (maxYear && userYear > maxYear) yearPassed = false;
            }
        }

        // 3. Experience Validation
        const userExp = parseInt(analysisResults.experience) || 0;
        let expPassed = true;
        let expRequiredStr = 'Any';
        if (job.minExperienceYears > 0) {
            expRequiredStr = `${job.minExperienceYears}+ Years`;
            if (userExp < job.minExperienceYears) expPassed = false;
        }

        // 4. Location Validation
        const candidateLoc = (analysisResults.location || '').toLowerCase();
        let locPassed = true;
        if (job.jobLocationEligibility && job.jobLocationEligibility !== 'Any') {
            const reqLoc = job.jobLocationEligibility.toLowerCase();
            if (reqLoc !== 'remote only') {
                locPassed = candidateLoc.includes('willing') || candidateLoc.includes('any') || candidateLoc.includes(reqLoc) || reqLoc === 'any' || candidateLoc === '';
            }
        }

        const matchPercentage = job.matchPercentage || 0;
        const skillPassed = matchPercentage >= 50;

        const results = [
            {
                label: 'Education Level',
                required: job.educationLevel || 'Any',
                candidate: analysisResults.highestDegree || userLevel,
                passed: eduPassed
            },
            {
                label: 'Passing Year',
                required: yearRequiredStr,
                candidate: analysisResults.passoutYear || 'Not Found',
                passed: yearPassed
            },
            {
                label: 'Experience',
                required: expRequiredStr,
                candidate: `${userExp} Years`,
                passed: expPassed
            },
            {
                label: 'Location Eligibility',
                required: job.jobLocationEligibility || 'Any',
                candidate: analysisResults.location || 'Not Found',
                passed: locPassed
            },
            {
                label: 'Skill Match Percentage',
                required: 'Minimum 50%',
                candidate: `${matchPercentage}%`,
                passed: skillPassed
            }
        ];

        setChecks(results);
        setIsEligible(results.every(check => check.passed));

    }, [job, resume]);

    return (
        <div className="fixed inset-0 z-[60] overflow-hidden bg-black/60 backdrop-blur-md animate-fadeIn flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-slideUp border border-gray-100/50 flex flex-col max-h-[90vh]">
                <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 text-white relative shrink-0">
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-xl transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                            <AlertCircle className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black">Eligibility Verification</h2>
                            <p className="text-blue-100 text-sm font-medium mt-1">Verifying your profile against {job.company}'s requirements</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
                    <div className="grid gap-4">
                        {checks.map((check, idx) => (
                            <div key={idx} className={`p-4 rounded-2xl border ${check.passed ? 'bg-green-50/50 border-green-100' : 'bg-red-50/50 border-red-100'} flex items-center justify-between`}>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{check.label}</p>
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm font-bold text-gray-900 leading-tight">Required:</span>
                                        <span className="text-sm text-gray-700">{check.required}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm font-bold text-gray-900 leading-tight">Your Profile:</span>
                                        <span className="text-sm text-gray-700">{check.candidate}</span>
                                    </div>
                                </div>
                                <div>
                                    {check.passed ? (
                                        <CheckCircle className="h-8 w-8 text-green-500" />
                                    ) : (
                                        <XCircle className="h-8 w-8 text-red-500" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Skills Breakdown */}
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                        <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Skill Match Details</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-green-50/50 rounded-2xl p-4 border border-green-100">
                                <p className="text-[10px] font-black text-green-900 uppercase tracking-widest mb-3 flex items-center">
                                    <CheckCircle className="h-3 w-3 mr-2" /> Matching Skills
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {job.matchedSkills?.length > 0 ? job.matchedSkills.map((s, i) => (
                                        <span key={i} className="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-lg border border-green-200 uppercase tracking-tight">
                                            {s}
                                        </span>
                                    )) : <span className="text-[10px] text-gray-400 font-bold italic">No matching skills</span>}
                                </div>
                            </div>
                            <div className="bg-red-50/50 rounded-2xl p-4 border border-red-100">
                                <p className="text-[10px] font-black text-red-900 uppercase tracking-widest mb-3 flex items-center">
                                    <X className="h-3 w-3 mr-2 text-red-600" /> Missing Skills
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {job.missingSkills?.length > 0 ? job.missingSkills.map((s, i) => (
                                        <span key={i} className="px-2 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded-lg border border-red-200 uppercase tracking-tight line-through opacity-70">
                                            {s}
                                        </span>
                                    )) : <span className="text-[10px] text-green-600 font-bold italic">Perfect Match!</span>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {!isEligible && (
                        <div className="p-4 bg-red-100 text-red-700 rounded-xl text-sm font-bold flex items-center border border-red-200">
                            <AlertCircle className="h-5 w-5 mr-2 shrink-0" />
                            Your profile does not meet all the eligibility criteria. You cannot proceed with the application.
                        </div>
                    )}
                </div>

                <div className="p-8 border-t border-gray-50 bg-gray-50/50 flex justify-end space-x-4 shrink-0">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            onClose();
                            onProceed();
                        }}
                        disabled={!isEligible}
                        className={`px-8 py-3 rounded-xl font-black text-white flex items-center transition-all ${isEligible ? 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30' : 'bg-gray-400 cursor-not-allowed opacity-70'}`}
                    >
                        Continue to Apply
                        {isEligible && <ArrowRight className="h-4 w-4 ml-2" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EligibilityVerificationModal;
