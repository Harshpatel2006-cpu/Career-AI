import React, { useState } from 'react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import { BookOpen, Loader2, Sparkles, Copy, Download } from 'lucide-react';

const BlueprintGenerator = ({ skill, role }) => {
    const { isDarkMode } = useTheme();
    const [blueprint, setBlueprint] = useState('');
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await api.post('generate-blueprint/', { skill, role });
            setBlueprint(response.data.blueprint);
        } catch (err) {
            alert('Failed to generate blueprint');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(blueprint);
        alert('Copied to clipboard!');
    };

    return (
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'} shadow-xl`}>
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg">
                        <BookOpen className="text-indigo-500" size={24} />
                    </div>
                    <div>
                        <h3 className={`font-black text-lg ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Project Blueprint</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Master {skill}</p>
                    </div>
                </div>
                {blueprint && (
                    <button onClick={copyToClipboard} className="p-2 hover:bg-slate-500/10 rounded-lg transition-colors text-slate-400">
                        <Copy size={18} />
                    </button>
                )}
            </div>

            {!blueprint ? (
                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                    {loading ? 'Architecting...' : 'Generate Mastery Plan'}
                </button>
            ) : (
                <div className={`p-4 rounded-xl font-mono text-sm overflow-y-auto max-h-[400px] whitespace-pre-wrap ${isDarkMode ? 'bg-slate-950 text-slate-300' : 'bg-slate-50 text-slate-700'}`}>
                    {blueprint}
                </div>
            )}
        </div>
    );
};

export default BlueprintGenerator;
