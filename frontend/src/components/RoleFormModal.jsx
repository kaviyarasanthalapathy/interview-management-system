import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

const CATEGORIES = ['Software Development', 'Data', 'AI', 'Cloud', 'DevOps', 'Security', 'Testing', 'Design', 'Management', 'Infrastructure'];

const RoleFormModal = ({ isOpen, onClose, onSave, editingRole }) => {
    const [formData, setFormData] = useState({
        roleName: '',
        category: 'Software Development',
        requiredSkills: '',
        optionalSkills: '',
        description: ''
    });

    useEffect(() => {
        if (editingRole) {
            setFormData({
                roleName: editingRole.roleName || '',
                category: editingRole.category || 'Software Development',
                requiredSkills: Array.isArray(editingRole.requiredSkills) ? editingRole.requiredSkills.join(', ') : '',
                optionalSkills: Array.isArray(editingRole.optionalSkills) ? editingRole.optionalSkills.join(', ') : '',
                description: editingRole.description || ''
            });
        } else {
            setFormData({
                roleName: '',
                category: 'Software Development',
                requiredSkills: '',
                optionalSkills: '',
                description: ''
            });
        }
    }, [editingRole, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h3 className="text-2xl font-black text-gray-900">{editingRole ? 'Edit IT Role' : 'Add New IT Role'}</h3>
                        <p className="text-sm text-gray-500 font-medium">Define required skills for resume matching</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl transition-all shadow-sm">
                        <X className="h-6 w-6 text-gray-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Role Name</label>
                            <input
                                required
                                value={formData.roleName}
                                onChange={e => setFormData({ ...formData, roleName: e.target.value })}
                                placeholder="e.g. Full Stack Developer"
                                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-indigo-400 focus:bg-white outline-none transition-all font-bold text-gray-900"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-indigo-400 focus:bg-white outline-none transition-all font-bold text-gray-900 appearance-none"
                            >
                                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Required Skills (Comma separated)</label>
                        <textarea
                            required
                            rows={3}
                            value={formData.requiredSkills}
                            onChange={e => setFormData({ ...formData, requiredSkills: e.target.value })}
                            placeholder="React, Node.js, MongoDB, JavaScript..."
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-indigo-400 focus:bg-white outline-none transition-all font-bold text-gray-900 resize-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Optional Skills</label>
                        <textarea
                            rows={2}
                            value={formData.optionalSkills}
                            onChange={e => setFormData({ ...formData, optionalSkills: e.target.value })}
                            placeholder="Docker, AWS, Redis..."
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-indigo-400 focus:bg-white outline-none transition-all font-bold text-gray-900 resize-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
                        <textarea
                            rows={3}
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Briefly describe the role expectations..."
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:border-indigo-400 focus:bg-white outline-none transition-all font-bold text-gray-900 resize-none"
                        />
                    </div>

                    <div className="pt-4 flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-8 py-4 rounded-2xl bg-gray-100 text-gray-600 font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                        >
                            {editingRole ? 'Update Role' : 'Create Role'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RoleFormModal;
