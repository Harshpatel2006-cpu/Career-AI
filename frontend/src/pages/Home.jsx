import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, ArrowRight, Sparkles, Layout, Zap, FileText, Target, Shield, Cpu } from 'lucide-react';
import Logo from '../components/Logo';

const Home = () => {
    const { isDarkMode, toggleTheme } = useTheme();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleProtectedNavigation = (path) => {
        if (user?.authenticated) {
            navigate(path);
        } else {
            navigate(`/login?redirect=${path}`);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--text-main)] selection:bg-indigo-500 selection:text-white font-['Outfit'] relative overflow-hidden transition-all duration-700">
            {/* Immersive Neural Background */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full h-screen bg-gradient-to-b ${isDarkMode ? 'from-indigo-600/20' : 'from-indigo-500/10'} via-transparent to-transparent opacity-40 blur-[150px]`}></div>
            <div className={`absolute top-[-10%] right-[-10%] w-[50%] h-[50%] ${isDarkMode ? 'bg-indigo-600/15' : 'bg-indigo-200/30'} blur-[150px] rounded-full animate-float`}></div>
            <div className={`absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] ${isDarkMode ? 'bg-purple-600/10' : 'bg-purple-200/20'} blur-[150px] rounded-full`}></div>

            {/* Ambient Noise Overlay for Texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

            {/* Navigation */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${isDarkMode ? 'glass-panel border-white/5' : 'bg-white/80 border-[var(--border-color)]'} border-b backdrop-blur-3xl`}>
                <div className="max-w-7xl mx-auto px-8 lg:px-16">
                    <div className="flex justify-between items-center h-24">
                        <div className="flex items-center">
                            <Logo textSize="text-3xl" />
                        </div>
                        <div className="flex items-center space-x-10">
                            <button
                                onClick={toggleTheme}
                                className={`p-3 rounded-2xl border transition-all duration-500 ${isDarkMode ? 'bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10 hover:scale-110' : 'bg-indigo-500/5 border-indigo-500/10 text-indigo-600 hover:bg-indigo-500/10 hover:scale-110'}`}
                            >
                                {isDarkMode ? <Sun size={22} /> : <Moon size={22} />}
                            </button>
                            <Link to="/login" className="text-xs font-black hover:text-indigo-400 transition-all uppercase tracking-[0.3em] relative group text-[var(--text-main)]">
                                Log In
                                <span className="absolute -bottom-2 left-0 w-0 h-[2px] premium-gradient transition-all group-hover:w-full"></span>
                            </Link>
                            <Link to="/register" className="btn-primary group">
                                Sign Up
                                <Sparkles size={16} className="group-hover:rotate-12 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="pt-64 pb-48 px-8 relative z-10">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="inline-flex items-center space-x-4 px-8 py-3 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-12 animate-in slide-in-from-top-8 duration-1000">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                        <span className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-400">Career AI System v2.5 // Active</span>
                    </div>

                    <h1 className="text-8xl md:text-[11rem] font-black mb-12 tracking-tighter leading-[0.8] animate-in slide-in-from-bottom-12 duration-1000">
                        BUILD YOUR <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-500 filter drop-shadow-[0_0_50px_rgba(99,102,241,0.5)] leading-tight">
                            CAREER.
                        </span>
                    </h1>

                    <p className="max-w-3xl mx-auto text-xl md:text-2xl mb-20 leading-relaxed font-bold animate-in fade-in duration-1000 delay-500 text-[var(--text-muted)]">
                        The best tool for your career. Find your hidden skills, build a great resume, and get the job you want with AI help.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-700">
                        <Link to="/register" className="btn-primary px-16 py-6 text-sm uppercase tracking-[0.4em]">
                            Get Started
                            <ArrowRight size={22} className="ml-2 group-hover:translate-x-2 transition-transform" />
                        </Link>
                        <Link to="/login" className={`px-16 py-6 border rounded-[2rem] text-sm font-black transition-all flex items-center justify-center uppercase tracking-[0.4em] backdrop-blur-md group ${isDarkMode ? 'border-white/10 bg-white/5 hover:bg-white/10 text-white' : 'border-indigo-500/20 bg-white hover:bg-indigo-50 text-indigo-600'}`}>
                            Go to Dashboard
                        </Link>
                    </div>

                    {/* High-Impact Feature Grid */}
                    <div className="mt-64 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                        {[
                            {
                                title: "Resume Maker",
                                icon: FileText,
                                desc: "Create high-quality resumes that get past job filters easily.",
                                color: "indigo",
                                path: "/resume-builder"
                            },
                            {
                                title: "Skill Analysis",
                                icon: Zap,
                                desc: "Find your professional strengths and see what skills you are missing.",
                                color: "cyan",
                                path: "/dashboard"
                            },
                            {
                                title: "Portfolio Site",
                                icon: Layout,
                                desc: "One-click creation of professional websites to show off your work.",
                                color: "purple",
                                path: "/dashboard"
                            },
                            {
                                title: "Interview Practice",
                                icon: Cpu,
                                desc: "Practice for your dream job with real-time AI feedback.",
                                color: "emerald",
                                path: "/dashboard"
                            }
                        ].map((item, i) => (
                            <div key={i} className={`glass-panel p-12 rounded-[3rem] border-[var(--border-color)] ${isDarkMode ? 'hover:border-white/20' : 'hover:border-blue-400 hover:bg-blue-50/50'} transition-all duration-700 group/card relative overflow-hidden hover:-translate-y-4 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)]`}>
                                <div className={`absolute top-0 right-0 w-40 h-40 bg-${item.color}-500/10 blur-[80px] -mr-20 -mt-20 group-hover/card:bg-${item.color}-500/20 transition-all duration-700`}></div>

                                <div className={`w-20 h-20 rounded-[1.8rem] flex items-center justify-center mb-10 bg-${item.color}-500/10 border border-${item.color}-500/20 group-hover/card:scale-110 group-hover/card:rotate-[10deg] transition-all duration-700 ${!isDarkMode ? 'group-hover/card:bg-blue-100/50 group-hover/card:border-blue-400' : ''}`}>
                                    <item.icon className={`${isDarkMode ? `text-${item.color}-400` : `text-${item.color}-600`} ${!isDarkMode ? 'group-hover/card:text-blue-600 transition-colors duration-500' : ''}`} size={36} />
                                </div>

                                <h3 className={`text-2xl font-black mb-6 tracking-tighter transition-colors duration-500 uppercase text-[var(--text-main)] ${!isDarkMode ? 'group-hover/card:text-blue-700' : ''}`}>{item.title}</h3>
                                <p className={`text-[13px] leading-relaxed font-bold mb-10 tracking-tight transition-colors duration-500 text-[var(--text-muted)] ${!isDarkMode ? 'group-hover/card:text-blue-600' : ''}`}>{item.desc}</p>

                                <button
                                    onClick={() => handleProtectedNavigation(item.path)}
                                    className={`inline-flex items-center gap-4 text-[11px] font-black text-${item.color}-500 hover:gap-7 transition-all uppercase tracking-[0.25em]`}
                                >
                                    Go to Dashboard <ArrowRight size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* CTA section with new style */}
            <section className="py-48 relative overflow-hidden">
                <div className={`absolute inset-0 ${isDarkMode ? 'bg-indigo-600/5' : 'bg-indigo-500/5'} animate-pulse`}></div>
                <div className="max-w-7xl mx-auto px-8 lg:px-16 flex flex-col lg:flex-row items-center justify-between gap-16 relative z-10">
                    <div className="space-y-6 text-center lg:text-left">
                        <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase leading-none">Ready to <br /><span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">get started?</span></h2>
                        <p className="font-bold max-w-lg uppercase text-xs tracking-[0.3em] text-[var(--text-muted)]">Join 10,000+ people using AI to improve their careers.</p>
                    </div>
                    <Link to="/register" className="btn-primary px-16 py-7 text-sm uppercase tracking-[0.4em] whitespace-nowrap shadow-2xl shadow-indigo-600/40">
                        Sign Up Now
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-32 px-8 bg-[var(--background)]">
                <div className={`max-w-7xl mx-auto flex flex-col items-center justify-center gap-12 border-t border-[var(--border-color)] pt-32`}>
                    <Logo textSize="text-2xl" />
                    <div className="flex flex-wrap justify-center gap-10 text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
                        <Link to="#" className="hover:text-indigo-400 transition-colors">Terms of Service</Link>
                        <Link to="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</Link>
                        <Link to="#" className="hover:text-indigo-400 transition-colors">Resources</Link>
                    </div>
                    <p className={`text-[10px] font-black uppercase tracking-[0.5em] ${isDarkMode ? 'text-gray-700' : 'text-slate-400'}`}>
                        &copy; 2026 // CAREER AI SYSTEMS // ALL RIGHTS RESERVED
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Home;
