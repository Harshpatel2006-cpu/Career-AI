import { Target } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Logo = ({ className = "", textSize = "text-2xl" }) => {
    const { isDarkMode } = useTheme();
    return (
        <div className={`flex items-center gap-4 select-none group cursor-default ${className}`}>
            <div className="relative">
                {/* Dynamic Core Node */}
                <div className="w-14 h-14 premium-gradient rounded-3xl flex items-center justify-center relative overflow-hidden transition-all duration-700 group-hover:rotate-[360deg] shadow-[0_0_40px_rgba(99,102,241,0.6)] group-hover:shadow-[0_0_60px_rgba(99,102,241,0.8)]">
                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.4)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_infinite_linear]"></div>
                    <Target className="text-white relative z-10 drop-shadow-lg" size={28} />
                </div>

                {/* Layered Intelligence Rings */}
                <div className="absolute -inset-2 border border-indigo-500/30 rounded-[1.8rem] animate-[spin_10s_linear_infinite] opacity-50"></div>
                <div className="absolute -inset-4 border border-cyan-500/20 rounded-[2.2rem] animate-[spin_15s_linear_infinite_reverse] opacity-30"></div>
                <div className="absolute -inset-6 border border-purple-500/10 rounded-[2.6rem] animate-pulse"></div>

                {/* Reactive Nodes */}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full border-2 border-slate-950 shadow-[0_0_15px_rgba(34,211,238,1)] animate-pulse"></div>
                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-indigo-400 rounded-full border-2 border-slate-950 shadow-[0_0_10px_rgba(99,102,241,1)]"></div>
            </div>

            <div className="flex flex-col">
                <span className={`${textSize} font-black uppercase tracking-[-0.04em] leading-none mb-1 text-[var(--text-main)] group-hover:tracking-[0.02em] transition-all duration-500`}>
                    Career <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400 filter drop-shadow-[0_0_20px_rgba(99,102,241,0.4)]">AI</span>
                </span>
                <div className="flex items-center gap-2 overflow-hidden">
                    <div className={`h-[2px] w-12 ${isDarkMode ? 'bg-indigo-500/40' : 'bg-indigo-500/20'} translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-700`}></div>
                    <span className={`text-[10px] font-black uppercase tracking-[0.5em] ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} opacity-70 group-hover:opacity-100 transition-opacity`}>Career Assistant</span>
                </div>
            </div>
        </div>
    );
};

export default Logo;
