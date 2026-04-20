import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    LogOut, Upload, FileText, CheckCircle, TrendingUp,
    Compass, Swords, Palette, Mic, User, Settings,
    ChevronRight, Sparkles, Moon, Sun, Lock, Plus, Loader2,
    Target, Zap, Layout, BookOpen, Send, Globe, Ghost, Cpu
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import Logo from '../components/Logo';
import Sandbox from '../components/Sandbox';
import PortfolioGenerator from '../components/PortfolioGenerator';
import VoiceReflector from '../components/VoiceReflector';
import BlueprintGenerator from '../components/BlueprintGenerator';
import OutreachOptimizer from '../components/OutreachOptimizer';
import MarketPulse from '../components/MarketPulse';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Dashboard = () => {
    const [resume, setResume] = useState(null);
    const [jobRoles, setJobRoles] = useState([]);
    const [selectedRole, setSelectedRole] = useState('');
    const [analysis, setAnalysis] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [savedResumes, setSavedResumes] = useState([]);
    const [loadingResumes, setLoadingResumes] = useState(false);
    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'sandbox', 'blueprint', 'outreach', 'market', 'voice', 'portfolio', 'profile'
    const [userData, setUserData] = useState({ username: '', email: '', password: '' });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

    const { logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();

    useEffect(() => {
        fetchJobRoles();
        fetchProfile();
        fetchSavedResumes();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('auth/profile/');
            setUserData({ ...userData, username: response.data.username, email: response.data.email });
        } catch (err) {
            console.error('Failed to fetch profile');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileMessage({ type: '', text: '' });
        try {
            const updateData = { ...userData };
            if (!updateData.password) delete updateData.password;

            await api.put('auth/profile/', updateData);
            setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });
            setUserData({ ...userData, password: '' }); // Clear password field
        } catch (err) {
            setProfileMessage({ type: 'error', text: 'Failed to update profile. Username might be taken.' });
        } finally {
            setProfileLoading(false);
        }
    };

    const fetchJobRoles = async () => {
        try {
            const response = await api.get('job-roles/');
            setJobRoles(response.data);
        } catch (err) {
            console.error('Failed to fetch job roles');
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        setUploading(true);

        try {
            const response = await api.post('resume/upload/', formData);
            setResume(response.data);
        } catch (err) {
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const fetchSavedResumes = async () => {
        setLoadingResumes(true);
        try {
            const response = await api.get('resumes/');
            setSavedResumes(response.data);
        } catch (err) {
            console.error('Failed to fetch resumes');
        } finally {
            setLoadingResumes(false);
        }
    };

    const handleDeleteResume = async (resumeId) => {
        if (!window.confirm('Are you sure you want to delete this resume?')) return;
        try {
            await api.delete(`resumes/${resumeId}/`);
            setSavedResumes(savedResumes.filter(r => r.id !== resumeId));
            if (resume && resume.id === resumeId) setResume(null);
        } catch (err) {
            alert('Failed to delete resume');
        }
    };

    const handleAnalyze = async () => {
        if (!resume || !selectedRole) return;
        try {
            const response = await api.post('analyze/', {
                resume_id: resume.id,
                job_role_id: selectedRole
            });
            setAnalysis(response.data);
        } catch (err) {
            alert('Analysis failed');
        }
    };

    const handleLogout = () => {
        navigate('/');
        setTimeout(() => {
            logout();
        }, 100);
    };

    const matchData = analysis ? {
        labels: ['Matched', 'Missing'],
        datasets: [{
            data: [analysis.match_percentage, 100 - analysis.match_percentage],
            backgroundColor: ['#6366f1', isDarkMode ? '#1e293b' : '#f1f5f9'],
            hoverBackgroundColor: ['#818cf8', isDarkMode ? '#334155' : '#e2e8f0'],
            borderWidth: 0,
            borderRadius: 10,
            hoverOffset: 15
        }]
    } : null;

    return (
        <div className="flex h-screen bg-[var(--background)] text-[var(--text-main)] selection:bg-indigo-500/30 transition-all duration-700 relative overflow-hidden font-['Outfit']">
            {/* Ambient Intelligence Field */}
            <div className={`absolute top-0 right-0 w-[60%] h-[60%] ${isDarkMode ? 'bg-indigo-600/10' : 'bg-indigo-500/5'} blur-[150px] rounded-full animate-pulse pointer-events-none`} style={{ willChange: 'opacity, transform', transform: 'translateZ(0)' }}></div>
            <div className={`absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] ${isDarkMode ? 'bg-cyan-600/5' : 'bg-cyan-500/5'} blur-[150px] rounded-full pointer-events-none`} style={{ willChange: 'opacity, transform', transform: 'translateZ(0)' }}></div>

            {/* Ambient Noise Overlay */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" style={{ transform: 'translateZ(0)' }}></div>

            {/* Sidebar - Command Center */}
            <aside className="w-80 h-[calc(100vh-2.5rem)] m-5 glass-panel rounded-[3rem] flex flex-col transition-all duration-500 shadow-2xl relative z-20 border-white/5 group/sidebar">
                <div className="p-12 flex items-center justify-between">
                    <Logo textSize="text-2xl" />
                </div>

                <nav className="flex-1 px-8 space-y-3">
                    {React.useMemo(() => [
                        { id: 'overview', icon: Layout, label: 'Dashboard' },
                        { id: 'sandbox', icon: Swords, label: 'Practice Area' },
                        { id: 'blueprint', icon: BookOpen, label: 'Study Plan' },
                        { id: 'outreach', icon: Send, label: 'Networking' },
                        { id: 'market', icon: Globe, label: 'Job Market' },
                        { id: 'voice', icon: Mic, label: 'Interview Prep' },
                        { id: 'portfolio', icon: Palette, label: 'Portfolio' },
                        { id: 'profile', icon: User, label: 'My Profile' }
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center space-x-5 px-6 py-4 rounded-[1.5rem] transition-all duration-500 group relative overflow-hidden ${activeTab === item.id
                                ? (isDarkMode ? 'bg-indigo-600/15 text-white border border-indigo-500/20 shadow-lg shadow-indigo-600/10' : 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20 shadow-lg shadow-indigo-500/10')
                                : (isDarkMode ? 'text-gray-500 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50/50')
                                }`}
                        >
                            {activeTab === item.id && (
                                <>
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 premium-gradient rounded-full"></div>
                                    <div className="absolute inset-0 bg-indigo-500/5 blur-xl"></div>
                                </>
                            )}
                            <item.icon size={22} className={activeTab === item.id ? (isDarkMode ? 'text-indigo-400 scale-110 shadow-glow' : 'text-indigo-600 scale-110 shadow-glow') : `text-gray-500 transition-all group-hover:scale-110 ${isDarkMode ? 'group-hover:text-indigo-300' : 'group-hover:text-blue-600'}`} />
                            <span className={`font-black text-[11px] uppercase tracking-[0.2em] transition-all ${activeTab === item.id ? 'translate-x-1' : ''}`}>{item.label}</span>
                        </button>
                    )), [activeTab])}
                </nav>

                <div className="p-6 space-y-3">
                    <button
                        onClick={toggleTheme}
                        className={`w-full p-5 flex items-center space-x-4 rounded-2xl transition-all duration-300 ${isDarkMode ? 'text-gray-500 hover:bg-white/5 hover:text-yellow-400' : 'text-gray-500 hover:bg-gray-100 hover:text-indigo-600'}`}
                    >
                        {isDarkMode ? <Sun size={20} className="animate-[spin_10s_linear_infinite]" /> : <Moon size={20} />}
                        <span className="font-extrabold text-[11px] uppercase tracking-widest">{isDarkMode ? 'Day Light' : 'Deep Night'}</span>
                    </button>
                    <button
                        onClick={handleLogout}
                        className={`w-full p-5 flex items-center space-x-4 rounded-2xl transition-all duration-300 ${isDarkMode ? 'text-gray-500 hover:bg-red-500/15 hover:text-red-400 border border-transparent hover:border-red-500/20' : 'text-gray-500 hover:bg-red-50 hover:text-red-600'}`}
                    >
                        <LogOut size={20} />
                        <span className="font-extrabold text-[11px] uppercase tracking-widest">Log Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto relative z-10 custom-scrollbar p-12 lg:p-16">
                <div className="max-w-7xl mx-auto">
                    <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-20 gap-8 animate-in slide-in-from-top-12 duration-1000">
                        <div>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-[2px] w-12 premium-gradient shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                                <span className={`text-[11px] font-black uppercase tracking-[0.5em] ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Intelligence Field Node // System v2.5</span>
                            </div>
                            <h2 className="text-6xl font-black tracking-tighter mb-4 text-[var(--text-main)]">
                                {activeTab === 'overview' && 'Dashboard'}
                                {activeTab === 'sandbox' && 'Practice Area'}
                                {activeTab === 'blueprint' && 'Study Plan'}
                                {activeTab === 'outreach' && 'Networking'}
                                {activeTab === 'market' && 'Job Market'}
                                {activeTab === 'voice' && 'Interview Prep'}
                                {activeTab === 'portfolio' && 'Portfolio'}
                                {activeTab === 'profile' && 'My Profile'}
                            </h2>
                            <p className="text-[12px] text-gray-500 font-black uppercase tracking-widest bg-white/5 inline-flex items-center gap-3 px-6 py-2 rounded-full border border-white/5">
                                <Sparkles size={14} className="text-indigo-400" />
                                {activeTab === 'overview' && 'Analyzing your career in real-time'}
                                {activeTab === 'sandbox' && 'Improve your skills with practice'}
                                {activeTab === 'blueprint' && 'Your personalized study roadmap'}
                                {activeTab === 'outreach' && 'Connect with professionals'}
                                {activeTab === 'market' && 'Real-time job market updates'}
                                {activeTab === 'voice' && 'Practice your interview answers'}
                                {activeTab === 'portfolio' && 'Your professional portfolio'}
                                {activeTab === 'profile' && 'Update your profile information'}
                            </p>
                        </div>

                        <div className="flex items-center gap-5">
                            {resume && (
                                <div className="hidden lg:flex items-center space-x-4 px-6 py-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 shadow-lg shadow-indigo-600/10">
                                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Neural Link Syncing</span>
                                </div>
                            )}

                            {/* Header Theme Toggle */}
                            <button
                                onClick={toggleTheme}
                                className={`p-4 rounded-2xl transition-all duration-300 shadow-xl border ${isDarkMode ? 'bg-indigo-500/10 text-yellow-400 border-indigo-500/20 hover:bg-indigo-500/20 shadow-indigo-500/10' : 'bg-white text-indigo-600 border-[var(--border-color)] hover:bg-gray-50'}`}
                                title={isDarkMode ? "Switch to Day Light" : "Switch to Deep Night"}
                            >
                                {isDarkMode ? <Sun size={18} className="animate-[spin_10s_linear_infinite]" /> : <Moon size={18} />}
                            </button>

                            <button
                                onClick={handleLogout}
                                className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] transition-all shadow-xl ${isDarkMode ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 shadow-red-500/10 hover:shadow-red-500/20' : 'bg-red-50 text-red-600 border border-[var(--border-color)] hover:bg-red-100'}`}
                            >
                                <LogOut size={18} />
                                Log Out
                            </button>
                        </div>
                    </header>

                    {/* Dashboard Feed with Enhanced Visuals */}
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                            {/* Left Column: Command Input */}
                            <div className="xl:col-span-4 space-y-12 animate-in slide-in-from-left-12 duration-1000">
                                <section className="glass-panel p-10 rounded-[3rem] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/10 blur-[100px] -mr-24 -mt-24 group-hover:bg-indigo-600/20 transition-all duration-1000"></div>
                                    <h3 className="text-[11px] font-black mb-10 flex items-center gap-4 uppercase tracking-[0.4em] text-indigo-400">
                                        <div className="p-3 bg-indigo-500/15 rounded-2xl border border-indigo-500/30"><Upload size={18} /></div>
                                        Upload Resume
                                    </h3>
                                    <div className={`border-2 border-dashed transition-all duration-700 rounded-[2.5rem] p-12 text-center ${resume ? 'border-indigo-500/40 bg-indigo-500/10' : 'border-white/10 hover:border-indigo-500/40 hover:bg-white/5'}`}>
                                        {resume ? (
                                            <div className="animate-in zoom-in duration-700">
                                                <div className="w-24 h-24 bg-indigo-600/25 rounded-3xl flex items-center justify-center mx-auto mb-8 glass-card border-indigo-500/30">
                                                    <FileText size={48} className="text-indigo-400 drop-shadow-glow" />
                                                </div>
                                                <p className="text-sm font-black mb-2 uppercase tracking-[0.3em] text-[var(--text-main)]">Status: Indexed</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{resume.skills.length} Intelligence sectors deployed</p>

                                                <div className="mt-10 pt-10 border-t border-white/5 flex gap-4">
                                                    <button
                                                        onClick={() => navigate('/resume-builder')}
                                                        className="flex-1 py-4 rounded-[1.5rem] bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/20"
                                                    >
                                                        <Plus size={16} />
                                                        Update
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center">
                                                <label className="cursor-pointer group mb-10">
                                                    <div className="w-24 h-24 bg-white/5 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 group-hover:bg-indigo-600/20 transition-all border border-white/5 glass-card group-hover:scale-105 group-hover:rotate-2">
                                                        <Upload size={40} className={`transition-colors ${isDarkMode ? 'text-gray-600' : 'text-slate-400'} group-hover:text-indigo-400`} />
                                                    </div>
                                                    <p className={`text-[11px] font-black uppercase tracking-[0.4em] transition-all ${isDarkMode ? 'text-gray-500 group-hover:text-[var(--text-main)]' : 'text-slate-400 group-hover:text-[var(--text-main)]'}`}>Deploy Signal</p>
                                                    <input type="file" className="hidden" onChange={handleFileUpload} />
                                                </label>
                                                <div className="pt-8 border-t border-white/5 w-full">
                                                    <button
                                                        onClick={() => navigate('/resume-builder')}
                                                        className="btn-primary w-full py-5 text-[10px] uppercase tracking-[0.4em]"
                                                    >
                                                        <Plus size={18} />
                                                        Create New Resume
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {uploading && (
                                            <div className="mt-8 flex items-center justify-center gap-3">
                                                <Loader2 className="animate-spin text-indigo-400" size={24} />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Processing...</span>
                                            </div>
                                        )}
                                    </div>
                                </section>

                                <section className="glass-panel p-10 rounded-[3rem] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/10 blur-[100px] -mr-24 -mt-24 group-hover:bg-purple-600/20 transition-all duration-1000"></div>
                                    <h3 className="text-[11px] font-black mb-10 flex items-center gap-4 uppercase tracking-[0.4em] text-purple-400 relative z-10">
                                        <div className="p-3 bg-purple-500/15 rounded-2xl border border-purple-500/30"><TrendingUp size={18} /></div>
                                        Analyze Job
                                    </h3>
                                    <div className="space-y-8 relative z-10">
                                        <div className="relative group/select">
                                            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within/select:text-indigo-400 transition-colors">
                                                <Compass size={22} />
                                            </div>
                                            <select
                                                className={`w-full pl-16 pr-12 py-5 ${isDarkMode ? 'bg-white/5 text-white' : 'bg-black/5 text-[var(--text-main)]'} border-2 border-transparent focus:border-indigo-600 focus:bg-white/[0.08] rounded-[1.8rem] outline-none font-black text-sm appearance-none transition-all cursor-pointer shadow-inner`}
                                                value={selectedRole}
                                                onChange={(e) => setSelectedRole(e.target.value)}
                                            >
                                                <option value="" className={isDarkMode ? 'bg-slate-900 text-gray-500' : 'bg-white text-gray-400'}>SELECT TARGET SECTOR</option>
                                                {jobRoles.map(role => (
                                                    <option key={role.id} value={role.id} className={isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>{role.title.toUpperCase()}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 group-focus-within/select:text-indigo-400 transition-colors">
                                                <ChevronRight size={22} className="rotate-90" />
                                            </div>
                                        </div>
                                        <button
                                            disabled={!resume || !selectedRole}
                                            onClick={handleAnalyze}
                                            className="w-full premium-gradient text-white py-6 rounded-[1.8rem] font-black text-[12px] hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-20 disabled:grayscale shadow-[0_20px_40px_rgba(99,102,241,0.3)] uppercase tracking-[0.4em] flex items-center justify-center gap-4"
                                        >
                                            <Sparkles size={20} className="animate-pulse" />
                                            Start Analysis
                                        </button>
                                    </div>
                                </section>
                            </div>

                            {/* Right Column: Output Command Area */}
                            <div className="xl:col-span-8">
                                {analysis ? (
                                    <div className="space-y-12 animate-in slide-in-from-right-12 duration-1000">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                            <div className="glass-panel p-12 rounded-[3.5rem] flex flex-col items-center border-white/5 relative overflow-hidden group">
                                                <div className="absolute inset-0 premium-gradient opacity-0 group-hover:opacity-[0.03] transition-opacity duration-1000"></div>
                                                <h3 className="text-[11px] font-black mb-12 uppercase tracking-[0.5em] text-gray-500">Analysis Result</h3>
                                                <div className="w-64 h-64 relative">
                                                    <div className="absolute inset-0 bg-indigo-500/10 blur-[80px] rounded-full scale-110 group-hover:scale-130 transition-transform duration-1000"></div>
                                                    <Doughnut
                                                        data={matchData}
                                                        options={{
                                                            cutout: '85%',
                                                            plugins: { legend: { display: false }, tooltip: { enabled: true } },
                                                            animation: { duration: 2500, easing: 'easeOutElastic' }
                                                        }}
                                                    />
                                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                        <span className={`text-7xl font-black tracking-tighter shimmer-text leading-none`}>{analysis.match_percentage}%</span>
                                                        <span className="text-[10px] font-black text-indigo-400 mt-3 uppercase tracking-[0.4em]">Integrated</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="glass-panel p-12 rounded-[3.5rem] border-white/5 relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/5 blur-[80px] -mr-24 -mt-24"></div>
                                                <h3 className="text-[11px] font-black mb-10 uppercase tracking-[0.5em] text-gray-500">Missing Skills</h3>
                                                <div className="flex flex-wrap gap-4">
                                                    {analysis.missing_skills.length > 0 ? (
                                                        analysis.missing_skills.map(skill => (
                                                            <div key={skill} className="px-6 py-3 bg-red-500/10 text-red-500 text-[11px] font-black rounded-2xl border border-red-500/20 flex items-center gap-4 uppercase tracking-[0.2em] glass-card hover:bg-red-500/20 transition-all duration-500 hover:scale-105">
                                                                <div className="w-2 h-2 bg-red-500 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.8)] animate-pulse"></div>
                                                                {skill}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="w-full p-12 bg-emerald-500/10 rounded-[2.5rem] border border-emerald-500/20 text-center glass-panel">
                                                            <CheckCircle size={48} className="text-emerald-500 mx-auto mb-6 drop-shadow-glow" />
                                                            <p className="text-emerald-500 font-black text-sm uppercase tracking-[0.4em]">Optimal Matrix Synchronized</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <section className="glass-panel p-12 rounded-[4rem] relative overflow-hidden transition-all duration-700 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] border-white/5">
                                            <div className="absolute top-0 left-0 w-full h-[6px] premium-gradient opacity-60"></div>
                                            <div className="flex justify-between items-center mb-12">
                                                <h3 className="text-3xl font-black uppercase tracking-tighter text-[var(--text-main)]">Skill Analysis Details</h3>
                                                <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                                                    <Target size={24} className="text-indigo-400" />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                {analysis.roadmap.missing_skills_details && analysis.roadmap.missing_skills_details.length > 0 ? (
                                                    analysis.roadmap.missing_skills_details.map((detail, idx) => (
                                                        <div key={idx} className={`p-8 rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-2 glass-card border-white/5 hover:border-indigo-500/30 group/detail`}>
                                                            <div className="flex justify-between items-start mb-6">
                                                                <h4 className="text-xl font-black leading-tight uppercase tracking-tight text-[var(--text-main)] group-hover/detail:text-indigo-400 transition-colors">{detail.skill}</h4>
                                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${detail.importance === 'High' ? 'bg-red-500/15 text-red-500 border border-red-500/20' : 'bg-indigo-500/15 text-indigo-500 border border-indigo-500/20'}`}>
                                                                    {detail.importance}
                                                                </span>
                                                            </div>
                                                            <p className="text-[13px] text-gray-500 mb-8 leading-relaxed font-bold font-['Inter']">
                                                                <span className="text-[10px] text-indigo-400 mr-2 uppercase tracking-[0.2em] font-black block mb-2">Why you need this:</span>
                                                                {detail.reason}
                                                            </p>
                                                            <div className="pt-6 border-t border-dashed border-white/10 mt-auto">
                                                                <div className="flex items-center gap-3">
                                                                    <Cpu size={14} className="text-indigo-500" />
                                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Importance: {detail.requirement_level}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="col-span-2 p-16 text-center text-gray-600 font-black uppercase tracking-[0.4em] animate-pulse">Synthesizing Logic Node...</div>
                                                )}
                                            </div>
                                        </section>
                                    </div>
                                ) : (
                                    <div className="glass-panel h-[700px] rounded-[4rem] border-white/5 flex flex-col items-center justify-center text-gray-600 transition-all duration-700 animate-in fade-in zoom-in-95">
                                        <div className="w-32 h-32 bg-white/5 rounded-[3rem] flex items-center justify-center mb-10 shadow-inner group overflow-hidden relative">
                                            <div className="absolute inset-0 premium-gradient opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                            <Ghost size={64} className="opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all duration-1000 animate-float" />
                                        </div>
                                        <p className="font-black tracking-[0.6em] uppercase text-xs text-gray-600 group-hover:text-indigo-500 transition-colors">Awaiting Neural Signal Stream</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'sandbox' && (
                        <div className="max-w-5xl mx-auto animate-in zoom-in-95 duration-500">
                            <Sandbox
                                skill={analysis?.missing_skills[0] || "JavaScript"}
                                role={analysis?.job_role_name}
                            />
                        </div>
                    )}

                    {activeTab === 'blueprint' && (
                        <div className="max-w-5xl mx-auto animate-in zoom-in-95 duration-500">
                            <BlueprintGenerator
                                skill={analysis?.missing_skills[0] || "Advanced Data Structures"}
                                role={analysis?.job_role_name}
                            />
                        </div>
                    )}

                    {activeTab === 'outreach' && (
                        <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-5 duration-500">
                            <OutreachOptimizer
                                resumeId={resume?.id}
                                targetRole={analysis?.job_role_name || "General Tech Professional"}
                            />
                        </div>
                    )}

                    {activeTab === 'market' && (
                        <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
                            <MarketPulse
                                role={analysis?.job_role_name || "Software Engineer"}
                            />
                        </div>
                    )}

                    {activeTab === 'voice' && (
                        <div className="max-w-5xl mx-auto animate-in slide-in-from-right-5 duration-500">
                            <VoiceReflector />
                        </div>
                    )}

                    {activeTab === 'portfolio' && (
                        <div className="max-w-xl mx-auto animate-in slide-in-from-left-5 duration-500">
                            <PortfolioGenerator resumeId={resume?.id} />
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
                            <div className="bg-[var(--card-bg)] border-[var(--border-color)] p-10 rounded-3xl border shadow-2xl transition-all duration-700">
                                <h3 className="text-2xl font-black mb-8 flex items-center gap-3 text-[var(--text-main)]">
                                    <Settings className="text-indigo-400" />
                                    Profile Update
                                </h3>
                                <form onSubmit={handleProfileUpdate} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-400 mb-2 uppercase tracking-widest">Username</label>
                                            <input
                                                type="text"
                                                className={`w-full ${isDarkMode ? 'bg-slate-800 text-[var(--text-main)]' : 'bg-black/5 text-[var(--text-main)]'} border-none p-4 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold transition-all`}
                                                value={userData.username}
                                                onChange={(e) => setUserData({ ...userData, username: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-400 mb-2 uppercase tracking-widest">Email Address</label>
                                            <input
                                                type="email"
                                                className={`w-full ${isDarkMode ? 'bg-slate-800 text-[var(--text-main)]' : 'bg-black/5 text-[var(--text-main)]'} border-none p-4 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold transition-all`}
                                                value={userData.email}
                                                onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-400 mb-2 uppercase tracking-widest">Update Password</label>
                                        <div className="relative">
                                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                            <input
                                                type="password"
                                                placeholder="Leave blank to keep current"
                                                className={`w-full ${isDarkMode ? 'bg-slate-800 text-[var(--text-main)]' : 'bg-black/5 text-[var(--text-main)]'} border-none pl-12 p-4 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold transition-all`}
                                                value={userData.password}
                                                onChange={(e) => setUserData({ ...userData, password: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    {profileMessage.text && (
                                        <div className={`p-4 rounded-xl text-sm font-bold flex items-center gap-3 animate-in fade-in duration-300 ${profileMessage.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                                            {profileMessage.type === 'success' ? <CheckCircle size={18} /> : <Settings size={18} />}
                                            {profileMessage.text}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={profileLoading}
                                        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black text-sm hover:bg-indigo-700 transition-all disabled:opacity-50 flex items-center justify-center uppercase tracking-widest shadow-lg shadow-indigo-600/20"
                                    >
                                        {profileLoading ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        ) : "Confirm Modifications"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
