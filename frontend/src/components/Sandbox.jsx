import React, { useState } from 'react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import { Code, Send, CheckCircle, AlertCircle } from 'lucide-react';

const Sandbox = ({ skill, role }) => {
    const { isDarkMode } = useTheme();
    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(false);
    const [solution, setSolution] = useState('');
    const [feedback, setFeedback] = useState(null);

    const fetchIssue = async () => {
        setLoading(true);
        try {
            const response = await api.post('sandbox/', { skill, role });
            const data = response.data;
            setIssue(data);
            setSolution(data.buggy_code || '');
            setFeedback(null);
        } catch (err) {
            console.error('Failed to fetch sandbox issue');
        } finally {
            setLoading(false);
        }
    };

    const [submitting, setSubmitting] = useState(false);

    const handleTest = async () => {
        setSubmitting(true);
        setFeedback(null);
        try {
            const response = await api.post('sandbox/validate/', {
                issue_context: issue,
                solution: solution
            });
            setFeedback(response.data);
        } catch (err) {
            console.error('Failed to validate solution');
            setFeedback({
                success: false,
                message: "Validation failed. Please try again later."
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'} text-slate-100 p-6 rounded-2xl shadow-xl border transition-colors duration-300`}>
            <div className="flex justify-between items-center mb-6">
                <h3 className={`text-xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    <Code className="text-indigo-400" />
                    Practice Area: {skill} {role ? `(${role})` : ''}
                </h3>
                <button
                    onClick={fetchIssue}
                    disabled={loading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition shadow-lg shadow-indigo-600/20"
                >
                    {loading ? 'Generating...' : 'Get New Exercise'}
                </button>
            </div>

            {!issue ? (
                <div className="text-center py-12 text-slate-400">
                    <p>Click "Get New Exercise" to practice your {skill} skills {role ? `for ${role}` : ''}.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {issue.error ? (
                        <div className={`${isDarkMode ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-100'} p-6 rounded-xl text-center border`}>
                            <AlertCircle className="mx-auto mb-3 text-red-400" size={32} />
                            <h4 className={`${isDarkMode ? 'text-red-300' : 'text-red-600'} font-bold mb-2`}>Exercise Generation Failed</h4>
                            <p className={`text-sm ${isDarkMode ? 'text-red-200/70' : 'text-red-500'} mb-4`}>{issue.error}</p>
                            <button
                                onClick={fetchIssue}
                                className="text-xs bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'} p-4 rounded-xl border`}>
                                <h4 className="font-semibold text-indigo-400 mb-1">{issue.title || 'Issue Description'}</h4>
                                <p className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} leading-relaxed whitespace-pre-wrap`}>
                                    {issue.description || issue.content}
                                </p>
                            </div>

                            <div>
                                <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>Fix the Bug</h4>
                                <textarea
                                    className={`w-full h-48 ${isDarkMode ? 'bg-slate-950 text-emerald-400 border-slate-800' : 'bg-gray-100 text-slate-900 border-gray-200'} font-mono p-4 rounded-xl border focus:ring-2 focus:ring-emerald-500 outline-none transition-all`}
                                    placeholder="Write your fixed code here..."
                                    value={solution}
                                    onChange={(e) => setSolution(e.target.value)}
                                />
                            </div>

                            {feedback && (
                                <div className={`p-4 rounded-xl flex items-start gap-3 border animate-in fade-in duration-300 ${feedback.success
                                    ? (isDarkMode ? 'bg-emerald-900/30 text-emerald-300 border-emerald-800' : 'bg-emerald-50 text-emerald-700 border-emerald-100')
                                    : (isDarkMode ? 'bg-red-900/30 text-red-300 border-red-800' : 'bg-red-50 text-red-700 border-red-100')}`}>
                                    {feedback.success ? <CheckCircle className="shrink-0" /> : <AlertCircle className="shrink-0" />}
                                    <p className="text-sm font-medium">{feedback.message}</p>
                                </div>
                            )}

                            <button
                                onClick={handleTest}
                                disabled={submitting}
                                className={`w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl ${submitting
                                    ? 'bg-gray-500 cursor-not-allowed'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'}`}
                            >
                                {submitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Submit Solution
                                    </>
                                )}
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default Sandbox;
