import React, { useState, useEffect } from 'react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import { TrendingUp, Loader2, Zap, BarChart3, Globe } from 'lucide-react';

const MarketPulse = ({ role }) => {
    const { isDarkMode } = useTheme();
    const [pulse, setPulse] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (role) {
            handleFetch();
        }
    }, [role]);

    const handleFetch = async () => {
        setLoading(true);
        try {
            const response = await api.post('market-pulse/', { role });
            setPulse(response.data);
        } catch (err) {
            console.error('Failed to fetch market pulse');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'} shadow-xl`}>
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-500/10 rounded-lg">
                        <TrendingUp className="text-orange-500" size={24} />
                    </div>
                    <div>
                        <h3 className={`font-black text-lg ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Tech Delta Pulse</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Market Shift: 2025</p>
                    </div>
                </div>
                <button onClick={handleFetch} className={`p-2 rounded-lg transition-colors ${loading ? 'animate-spin' : ''}`}>
                    <Zap size={18} className="text-yellow-500" />
                </button>
            </div>

            {loading && !pulse ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="animate-spin text-orange-500 mb-4" size={32} />
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Scanning Industry Matrix...</p>
                </div>
            ) : pulse ? (
                <div className="space-y-6">
                    <div className={`p-4 rounded-xl border-l-4 border-orange-500 ${isDarkMode ? 'bg-orange-500/5 text-slate-300' : 'bg-orange-50 text-slate-600'} text-xs leading-relaxed font-medium italic`}>
                        "{pulse.summary}"
                    </div>

                    <div className="grid gap-3">
                        {pulse.trends.map((trend, idx) => (
                            <div key={idx} className={`p-4 rounded-xl border transition-all hover:scale-[1.02] ${isDarkMode ? 'bg-slate-800/50 border-slate-700 hover:border-orange-500/50' : 'bg-white border-slate-100 hover:border-orange-200 shadow-sm'}`}>
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className={`font-black text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{trend.title}</h4>
                                    <div className="flex items-center gap-1">
                                        <BarChart3 size={12} className="text-orange-500" />
                                        <span className="text-[10px] font-black text-orange-500">{trend.impact_score}/10</span>
                                    </div>
                                </div>
                                <p className="text-[11px] text-slate-500 leading-normal">{trend.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-2">
                        <Globe size={12} className="text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Talent Index Updated</span>
                    </div>
                </div>
            ) : (
                <div className="text-center py-12">
                    <p className="text-sm text-slate-500">Select a role to see market trends.</p>
                </div>
            )}
        </div>
    );
};

export default MarketPulse;
