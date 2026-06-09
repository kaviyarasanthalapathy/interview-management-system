import React, { useState } from 'react';
import { X, Loader2, Target, Briefcase, MapPin, DollarSign, FileText, CheckCircle, ChevronDown, Plus, Trash2, Users } from 'lucide-react';
import axios from '../utils/axiosInstance';
import itRoles from '../data/itRoles';

const PostJobModal = ({ isOpen, onClose, onJobCreated, isEdit = false, jobToEdit = null }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        experience: '',
        location: '',
        salary: '',
        requiredSkills: '',
        industry: '',
        website: '',
        educationLevel: 'Any',
        passoutYear: '',
        minPassingYear: '',
        maxPassingYear: '',
        minExperienceYears: '',
        jobLocationEligibility: 'Any',
        additionalCriteria: '',
        totalVacancies: 1,
        workMode: 'On-site'
    });

    const FRESHER_DEFAULTS = [
        'Aptitude / Basic Technical Test',
        'Basic HR Round',
        'Fundamental Programming Questions',
        'Project Explanation Round'
    ];
    const EXPERIENCED_DEFAULTS = [
        'Advanced Technical Round',
        'Practical Scenario-Based Questions',
        'System Design',
        'Managerial / Team Handling Round',
        'HR Round'
    ];

    const [fresherInterviewFlow, setFresherInterviewFlow] = useState([
        { roundNumber: 1, roundName: 'Aptitude / Basic Technical Test', roundType: 'MCQ', isAutoEvaluated: true, passCriteria: '70', isAutoMove: true },
        { roundNumber: 2, roundName: 'Technical Interview', roundType: 'Technical', isAutoEvaluated: false, passCriteria: '', isAutoMove: false },
        { roundNumber: 3, roundName: 'HR Round', roundType: 'HR', isAutoEvaluated: false, passCriteria: '', isAutoMove: false }
    ]);
    const [experiencedInterviewFlow, setExperiencedInterviewFlow] = useState([
        { roundNumber: 1, roundName: 'Advanced Technical Round', roundType: 'Technical', isAutoEvaluated: true, passCriteria: '80', isAutoMove: true },
        { roundNumber: 2, roundName: 'Practical / Scenario-Based Round', roundType: 'Coding', isAutoEvaluated: false, passCriteria: '', isAutoMove: false },
        { roundNumber: 3, roundName: 'Managerial / Team Fit Round', roundType: 'Managerial', isAutoEvaluated: false, passCriteria: '', isAutoMove: false },
        { roundNumber: 4, roundName: 'HR Round', roundType: 'HR', isAutoEvaluated: false, passCriteria: '', isAutoMove: false }
    ]);

    const [activeInterviewTab, setActiveInterviewTab] = useState('fresher');

    const ROUND_TYPES = [
        'MCQ', 'Fill in the blanks', 'Aptitude', 'Basic Technical',
        'Advanced Technical', 'Coding', 'HR', 'Technical', 'Video call',
        'System Design', 'Managerial', 'Final HR', 'Offline interview',
        'Offer discussion'
    ];

    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedRole, setSelectedRole] = useState('');

    React.useEffect(() => {
        if (isEdit && jobToEdit) {
            setFormData({
                title: jobToEdit.title || '',
                category: jobToEdit.category || '',
                description: jobToEdit.description || '',
                experience: jobToEdit.experience || '',
                location: jobToEdit.location || '',
                salary: jobToEdit.salary || '',
                requiredSkills: Array.isArray(jobToEdit.requiredSkills) ? jobToEdit.requiredSkills.join(', ') : '',
                industry: jobToEdit.industry || '',
                website: jobToEdit.website || '',
                educationLevel: jobToEdit.educationLevel || 'Any',
                passoutYear: jobToEdit.passoutYear || '',
                minPassingYear: jobToEdit.minPassingYear || '',
                maxPassingYear: jobToEdit.maxPassingYear || '',
                minExperienceYears: jobToEdit.minExperienceYears || '',
                jobLocationEligibility: jobToEdit.jobLocationEligibility || 'Any',
                additionalCriteria: jobToEdit.additionalCriteria || '',
                totalVacancies: jobToEdit.totalVacancies || 1,
                workMode: jobToEdit.workMode || 'On-site'
            });
            if (jobToEdit.fresherInterviewFlow?.length) setFresherInterviewFlow(jobToEdit.fresherInterviewFlow);
            if (jobToEdit.experiencedInterviewFlow?.length) setExperiencedInterviewFlow(jobToEdit.experiencedInterviewFlow);

            // Find category and role if it exists in itRoles
            for (const cat in itRoles) {
                const roleObj = itRoles[cat].find(r => r.role === jobToEdit.title);
                if (roleObj) {
                    setSelectedCategory(cat);
                    setSelectedRole(jobToEdit.title);
                    break;
                }
            }
        }
    }, [isEdit, jobToEdit, isOpen]);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCategoryChange = (e) => {
        const cat = e.target.value;
        setSelectedCategory(cat);
        setSelectedRole('');
        setFormData(prev => ({ ...prev, category: cat }));
    };

    const handleRoleChange = (e) => {
        const roleName = e.target.value;
        setSelectedRole(roleName);

        const categoryRoles = itRoles[selectedCategory];
        const roleObj = categoryRoles?.find(r => r.role === roleName);

        if (roleObj) {
            setFormData(prev => ({
                ...prev,
                title: roleName,
                requiredSkills: roleObj.skills.join(', ')
            }));
        } else {
            setFormData(prev => ({ ...prev, title: roleName }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const skillsArray = formData.requiredSkills.split(',').map(s => s.trim()).filter(s => s !== '');
            const user = JSON.parse(localStorage.getItem('user'));

            const payload = {
                ...formData,
                company: user?.companyDetails?.companyName || 'Unknown Company',
                requiredSkills: skillsArray,
                fresherInterviewFlow,
                experiencedInterviewFlow,
                fresherRounds: fresherInterviewFlow.map(r => r.roundName), // For backwards compatibility
                experiencedRounds: experiencedInterviewFlow.map(r => r.roundName)
            };

            if (fresherInterviewFlow.length === 0 || experiencedInterviewFlow.length === 0) {
                setError('Please configure at least one interview round for both Fresher and Experienced candidates.');
                setLoading(false);
                return;
            }

            if (!payload.description || payload.description.trim() === '') {
                throw new Error('Description is required (frontend check)');
            }

            console.log('Sending Job Payload:', payload);

            if (isEdit && jobToEdit?._id) {
                await axios.put(`/jobs/${jobToEdit._id}`, payload);
            } else {
                await axios.post('/jobs', payload);
            }

            onJobCreated();
            onClose();
            setFormData({
                title: '',
                category: '',
                description: '',
                experience: '',
                location: '',
                salary: '',
                requiredSkills: '',
                industry: '',
                website: '',
                educationLevel: 'Any',
                passoutYear: '',
                minPassingYear: '',
                maxPassingYear: '',
                minExperienceYears: '',
                jobLocationEligibility: 'Any',
                additionalCriteria: '',
                totalVacancies: 1,
                workMode: 'On-site'
            });
            setFresherInterviewFlow([
                { roundNumber: 1, roundName: 'Aptitude / Basic Technical Test', roundType: 'MCQ', isAutoEvaluated: true, passCriteria: '70', isAutoMove: true },
                { roundNumber: 2, roundName: 'Technical Interview', roundType: 'Technical', isAutoEvaluated: false, passCriteria: '', isAutoMove: false },
                { roundNumber: 3, roundName: 'HR Round', roundType: 'HR', isAutoEvaluated: false, passCriteria: '', isAutoMove: false }
            ]);
            setExperiencedInterviewFlow([
                { roundNumber: 1, roundName: 'Advanced Technical Round', roundType: 'Technical', isAutoEvaluated: true, passCriteria: '80', isAutoMove: true },
                { roundNumber: 2, roundName: 'Practical / Scenario-Based Round', roundType: 'Coding', isAutoEvaluated: false, passCriteria: '', isAutoMove: false },
                { roundNumber: 3, roundName: 'Managerial / Team Fit Round', roundType: 'Managerial', isAutoEvaluated: false, passCriteria: '', isAutoMove: false },
                { roundNumber: 4, roundName: 'HR Round', roundType: 'HR', isAutoEvaluated: false, passCriteria: '', isAutoMove: false }
            ]);
            setActiveInterviewTab('fresher');
            setSelectedCategory('');
            setSelectedRole('');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to create job');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-gray-100">
                {/* Header */}
                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <div className="flex items-center space-x-4">
                        <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                            <Briefcase className="h-7 w-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                                {isEdit ? 'Update Job Vacancy' : 'Post New Vacancy'}
                            </h2>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                                {isEdit ? 'Update the details for your job posting' : 'Fill in the details to find the best talent'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 rounded-2xl hover:bg-white hover:text-red-500 transition-all text-gray-400 border border-transparent hover:border-gray-100">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
                    {error && (
                        <div className="bg-red-50 text-red-600 px-6 py-4 rounded-2xl text-sm font-bold border border-red-100 flex items-center animate-shake">
                            <span className="h-2 w-2 rounded-full bg-red-600 mr-3"></span>
                            {error}
                        </div>
                    )}

                    <form id="post-job-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Job Category</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Target className="h-5 w-5" />
                                </span>
                                <select
                                    name="category"
                                    required
                                    value={selectedCategory}
                                    onChange={handleCategoryChange}
                                    className="w-full pl-12 pr-10 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold appearance-none"
                                >
                                    <option value="">Select Category</option>
                                    {Object.keys(itRoles).map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                                <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                                    <ChevronDown className="h-5 w-5" />
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Job Role</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Briefcase className="h-5 w-5" />
                                </span>
                                <select
                                    name="title"
                                    required
                                    value={selectedRole}
                                    onChange={handleRoleChange}
                                    disabled={!selectedCategory}
                                    className="w-full pl-12 pr-10 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold appearance-none disabled:opacity-50"
                                >
                                    <option value="">Select Role</option>
                                    {selectedCategory && itRoles[selectedCategory].map(r => (
                                        <option key={r.role} value={r.role}>{r.role}</option>
                                    ))}
                                    <option value="Other">Other (Custom Role)</option>
                                </select>
                                <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                                    <ChevronDown className="h-5 w-5" />
                                </span>
                            </div>
                        </div>

                        {selectedRole === 'Other' && (
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Custom Job Title</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                        <Target className="h-5 w-5" />
                                    </span>
                                    <input
                                        type="text"
                                        name="title"
                                        required
                                        value={formData.title === 'Other' ? '' : formData.title}
                                        onChange={handleChange}
                                        placeholder="Enter custom job title..."
                                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Job Description</label>
                            <div className="relative">
                                <span className="absolute top-4 left-4 text-gray-400">
                                    <FileText className="h-5 w-5" />
                                </span>
                                <textarea
                                    name="description"
                                    required
                                    rows="4"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the role, responsibilities, and team..."
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300 resize-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1 flex items-center">
                                Required Skills
                                <span className="ml-2 text-[9px] text-gray-400 font-bold lowercase normal-case">(comma separated)</span>
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <CheckCircle className="h-5 w-5" />
                                </span>
                                <input
                                    type="text"
                                    name="requiredSkills"
                                    required
                                    value={formData.requiredSkills}
                                    onChange={handleChange}
                                    placeholder="React, Node.js, TypeScript, Docker"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Overall Experience</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Briefcase className="h-5 w-5" />
                                </span>
                                <input
                                    type="text"
                                    name="experience"
                                    required
                                    value={formData.experience}
                                    onChange={handleChange}
                                    placeholder="e.g. 3+ years"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Minimum Experience (Years)</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Target className="h-5 w-5" />
                                </span>
                                <input
                                    type="number"
                                    name="minExperienceYears"
                                    value={formData.minExperienceYears}
                                    onChange={handleChange}
                                    placeholder="e.g. 3"
                                    min="0"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Salary Range</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <DollarSign className="h-5 w-5" />
                                </span>
                                <input
                                    type="text"
                                    name="salary"
                                    required
                                    value={formData.salary}
                                    onChange={handleChange}
                                    placeholder="e.g. $80k - $120k"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Location</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <MapPin className="h-5 w-5" />
                                </span>
                                <input
                                    type="text"
                                    name="location"
                                    required
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Remote or NYC"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Work Mode (Required)</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Target className="h-5 w-5" />
                                </span>
                                <select
                                    name="workMode"
                                    required
                                    value={formData.workMode}
                                    onChange={handleChange}
                                    className="w-full pl-12 pr-10 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold appearance-none"
                                >
                                    <option value="On-site">On-site</option>
                                    <option value="Remote">Remote</option>
                                    <option value="Hybrid">Hybrid</option>
                                </select>
                                <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                                    <ChevronDown className="h-5 w-5" />
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Industry</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <CheckCircle className="h-5 w-5" />
                                </span>
                                <input
                                    type="text"
                                    name="industry"
                                    value={formData.industry}
                                    onChange={handleChange}
                                    placeholder="e.g. EdTech, SaaS"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        {/* NEW ELIGIBILITY FIELDS */}
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Education Level</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Target className="h-5 w-5" />
                                </span>
                                <select
                                    name="educationLevel"
                                    value={formData.educationLevel}
                                    onChange={handleChange}
                                    className="w-full pl-12 pr-10 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold appearance-none"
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
                                <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                                    <ChevronDown className="h-5 w-5" />
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Min Passing Year</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Target className="h-5 w-5" />
                                </span>
                                <input
                                    type="number"
                                    name="minPassingYear"
                                    value={formData.minPassingYear}
                                    onChange={handleChange}
                                    placeholder="e.g. 2022"
                                    min="2000"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Max Passing Year</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Target className="h-5 w-5" />
                                </span>
                                <input
                                    type="number"
                                    name="maxPassingYear"
                                    value={formData.maxPassingYear}
                                    onChange={handleChange}
                                    placeholder="e.g. 2025"
                                    min="2000"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Location Eligibility</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <MapPin className="h-5 w-5" />
                                </span>
                                <select
                                    name="jobLocationEligibility"
                                    value={formData.jobLocationEligibility}
                                    onChange={handleChange}
                                    className="w-full pl-12 pr-10 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold appearance-none"
                                >
                                    <option value="Any">Any</option>
                                    <option value="Remote Only">Remote Only</option>
                                    <option value="On-site">On-site</option>
                                    <option value="Willing to Relocate">Willing to Relocate</option>
                                </select>
                                <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                                    <ChevronDown className="h-5 w-5" />
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Additional Criteria</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <FileText className="h-5 w-5" />
                                </span>
                                <input
                                    type="text"
                                    name="additionalCriteria"
                                    value={formData.additionalCriteria}
                                    onChange={handleChange}
                                    placeholder="e.g. Must have Portfolio"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-gray-900 uppercase tracking-[0.2em] ml-1">Number of Vacancies (Required)</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <Users className="h-5 w-5" />
                                </span>
                                <input
                                    type="number"
                                    name="totalVacancies"
                                    required
                                    min="1"
                                    value={formData.totalVacancies}
                                    onChange={handleChange}
                                    placeholder="e.g. 5"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        {/* INTERVIEW ROUND CONFIGURATION - STYLED TABS */}
                        <div className="pt-4 border-t border-gray-100 md:col-span-2">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                                        <Users className="h-6 w-6 text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Interview Configuration</p>
                                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">Define different flows for Freshers & Experienced</p>
                                    </div>
                                </div>

                                <div className="flex bg-gray-100 p-1.5 rounded-2xl">
                                    <button
                                        type="button"
                                        onClick={() => setActiveInterviewTab('fresher')}
                                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeInterviewTab === 'fresher' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        🎓 Fresher
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveInterviewTab('experienced')}
                                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeInterviewTab === 'experienced' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        💼 Experienced
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {(activeInterviewTab === 'fresher' ? fresherInterviewFlow : experiencedInterviewFlow).map((round, idx) => (
                                    <div key={idx} className={`p-6 rounded-3xl border ${activeInterviewTab === 'fresher' ? 'bg-green-50/30 border-green-100' : 'bg-blue-50/30 border-blue-100'} animate-slideUp`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center space-x-3">
                                                <span className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-black ${activeInterviewTab === 'fresher' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {idx + 1}
                                                </span>
                                                <input
                                                    type="text"
                                                    value={round.roundName}
                                                    onChange={(e) => {
                                                        const newFlow = activeInterviewTab === 'fresher' ? [...fresherInterviewFlow] : [...experiencedInterviewFlow];
                                                        newFlow[idx].roundName = e.target.value;
                                                        activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                                    }}
                                                    placeholder="Round Name (e.g. Initial Screening)"
                                                    className="bg-transparent border-none focus:ring-0 text-gray-900 font-black text-lg p-0 placeholder:text-gray-300 w-full"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newFlow = activeInterviewTab === 'fresher' ? fresherInterviewFlow.filter((_, i) => i !== idx) : experiencedInterviewFlow.filter((_, i) => i !== idx);
                                                    activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                                }}
                                                className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Round Type</label>
                                                <select
                                                    value={round.roundType}
                                                    onChange={(e) => {
                                                        const newFlow = activeInterviewTab === 'fresher' ? [...fresherInterviewFlow] : [...experiencedInterviewFlow];
                                                        newFlow[idx].roundType = e.target.value;
                                                        activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                                    }}
                                                    className="w-full px-4 py-3 rounded-xl bg-white border-gray-100 text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none"
                                                >
                                                    {ROUND_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                                                </select>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Pass Criteria</label>
                                                <input
                                                    type="text"
                                                    value={round.passCriteria}
                                                    onChange={(e) => {
                                                        const newFlow = activeInterviewTab === 'fresher' ? [...fresherInterviewFlow] : [...experiencedInterviewFlow];
                                                        newFlow[idx].passCriteria = e.target.value;
                                                        activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                                    }}
                                                    placeholder="e.g. 70% or Min Score 15"
                                                    className="w-full px-4 py-3 rounded-xl bg-white border-gray-100 text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none placeholder:text-gray-300"
                                                />
                                            </div>

                                            <div className="flex items-center space-x-6 pt-6">
                                                <label className="flex items-center space-x-2 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={round.isAutoEvaluated}
                                                        onChange={(e) => {
                                                            const newFlow = activeInterviewTab === 'fresher' ? [...fresherInterviewFlow] : [...experiencedInterviewFlow];
                                                            newFlow[idx].isAutoEvaluated = e.target.checked;
                                                            activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                                        }}
                                                        className="w-5 h-5 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500 group-hover:scale-110 transition-transform"
                                                    />
                                                    <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest group-hover:text-gray-900 transition-colors">Auto Eval</span>
                                                </label>
                                                <label className="flex items-center space-x-2 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={round.isAutoMove}
                                                        onChange={(e) => {
                                                            const newFlow = activeInterviewTab === 'fresher' ? [...fresherInterviewFlow] : [...experiencedInterviewFlow];
                                                            newFlow[idx].isAutoMove = e.target.checked;
                                                            activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                                        }}
                                                        className="w-5 h-5 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500 group-hover:scale-110 transition-transform"
                                                    />
                                                    <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest group-hover:text-gray-900 transition-colors">Auto Move</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => {
                                        const newFlow = activeInterviewTab === 'fresher' ? [...fresherInterviewFlow] : [...experiencedInterviewFlow];
                                        const nextNumber = newFlow.length + 1;
                                        newFlow.push({
                                            roundNumber: nextNumber,
                                            roundName: `New Round ${nextNumber}`,
                                            roundType: activeInterviewTab === 'fresher' ? 'Basic Technical' : 'Advanced Technical',
                                            isAutoEvaluated: false,
                                            passCriteria: '',
                                            isAutoMove: false
                                        });
                                        activeInterviewTab === 'fresher' ? setFresherInterviewFlow(newFlow) : setExperiencedInterviewFlow(newFlow);
                                    }}
                                    className="w-full py-4 rounded-2xl border-2 border-dashed border-gray-100 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 group"
                                >
                                    <Plus className="h-5 w-5 group-hover:scale-110 transition-transform" />
                                    Add New {activeInterviewTab === 'fresher' ? 'Fresher' : 'Experienced'} Round
                                </button>
                            </div>
                        </div>

                    </form>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-gray-50 bg-gray-50/50 flex justify-end space-x-4">
                    <button
                        onClick={onClose}
                        className="px-8 py-4 rounded-2xl font-bold text-gray-500 hover:bg-white hover:text-gray-900 transition-all border border-transparent hover:border-gray-100"
                    >
                        Discard
                    </button>
                    <button
                        type="submit"
                        form="post-job-form"
                        disabled={loading}
                        className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all hover:-translate-y-1 active:scale-95 flex items-center disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                        {loading ? (isEdit ? 'Updating...' : 'Publishing...') : (isEdit ? 'Update Vacancy' : 'Publish Vacancy')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PostJobModal;
