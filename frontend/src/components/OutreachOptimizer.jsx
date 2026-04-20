import React, { useState } from 'react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import { Send, Loader2, Copy, Linkedin, Mail, Sparkles } from 'lucide-react';

const OutreachOptimizer = ({ resumeId, targetRole }) => {
    const { isDarkMode } = useTheme();
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [type, setType] = useState('LinkedIn');

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await api.post('optimize-outreach/', {
                resume_id: resumeId,
                target_role: targetRole,
                message_type: type
            });
            setMessage(response.data.message);
        } catch (err) {
            alert('Failed to generate message');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(message);
        alert('Message copied!');
    };

    return (
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'} shadow-xl`}>
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Send className="text-blue-500" size={24} />
                    </div>
                    <div>
                        <h3 className={`font-black text-lg ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Outreach Optimizer</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">For {targetRole}</p>
                    </div>
                </div>
            </div>

            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setType('LinkedIn')}
                    className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${type === 'LinkedIn'
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20'
                        : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                >
                    <Linkedin size={14} /> LinkedIn
                </button>
                <button
                    onClick={() => setType('Email')}
                    className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${type === 'Email'
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                        : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                >
                    <Mail size={14} /> Email
                </button>
            </div>

            {!message ? (
                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles className="text-yellow-300" size={20} />}
                    {loading ? 'Refining Voice...' : 'Generate Connection Request'}
                </button>
            ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className={`p-4 rounded-xl text-sm italic relative group ${isDarkMode ? 'bg-slate-950 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                        {message}
                        <button
                            onClick={copyToClipboard}
                            className="absolute top-2 right-2 p-2 bg-white/10 opacity-0 group-hover:opacity-100 rounded-lg transition-all hover:bg-white/20"
                        >
                            <Copy size={14} />
                        </button>
                    </div>
                    <button
                        onClick={() => setMessage('')}
                        className="w-full text-xs font-black uppercase tracking-widest text-slate-500 hover:text-blue-500 transition-colors"
                    >
                        Try Different Prompt
                    </button>
                </div>
            )}
        </div>
    );
};

export default OutreachOptimizer;
