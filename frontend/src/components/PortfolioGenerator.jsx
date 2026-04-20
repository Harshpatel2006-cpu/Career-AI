import React, { useState } from 'react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import { Download, Eye, Loader2, Rocket, Sparkles } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import SkillWorldAnimation from './SkillWorldAnimation';

const PortfolioGenerator = ({ resumeId }) => {
    const { isDarkMode } = useTheme();
    const [html, setHtml] = useState('');
    const [loading, setLoading] = useState(false);
    const [downloadingPdf, setDownloadingPdf] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await api.post('generate-portfolio/', { resume_id: resumeId });
            setHtml(response.data.html);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Failed to generate portfolio';
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handlePreview = () => {
        setIsAnimating(true);
        setTimeout(() => {
            const blob = new Blob([html], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
            setIsAnimating(false);
        }, 3000);
    };

    const downloadHtml = () => {
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'portfolio.html';
        a.click();
        URL.revokeObjectURL(url);
    };

    const downloadPdf = async () => {
        if (!html) return;
        setDownloadingPdf(true);
        try {
            // Use an iframe to render the full HTML document correctly for capture
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            document.body.appendChild(iframe);

            // Inject the HTML content into the iframe
            const iframeDoc = iframe.contentWindow.document;
            iframeDoc.open();
            iframeDoc.write(html);
            iframeDoc.close();

            // Wait for iframe content to load (especially scripts/styles)
            await new Promise(resolve => {
                iframe.onload = resolve;
                // Fallback timeout in case onload doesn't fire
                setTimeout(resolve, 1000);
            });

            const element = iframeDoc.body;

            const opt = {
                margin: 0,
                filename: 'portfolio.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    allowTaint: false,
                    letterRendering: true,
                    logging: false
                },
                jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait', compress: true }
            };

            await html2pdf().set(opt).from(element).save();

            // Clean up
            document.body.removeChild(iframe);
        } catch (err) {
            console.error('Portfolio PDF Error:', err);
            alert('Failed to generate PDF. The HTML might be too complex or there was a rendering issue.');
        } finally {
            setDownloadingPdf(false);
        }
    };

    return (
        <>
            <SkillWorldAnimation isVisible={isAnimating} />

            <div className="glass-panel p-10 rounded-[2.5rem] shadow-2xl border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/20 transition-all"></div>
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-[10px] font-black flex items-center gap-3 text-white uppercase tracking-[0.3em]">
                        <div className="p-2 bg-orange-500/10 rounded-lg"><Rocket size={14} className="text-orange-400" /></div>
                        Identity deployment
                    </h3>
                    {html && (
                        <div className="flex gap-4">
                            <button
                                onClick={downloadPdf}
                                disabled={downloadingPdf}
                                className="text-orange-400 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50"
                            >
                                <Download size={14} />
                                {downloadingPdf ? 'Syncing PDF...' : 'Export PDF'}
                            </button>
                            <button
                                onClick={downloadHtml}
                                className="text-indigo-400 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors"
                            >
                                <Download size={14} />
                                Assets
                            </button>
                        </div>
                    )}
                </div>

                <p className="text-sm text-gray-500 mb-10 font-bold tracking-tight">
                    Generate a professional hosting-ready portfolio website based on your resume.
                </p>

                {!html ? (
                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="btn-primary w-full py-5 bg-gradient-to-r from-orange-600 to-rose-600 text-[10px] tracking-[0.2em] font-black uppercase"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Architecting Identity...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} />
                                Initialize Deployment
                            </>
                        )}
                    </button>
                ) : (
                    <div className="space-y-6 animate-in zoom-in-95 duration-500">
                        <div className="relative group overflow-hidden rounded-[2rem] border border-indigo-500/20 bg-indigo-500/5 glass-card">
                            <div className="h-48 flex flex-col items-center justify-center p-8">
                                <Rocket className="text-indigo-500 mb-4 animate-float" size={48} />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Deployment active</p>
                            </div>
                            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-4">
                                <button
                                    onClick={handlePreview}
                                    className="btn-primary px-8 py-4 text-[10px] uppercase tracking-[0.2em]"
                                >
                                    <Eye size={18} /> Launch Preview
                                </button>
                                <div className="flex gap-3">
                                    <button
                                        onClick={downloadPdf}
                                        disabled={downloadingPdf}
                                        className="px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 border border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition-all disabled:opacity-50"
                                    >
                                        <Download size={16} /> {downloadingPdf ? 'Exporting...' : 'PDF'}
                                    </button>
                                    <button
                                        onClick={downloadHtml}
                                        className="px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-all"
                                    >
                                        <Download size={16} /> Assets
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleGenerate}
                            disabled={loading}
                            className="w-full text-gray-500 text-[9px] font-black uppercase tracking-widest hover:text-indigo-400 transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 size={10} className="animate-spin" /> : <Rocket size={10} />}
                            Re-Generate Aesthetic
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default PortfolioGenerator;
