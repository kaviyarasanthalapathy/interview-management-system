import React from 'react';
import { X, TrendingUp, CheckCircle, Briefcase, MapPin, DollarSign, ArrowRight, Star } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const JobDetailsModal = ({ isOpen, onClose, job, resumeSkills }) => {
    if (!isOpen || !job) return null;

    // Calculate skill-wise matching percentages
    const calculateSkillMatches = () => {
        const matchedSkills = job.matchingSkills || [];
        const missingSkills = job.missingSkills || [];
        const allSkills = [...matchedSkills, ...missingSkills];
        const totalSkills = allSkills.length;

        if (totalSkills === 0) return [];

        // Each skill gets equal percentage based on total
        const percentagePerSkill = 100 / totalSkills;

        return allSkills.map(skill => {
            const isMatched = matchedSkills.includes(skill);
            return {
                name: skill,
                value: percentagePerSkill,
                matched: isMatched
            };
        });
    };

    const skillData = calculateSkillMatches();

    // Colors for pie chart - different colors for each skill
    const MATCHED_COLORS = ['#10B981', '#3B82F6', '#06B6D4', '#14B8A6', '#8B5CF6'];
    const MISSING_COLORS = ['#EF4444', '#F59E0B', '#F97316', '#DC2626', '#EA580C'];

    const getColor = (skill, index) => {
        if (skill.matched) {
            return MATCHED_COLORS[index % MATCHED_COLORS.length];
        } else {
            return MISSING_COLORS[index % MISSING_COLORS.length];
        }
    };

    const RADIAN = Math.PI / 180;
    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        if (percent < 0.05) return null; // Don't show label if slice is too small

        return (
            <text
                x={x}
                y={y}
                fill="white"
                textAnchor={x > cx ? 'start' : 'end'}
                dominantBaseline="central"
                className="text-xs font-bold"
            >
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };



    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden animate-slideUp">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white relative">
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-xl transition-colors"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h2 className="text-3xl font-black mb-2">{job.title}</h2>
                                <div className="flex items-center space-x-4 text-blue-100">
                                    <span className="font-bold">{job.company}</span>
                                    <span className="flex items-center">
                                        <MapPin className="h-4 w-4 mr-1" />
                                        {job.location}
                                    </span>
                                    {job.salary && (
                                        <span className="flex items-center">
                                            <DollarSign className="h-4 w-4 mr-1" />
                                            {job.salary}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm px-6 py-4 rounded-2xl text-center min-w-[120px]">
                                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Overall Match</p>
                                <p className="text-4xl font-black">{job.matchPercentage}%</p>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Left Column - Pie Chart */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                                        <TrendingUp className="h-6 w-6 mr-2 text-blue-600" />
                                        Skill-Wise Match Analysis
                                    </h3>

                                    {skillData.length > 0 ? (
                                        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                                            <ResponsiveContainer width="100%" height={300}>
                                                <PieChart>
                                                    <Pie
                                                        data={skillData}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={false}
                                                        label={renderCustomizedLabel}
                                                        outerRadius={100}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {skillData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={getColor(entry, index)} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        content={({ active, payload }) => {
                                                            if (active && payload && payload.length) {
                                                                const data = payload[0].payload;
                                                                return (
                                                                    <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                                                                        <p className="font-bold text-gray-900">{data.name}</p>
                                                                        <p className={`font-semibold ${data.matched ? 'text-green-600' : 'text-red-600'}`}>
                                                                            {data.value.toFixed(1)}% - {data.matched ? 'Matched ✓' : 'Missing ✗'}
                                                                        </p>
                                                                    </div>
                                                                );
                                                            }
                                                            return null;
                                                        }}
                                                    />
                                                    <Legend
                                                        verticalAlign="bottom"
                                                        height={36}
                                                        formatter={(value, entry) => {
                                                            const data = entry.payload;
                                                            const icon = data.matched ? '✓' : '✗';
                                                            return (
                                                                <span className={`text-xs font-semibold ${data.matched ? 'text-green-700' : 'text-red-700'}`}>
                                                                    {icon} {value}
                                                                </span>
                                                            );
                                                        }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>

                                            <div className="mt-4 text-center">
                                                <p className="text-sm text-gray-600 font-medium">
                                                    Total Required Skills: {(job.matchingSkills?.length || 0) + (job.missingSkills?.length || 0)}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200 text-center">
                                            <p className="text-gray-500 font-medium">No matching skills found</p>
                                        </div>
                                    )}
                                </div>


                            </div>

                            {/* Right Column - Skills Details */}
                            <div className="space-y-6">
                                {/* Matching Skills */}
                                <div>
                                    <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center">
                                        <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                                        Your Matching Skills
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {job.matchingSkills && job.matchingSkills.length > 0 ? (
                                            job.matchingSkills.map((skill, i) => (
                                                <span key={i} className="px-4 py-2 bg-green-50 text-green-700 text-sm rounded-xl font-bold border border-green-200 flex items-center">
                                                    <CheckCircle className="h-3 w-3 mr-2" />
                                                    {skill}
                                                </span>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 text-sm">No matching skills</p>
                                        )}
                                    </div>
                                </div>

                                {/* Missing Skills */}
                                <div>
                                    <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center">
                                        <Briefcase className="h-5 w-5 mr-2 text-red-600" />
                                        Skills to Learn
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {job.missingSkills && job.missingSkills.length > 0 ? (
                                            job.missingSkills.map((skill, i) => (
                                                <span key={i} className="px-4 py-2 bg-red-50 text-red-700 text-sm rounded-xl font-bold border border-red-200">
                                                    {skill}
                                                </span>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 text-sm">You have all required skills!</p>
                                        )}
                                    </div>
                                </div>

                                {/* Learning Resources */}
                                {job.learningResources && job.learningResources.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center">
                                            <Star className="h-5 w-5 mr-2 text-yellow-500 fill-yellow-500" />
                                            Recommended Learning Resources
                                        </h3>
                                        <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 space-y-3">
                                            {job.learningResources.map((res, i) => (
                                                <a
                                                    key={i}
                                                    href={res.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-between bg-white px-4 py-3 rounded-xl text-blue-700 text-sm font-bold border border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all group"
                                                >
                                                    <span>Learn {res.skill}</span>
                                                    <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Match Summary */}
                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                                    <h4 className="text-lg font-black text-gray-900 mb-3">Match Summary</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600 font-medium">Total Required Skills:</span>
                                            <span className="font-bold text-gray-900">{(job.matchingSkills?.length || 0) + (job.missingSkills?.length || 0)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600 font-medium">Skills You Have:</span>
                                            <span className="font-bold text-green-600">{job.matchingSkills?.length || 0}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600 font-medium">Skills to Learn:</span>
                                            <span className="font-bold text-red-600">{job.missingSkills?.length || 0}</span>
                                        </div>
                                        <div className="pt-2 mt-2 border-t border-blue-200">
                                            <div className="flex justify-between">
                                                <span className="text-gray-900 font-bold">Overall Match:</span>
                                                <span className="font-black text-blue-600 text-lg">{job.matchPercentage}%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetailsModal;
