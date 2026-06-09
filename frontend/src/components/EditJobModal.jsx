import React, { useState, useEffect } from 'react';
import { X, Save, Edit, AlertCircle } from 'lucide-react';
import axios from '../utils/axiosInstance';

const EditJobModal = ({ isOpen, onClose, job, onSaveSuccess }) => {
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        company: '',
        location: '',
        salary: '',
        experience: '',
        description: '',
        requiredSkills: '',
        hiringStatus: 'ACTIVE',
        isActive: true,
        totalVacancies: 1,
        jobType: 'Full-time',
        applicationDeadline: '',
        educationLevel: 'Any',
        passoutYear: '',
        minExperienceYears: 0,
        jobLocationEligibility: '',
        workMode: 'On-site'
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (job && isOpen) {
            setFormData({
                title: job.title || '',
                category: job.category || '',
                company: job.company || '',
                location: job.location || '',
                salary: job.salary || '',
                experience: job.experience || '',
                description: job.description || '',
                requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills.join(', ') : (job.requiredSkills || ''),
                hiringStatus: job.hiringStatus || 'ACTIVE',
                isActive: job.isActive !== false,
                totalVacancies: job.totalVacancies || 1,
                jobType: job.jobType || 'Full-time',
                applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split('T')[0] : '',
                educationLevel: job.educationLevel || 'Any',
                passoutYear: job.passoutYear || '',
                minExperienceYears: job.minExperienceYears || 0,
                jobLocationEligibility: job.jobLocationEligibility || '',
                workMode: job.workMode || 'On-site'
            });
            setError('');
        }
    }, [job, isOpen]);

    if (!isOpen || !job) return null;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const payload = {
            ...formData,
            requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
            passoutYear: formData.passoutYear ? Number(formData.passoutYear) : null,
            minExperienceYears: Number(formData.minExperienceYears),
            totalVacancies: Number(formData.totalVacancies)
        };

        try {
            const res = await axios.put(`/jobs/${job._id}`, payload);
            setLoading(false);
            if (onSaveSuccess) onSaveSuccess(res.data);
            onClose();
        } catch (err) {
            console.error('Update err:', err);
            setError(err.response?.data?.msg || 'Error updating job. Ensure you have permission.');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative animate-slideUp">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                        <Edit className="h-5 w-5 text-blue-600" />
                        Edit Job: <span className="text-blue-600 truncate max-w-xs">{job.title}</span>
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 md:p-8 flex-1 custom-scrollbar">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                            <p className="text-sm font-bold">{error}</p>
                        </div>
                    )}

                    <form id="editJobForm" onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Basic Info */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Job Title</label>
                                <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Company Name</label>
                                <input required type="text" name="company" value={formData.company} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Category</label>
                                <input required type="text" name="category" value={formData.category} onChange={handleChange} placeholder="e.g. Software Development" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Location</label>
                                <input required type="text" name="location" value={formData.location} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Salary Package</label>
                                <input type="text" name="salary" value={formData.salary} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Experience Level</label>
                                <input type="text" name="experience" value={formData.experience} onChange={handleChange} placeholder="e.g. 2-4 Years" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Work Mode</label>
                                <select name="workMode" value={formData.workMode} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all">
                                    <option value="On-site">On-site</option>
                                    <option value="Remote">Remote</option>
                                    <option value="Hybrid">Hybrid</option>
                                </select>
                            </div>
                        </div>

                        {/* Status & Hiring Controls */}
                        <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-900 uppercase tracking-wider">Hiring Status</label>
                                <select name="hiringStatus" value={formData.hiringStatus} onChange={handleChange} className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-sm font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 outline-none">
                                    <option value="ACTIVE">ACTIVE (Accepting)</option>
                                    <option value="INACTIVE">INACTIVE (Paused)</option>
                                    <option value="CLOSED">CLOSED (Filled)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-900 uppercase tracking-wider">Job Type</label>
                                <select name="jobType" value={formData.jobType} onChange={handleChange} className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-sm font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 outline-none">
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                    <option value="Remote">Remote</option>
                                    <option value="Contract">Contract</option>
                                    <option value="Internship">Internship</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-900 uppercase tracking-wider">Total Vacancies</label>
                                <input type="number" min="1" name="totalVacancies" value={formData.totalVacancies} onChange={handleChange} className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-sm font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-900 uppercase tracking-wider">Deadline</label>
                                <input type="date" name="applicationDeadline" value={formData.applicationDeadline} onChange={handleChange} className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-sm font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="space-y-2 flex flex-col justify-center">
                                <label className="flex items-center gap-3 cursor-pointer mt-4">
                                    <div className="relative">
                                        <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="sr-only" />
                                        <div className={`block w-14 h-8 rounded-full transition-colors ${formData.isActive ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${formData.isActive ? 'translate-x-6' : ''}`}></div>
                                    </div>
                                    <span className="text-sm font-bold text-gray-700">{formData.isActive ? 'Visible to Users' : 'Hidden'}</span>
                                </label>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Required Skills (Comma separated)</label>
                            <input required type="text" name="requiredSkills" value={formData.requiredSkills} onChange={handleChange} placeholder="React, Node.js, MongoDB" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all focus:bg-white" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Description</label>
                            <textarea required name="description" value={formData.description} onChange={handleChange} rows="5" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all focus:bg-white"></textarea>
                        </div>

                        {/* Eligibility Criteria */}
                        <div className="border-t border-gray-100 pt-6 mt-6">
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Eligibility Criteria</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Education Level</label>
                                    <select
                                        name="educationLevel"
                                        value={formData.educationLevel}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                                    >
                                        <option value="Any">Any</option>
                                        <optgroup label="School Level">
                                            <option value="10th">10th / SSLC</option>
                                            <option value="12th">12th / HSC / Intermediate</option>
                                            <option value="Diploma">Diploma</option>
                                        </optgroup>
                                        <optgroup label="Undergraduate">
                                            <option value="Bachelor's">Bachelor's Degree (Any)</option>
                                            <option value="B.E. CSE">B.E. / B.Tech – Computer Science (CSE)</option>
                                            <option value="B.E. IT">B.E. / B.Tech – Information Technology (IT)</option>
                                            <option value="B.E. ECE">B.E. / B.Tech – Electronics & Communication (ECE)</option>
                                            <option value="B.E. EEE">B.E. / B.Tech – Electrical & Electronics (EEE)</option>
                                            <option value="B.E. EE">B.E. / B.Tech – Electrical Engineering (EE)</option>
                                            <option value="B.E. ME">B.E. / B.Tech – Mechanical Engineering (ME)</option>
                                            <option value="B.E. CE">B.E. / B.Tech – Civil Engineering (CE)</option>
                                            <option value="B.E. AIDS">B.E. / B.Tech – AI & Data Science (AIDS)</option>
                                            <option value="B.E. AIML">B.E. / B.Tech – AI & Machine Learning (AIML)</option>
                                            <option value="B.E. Cyber">B.E. / B.Tech – Cyber Security</option>
                                            <option value="B.E. Chemical">B.E. / B.Tech – Chemical Engineering</option>
                                            <option value="B.E. Biotech">B.E. / B.Tech – Biotechnology</option>
                                            <option value="B.E. Aero">B.E. / B.Tech – Aeronautical Engineering</option>
                                            <option value="B.E. Auto">B.E. / B.Tech – Automobile Engineering</option>
                                            <option value="B.E. Marine">B.E. / B.Tech – Marine Engineering</option>
                                            <option value="B.E. Mechatronics">B.E. / B.Tech – Mechatronics</option>
                                            <option value="B.E. Instrumentation">B.E. / B.Tech – Instrumentation Engineering</option>
                                            <option value="B.Sc">B.Sc (Science)</option>
                                            <option value="B.Com">B.Com (Commerce)</option>
                                            <option value="B.A.">B.A. (Arts)</option>
                                            <option value="BCA">BCA (Computer Applications)</option>
                                            <option value="BBA">BBA (Business Administration)</option>
                                            <option value="B.Arch">B.Arch (Architecture)</option>
                                            <option value="MBBS">MBBS (Medical)</option>
                                        </optgroup>
                                        <optgroup label="Postgraduate">
                                            <option value="Master's">Master's Degree (Any)</option>
                                            <option value="M.E. CSE">M.E. / M.Tech – Computer Science (CSE)</option>
                                            <option value="M.E. IT">M.E. / M.Tech – Information Technology (IT)</option>
                                            <option value="M.E. ECE">M.E. / M.Tech – Electronics & Communication (ECE)</option>
                                            <option value="M.E. EEE">M.E. / M.Tech – Electrical & Electronics (EEE)</option>
                                            <option value="M.E. ME">M.E. / M.Tech – Mechanical Engineering</option>
                                            <option value="M.E. AIDS">M.E. / M.Tech – AI & Data Science</option>
                                            <option value="M.E. AIML">M.E. / M.Tech – AI & Machine Learning</option>
                                            <option value="M.E. Cyber">M.E. / M.Tech – Cyber Security</option>
                                            <option value="M.E. Embedded">M.E. / M.Tech – Embedded Systems</option>
                                            <option value="M.E. VLSI">M.E. / M.Tech – VLSI Design</option>
                                            <option value="M.Sc">M.Sc (Science)</option>
                                            <option value="M.Com">M.Com (Commerce)</option>
                                            <option value="M.A.">M.A. (Arts)</option>
                                            <option value="MCA">MCA (Computer Applications)</option>
                                            <option value="MBA">MBA (Business Administration)</option>
                                            <option value="MS">MS (Master of Science, Abroad)</option>
                                        </optgroup>
                                        <optgroup label="Doctorate">
                                            <option value="PhD">PhD / Doctorate</option>
                                            <option value="PostDoc">Post-Doctoral</option>
                                        </optgroup>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Min Experience (Years)</label>
                                    <input type="number" min="0" name="minExperienceYears" value={formData.minExperienceYears} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Passout Year</label>
                                    <input type="number" name="passoutYear" value={formData.passoutYear} onChange={handleChange} min="2000" max="2030" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Job Location Eligibility</label>
                                    <input type="text" name="jobLocationEligibility" value={formData.jobLocationEligibility} onChange={handleChange} placeholder="e.g. Any, Specific City" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all" />
                                </div>
                            </div>
                        </div>

                    </form>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest text-gray-600 hover:bg-gray-200 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" form="editJobForm" disabled={loading} className="flex items-center gap-2 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">
                        {loading ? 'Saving...' : <><Save className="h-4 w-4" /> Save Changes</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditJobModal;
