import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ArrowLeft, User, Lock, Eye, EyeOff, Loader2, Sparkles, AlertTriangle, LogIn } from 'lucide-react';
import Logo from '../components/Logo';
import SkillWorldAnimation from '../components/SkillWorldAnimation';

const Login = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showAnimation, setShowAnimation] = useState(false);
    const { login } = useAuth();
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectPath = searchParams.get('redirect') || '/dashboard';

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const response = await api.post('auth/login/', formData);
            login(response.data.access);

            // Trigger high-end transition animation
            setShowAnimation(true);
            setTimeout(() => {
                navigate(redirectPath);
            }, 3000);

        } catch (err) {
            console.error('Login error:', err);
            const detail = err.response?.data ? JSON.stringify(err.response.data) : (err.message || 'Unknown error');
            setError(`Login Failed: ${detail}`);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--text-main)] flex items-center justify-center p-6 relative overflow-hidden font-['Outfit'] transition-all duration-700">
            <SkillWorldAnimation
                isVisible={showAnimation}
                title="Authorization Successful"
                subtitle="Logging you in..."
            />
            {/* Ambient Neural Gradients */}
            <div className={`absolute top-[-10%] left-[-10%] w-[50%] h-[50%] ${isDarkMode ? 'bg-indigo-600/15' : 'bg-indigo-200/30'} blur-[150px] rounded-full animate-float`}></div>
            <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] ${isDarkMode ? 'bg-purple-600/10' : 'bg-purple-200/20'} blur-[150px] rounded-full`}></div>

            {/* Ambient Noise Overlay */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

            <div className="w-full max-w-xl relative z-10 animate-in fade-in zoom-in-95 duration-700">
                <div className="text-center mb-12">
                    <Link to="/" className="inline-block hover:scale-105 transition-transform duration-500">
                        <Logo textSize="text-3xl" />
                    </Link>
                </div>

                <div className="glass-panel p-12 rounded-[3.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] border-white/5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-[6px] premium-gradient opacity-60"></div>

                    <div className="mb-12">
                        <h2 className="text-4xl font-black mb-3 tracking-tighter uppercase text-[var(--text-main)]">Log In</h2>
                        <p className="text-sm font-bold uppercase tracking-[0.3em] text-[var(--text-muted)]">Please log in to your account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center gap-4 animate-in slide-in-from-left duration-300">
                                <AlertTriangle size={18} />
                                {error}
                            </div>
                        )}

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.4em] ml-2 text-[var(--text-muted)]">Username</label>
                            <div className="relative group/input">
                                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within/input:text-indigo-400 transition-colors">
                                    <User size={20} />
                                </div>
                                <input
                                    type="text"
                                    name="username"
                                    className="input-field pl-16 py-5"
                                    placeholder="Enter username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.4em] ml-2 text-[var(--text-muted)]">Password</label>
                            <div className="relative group/input">
                                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within/input:text-indigo-400 transition-colors">
                                    <Lock size={20} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="input-field pl-16 py-5"
                                    placeholder="Enter security key"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="absolute right-6 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-indigo-400 transition-colors"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary py-6 text-sm uppercase tracking-[0.4em] shadow-2xl shadow-indigo-600/30 group disabled:opacity-50"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    Log In
                                    <LogIn size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 pt-10 border-t border-white/5 text-center">
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)]">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors underline decoration-2 underline-offset-4 ml-2">
                                Sign Up
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
