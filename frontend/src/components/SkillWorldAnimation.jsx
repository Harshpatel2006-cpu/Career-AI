import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Sparkles, Cpu, Globe } from 'lucide-react';

const SkillWorldAnimation = ({ isVisible, title = "Entering Skill World", subtitle = "Architecting Identity..." }) => {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] overflow-hidden"
                >
                    {/* Background Grid */}
                    <div className="absolute inset-0 opacity-20" style={{
                        backgroundSize: '40px 40px',
                        backgroundImage: 'linear-gradient(to right, #00ff9d 1px, transparent 1px), linear-gradient(to bottom, #00ff9d 1px, transparent 1px)'
                    }}></div>

                    {/* Scanning Line */}
                    <motion.div
                        animate={{ top: ['0%', '100%'] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 w-full h-[2px] bg-[#00ff9d] shadow-[0_0_15px_#00ff9d] opacity-50 z-10"
                    />

                    {/* Central Icon and Particles */}
                    <div className="relative">
                        <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: [1, 1.2, 1], opacity: 1, rotate: [0, 360] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="p-8 rounded-full bg-[#00ff9d]/10 border border-[#00ff9d]/30 relative z-20 backdrop-blur-3xl"
                        >
                            <Rocket size={64} className="text-[#00ff9d]" />
                        </motion.div>

                        {/* Orbiting Icons */}
                        {[Sparkles, Cpu, Globe].map((Icon, idx) => (
                            <motion.div
                                key={idx}
                                animate={{
                                    rotate: 360,
                                }}
                                transition={{
                                    duration: 4 + idx,
                                    repeat: Infinity,
                                    ease: "linear",
                                }}
                                className="absolute inset-0 flex items-center justify-center"
                            >
                                <motion.div
                                    style={{ translateX: 100 + (idx * 20) }}
                                    className="p-3 rounded-xl bg-black/40 border border-white/10 backdrop-blur-md"
                                >
                                    <Icon size={24} className="text-[#00b8ff]" />
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="mt-12 text-center"
                    >
                        <h2 className="text-4xl font-black text-white font-mono tracking-tighter uppercase mb-2">
                            {title}
                        </h2>
                        <div className="flex items-center justify-center gap-2">
                            <span className="h-[2px] w-8 bg-[#00ff9d]"></span>
                            <p className="text-[#00ff9d] font-mono text-sm uppercase tracking-[0.3em] animate-pulse">
                                {subtitle}
                            </p>
                            <span className="h-[2px] w-8 bg-[#00ff9d]"></span>
                        </div>
                    </motion.div>

                    {/* Floating ambient particles */}
                    {[...Array(20)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-[#00ff9d] rounded-full"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                            }}
                            animate={{
                                opacity: [0.2, 0.8, 0.2],
                                scale: [1, 2, 1],
                                y: [0, -100],
                            }}
                            transition={{
                                duration: 3 + Math.random() * 5,
                                repeat: Infinity,
                                delay: Math.random() * 5,
                            }}
                        />
                    ))}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SkillWorldAnimation;
