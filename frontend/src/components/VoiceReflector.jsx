import React, { useState, useEffect } from 'react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import { Mic, MicOff, Sparkles, Copy, Check } from 'lucide-react';

const VoiceReflector = () => {
    const { isDarkMode } = useTheme();
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [bullets, setBullets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [copiedIndex, setCopiedIndex] = useState(null);

    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Your browser doesn't support speech recognition. Please use Chrome or Edge.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setTranscript(prev => prev + ' ' + finalTranscript);
            }
        };
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
            if (event.error === 'not-allowed') {
                alert('Microphone access was denied. Please check your browser permissions.');
            } else {
                alert('Speech recognition error: ' + event.error);
            }
        };
        recognition.onend = () => setIsListening(false);

        recognition.start();
        window.currentRecognition = recognition;
    };

    const stopListening = () => {
        if (window.currentRecognition) {
            window.currentRecognition.stop();
        }
    };

    const refineDescription = async () => {
        if (!transcript) return;
        setLoading(true);
        try {
            const response = await api.post('reflect-voice/', { text: transcript });
            setBullets(response.data.bullets);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to refine description';
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text, index) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'} p-8 rounded-3xl shadow-xl border transition-colors duration-300`}>
            <h3 className={`text-xl font-black mb-4 flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                <Sparkles className="text-purple-500" />
                Voice Reflector
            </h3>
            <p className="text-sm text-gray-500 mb-8 font-medium">
                Describe your project out loud. AI will turn it into professional resume bullets.
            </p>

            <div className="flex flex-col gap-6">
                <div className="relative group">
                    <textarea
                        className={`w-full p-6 ${isDarkMode ? 'bg-slate-800 text-white border-slate-700' : 'bg-gray-50 text-slate-900 border-gray-100'} border rounded-2xl text-sm focus:ring-2 focus:ring-purple-400 outline-none min-h-[120px] transition-all resize-none shadow-inner`}
                        placeholder="Click the mic and start talking about what you built..."
                        value={transcript}
                        onChange={(e) => setTranscript(e.target.value)}
                    />
                    <button
                        onClick={isListening ? stopListening : startListening}
                        className={`absolute bottom-4 right-4 p-4 rounded-2xl shadow-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-purple-600 text-white hover:bg-purple-700 shadow-purple-600/20'}`}
                    >
                        {isListening ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                </div>

                <button
                    onClick={refineDescription}
                    disabled={loading || !transcript}
                    className="w-full bg-purple-600 text-white py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-purple-700 disabled:bg-gray-200 dark:disabled:bg-slate-800 transition-all shadow-xl shadow-purple-600/20 flex items-center justify-center"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        "Professionalize My Speech"
                    )}
                </button>

                {bullets.length > 0 && (
                    <div className="mt-6 space-y-4 animate-in slide-in-from-bottom-5 duration-500">
                        <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Suggested Professional Bullets</h4>
                        {bullets.map((bullet, index) => (
                            <div key={index} className={`group relative p-5 ${isDarkMode ? 'bg-white/5 border-purple-500/10 text-purple-100' : 'bg-purple-50 border-purple-100 text-purple-900'} border rounded-2xl text-sm leading-relaxed pr-12 transition-all hover:border-purple-500/30`}>
                                {bullet}
                                <button
                                    onClick={() => copyToClipboard(bullet, index)}
                                    className="absolute top-1/2 -translate-y-1/2 right-4 p-2 text-purple-400 hover:text-purple-600 transition-colors"
                                >
                                    {copiedIndex === index ? <Check size={18} /> : <Copy size={18} />}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoiceReflector;
