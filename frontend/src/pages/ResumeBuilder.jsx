import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useTheme } from '../context/ThemeContext';
import {
    Save, Download, Plus, Trash2, ChevronLeft,
    User, Briefcase, GraduationCap, Code, Award,
    FileText, Loader2, Eye, List, ChevronDown,
    Camera, UploadCloud, X
} from 'lucide-react';
import html2pdf from 'html2pdf.js';

const ResumeBuilder = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDarkMode } = useTheme();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [savedResumes, setSavedResumes] = useState([]);
    const [showResumesDropdown, setShowResumesDropdown] = useState(false);

    // Resume State
    const [resume, setResume] = useState({
        title: 'Untitled Resume',
        personal_info: {
            fullName: '',
            email: '',
            phone: '',
            linkedin: '',
            website: '',
            location: '',
            photo: ''
        },
        summary: '',
        education: [],
        experience: [],
        skills: [],
        projects: [],
        certifications: []
    });

    const [activeSection, setActiveSection] = useState('personal');
    const previewRef = useRef(null);

    // Camera and Photo State
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);

    const openCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            setIsCameraOpen(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            }, 100);
        } catch (err) {
            console.error('Camera error:', err);
            alert('Could not access camera. Please allow camera permissions.');
        }
    };

    const closeCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setIsCameraOpen(false);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const photoUrl = canvas.toDataURL('image/jpeg', 0.8);
            updatePersonalInfo('photo', photoUrl);
            closeCamera();
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updatePersonalInfo('photo', reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [stream]);

    useEffect(() => {
        if (id) {
            fetchResume(id);
        }
        fetchSavedResumes();
    }, [id]);

    const fetchSavedResumes = async () => {
        try {
            const response = await api.get('resumes/');
            setSavedResumes(response.data);
        } catch (err) {
            console.error('Failed to fetch saved resumes');
        }
    };

    const fetchResume = async (resumeId) => {
        setLoading(true);
        try {
            const response = await api.get(`resumes/${resumeId}/`);
            setResume(response.data);
        } catch (err) {
            console.error("Failed to fetch resume", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (id) {
                await api.put(`resumes/${id}/`, resume);
            } else {
                const response = await api.post('resumes/', resume);
                navigate(`/resume-builder/${response.data.id}`);
            }
            alert('Resume saved successfully!');
            fetchSavedResumes(); // Refresh the saved resumes list
        } catch (err) {
            alert('Failed to save resume');
        } finally {
            setSaving(false);
        }
    };

    const handleDownload = async () => {
        if (!previewRef.current) return;
        setDownloading(true);

        // Use setTimeout to allow the "Generating..." state to render before heavy computation starts
        setTimeout(async () => {
            try {
                const element = previewRef.current;

                // Options for html2pdf - optimized for performance and reliability
                const opt = {
                    margin: [0.3, 0.3, 0.3, 0.3],
                    filename: `${resume.title || 'resume'}.pdf`,
                    image: { type: 'jpeg', quality: 0.95 },
                    html2canvas: {
                        scale: 1.5, // Reduced from 2 to prevent library hangs on some systems
                        useCORS: true,
                        letterRendering: true,
                        allowTaint: false,
                        backgroundColor: '#ffffff'
                    },
                    jsPDF: {
                        unit: 'in',
                        format: 'letter',
                        orientation: 'portrait',
                        compress: true
                    }
                };

                await html2pdf().set(opt).from(element).save();
            } catch (err) {
                console.error('PDF download error:', err);
                alert('Failed to download PDF. Please try again.');
            } finally {
                setDownloading(false);
            }
        }, 100);
    };

    const handleClearHistory = async () => {
        if (!window.confirm('Are you sure you want to delete ALL saved resumes? This action cannot be undone!')) {
            return;
        }

        try {
            // Delete all resumes
            await Promise.all(savedResumes.map(r => api.delete(`resumes/${r.id}/`)));
            setSavedResumes([]);
            setShowResumesDropdown(false);
            alert('All resumes have been deleted successfully!');
            // If current resume was deleted, navigate to builder without ID
            if (id) {
                navigate('/resume-builder');
            }
        } catch (err) {
            console.error('Failed to clear history:', err);
            alert('Failed to clear history. Please try again.');
        }
    };

    // Form Helpers
    const updatePersonalInfo = (field, value) => {
        setResume(prev => ({
            ...prev,
            personal_info: { ...prev.personal_info, [field]: value }
        }));
    };

    const addArrayItem = (field, template) => {
        setResume(prev => ({
            ...prev,
            [field]: [...prev[field], template]
        }));
    };

    const removeArrayItem = (field, index) => {
        setResume(prev => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }));
    };

    const updateArrayItem = (field, index, subField, value) => {
        const newArray = [...resume[field]];
        newArray[index] = { ...newArray[index], [subField]: value };
        setResume(prev => ({ ...prev, [field]: newArray }));
    };

    // Render Form Sections
    const renderFormInfo = () => (
        <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-500">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <User size={20} className="text-indigo-500" /> Personal Information
            </h3>

            {/* Profile Photo Section */}
            <div className="flex gap-6 items-center mb-6 p-4 rounded-xl border border-[var(--border-color)] bg-black/5 dark:bg-slate-800/50">
                <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-indigo-500/50 flex items-center justify-center bg-slate-100 dark:bg-slate-900 shrink-0">
                    {resume.personal_info.photo ? (
                        <>
                            <img src={resume.personal_info.photo} alt="Profile" className="w-full h-full object-cover" />
                            <button 
                                onClick={() => updatePersonalInfo('photo', '')} 
                                className="absolute inset-0 bg-black/50 text-white flex justify-center items-center opacity-0 hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={16} />
                            </button>
                        </>
                    ) : (
                        <User size={32} className="text-slate-400" />
                    )}
                </div>
                <div className="flex flex-col gap-2">
                    <button 
                        onClick={openCamera} 
                        className="text-xs font-bold flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <Camera size={14} /> Take Photo
                    </button>
                    <label className="text-xs font-bold flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-[var(--border-color)] px-4 py-2 rounded-lg cursor-pointer transition-colors">
                        <UploadCloud size={14} /> Upload Image
                        <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </label>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                    placeholder="Full Name"
                    value={resume.personal_info.fullName || ''}
                    onChange={e => updatePersonalInfo('fullName', e.target.value)}
                    className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-black/5 border-[var(--border-color)] text-[var(--text-main)]'} focus:ring-2 ring-indigo-500 outline-none`}
                />
                <input
                    placeholder="Email"
                    value={resume.personal_info.email || ''}
                    onChange={e => updatePersonalInfo('email', e.target.value)}
                    className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-black/5 border-[var(--border-color)] text-[var(--text-main)]'} focus:ring-2 ring-indigo-500 outline-none`}
                />
                <input
                    placeholder="Phone"
                    value={resume.personal_info.phone || ''}
                    onChange={e => updatePersonalInfo('phone', e.target.value)}
                    className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-black/5 border-[var(--border-color)] text-[var(--text-main)]'} focus:ring-2 ring-indigo-500 outline-none`}
                />
                <input
                    placeholder="Location"
                    value={resume.personal_info.location || ''}
                    onChange={e => updatePersonalInfo('location', e.target.value)}
                    className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-black/5 border-[var(--border-color)] text-[var(--text-main)]'} focus:ring-2 ring-indigo-500 outline-none`}
                />
                <input
                    placeholder="LinkedIn URL"
                    value={resume.personal_info.linkedin || ''}
                    onChange={e => updatePersonalInfo('linkedin', e.target.value)}
                    className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-black/5 border-[var(--border-color)] text-[var(--text-main)]'} focus:ring-2 ring-indigo-500 outline-none`}
                />
                <input
                    placeholder="Website / Portfolio"
                    value={resume.personal_info.website || ''}
                    onChange={e => updatePersonalInfo('website', e.target.value)}
                    className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-black/5 border-[var(--border-color)] text-[var(--text-main)]'} focus:ring-2 ring-indigo-500 outline-none`}
                />
            </div>
            <div className="mt-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <FileText size={20} className="text-indigo-500" /> Professional Summary
                </h3>
                <textarea
                    placeholder="Write a brief summary of your career..."
                    rows={4}
                    value={resume.summary || ''}
                    onChange={e => setResume({ ...resume, summary: e.target.value })}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-gray-50 border-gray-200'} focus:ring-2 ring-indigo-500 outline-none resize-none`}
                />
            </div>
        </div>
    );

    const renderExperience = () => (
        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <Briefcase size={20} className="text-indigo-500" /> Work Experience
                </h3>
                <button
                    onClick={() => addArrayItem('experience', { role: '', company: '', duration: '', description: '' })}
                    className="text-xs flex items-center gap-1 bg-indigo-500 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-600 transition-colors"
                >
                    <Plus size={14} /> Add Role
                </button>
            </div>
            {resume.experience.map((exp, index) => (
                <div key={index} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-white/5' : 'bg-gray-50 border-gray-200'} relative group`}>
                    <button
                        onClick={() => removeArrayItem('experience', index)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <Trash2 size={16} />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 pr-8">
                        <input
                            placeholder="Job Title"
                            value={exp.role || ''}
                            onChange={e => updateArrayItem('experience', index, 'role', e.target.value)}
                            className={`p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'}`}
                        />
                        <input
                            placeholder="Company"
                            value={exp.company || ''}
                            onChange={e => updateArrayItem('experience', index, 'company', e.target.value)}
                            className={`p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'}`}
                        />
                        <input
                            placeholder="Duration (e.g. 2020 - Present)"
                            value={exp.duration || ''}
                            onChange={e => updateArrayItem('experience', index, 'duration', e.target.value)}
                            className={`p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'}`}
                        />
                    </div>
                    <textarea
                        placeholder="Description / Achievements..."
                        rows={3}
                        value={exp.description || ''}
                        onChange={e => updateArrayItem('experience', index, 'description', e.target.value)}
                        className={`w-full p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'} resize-none`}
                    />
                </div>
            ))}
        </div>
    );

    const renderEducation = () => (
        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <GraduationCap size={20} className="text-indigo-500" /> Education
                </h3>
                <button
                    onClick={() => addArrayItem('education', { degree: '', institution: '', year: '' })}
                    className="text-xs flex items-center gap-1 bg-indigo-500 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-600 transition-colors"
                >
                    <Plus size={14} /> Add Education
                </button>
            </div>
            {resume.education.map((edu, index) => (
                <div key={index} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-white/5' : 'bg-gray-50 border-gray-200'} relative group`}>
                    <button
                        onClick={() => removeArrayItem('education', index)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <Trash2 size={16} />
                    </button>
                    <div className="grid grid-cols-1 gap-3 pr-8">
                        <input
                            placeholder="Degree"
                            value={edu.degree || ''}
                            onChange={e => updateArrayItem('education', index, 'degree', e.target.value)}
                            className={`p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'}`}
                        />
                        <input
                            placeholder="Institution"
                            value={edu.institution || ''}
                            onChange={e => updateArrayItem('education', index, 'institution', e.target.value)}
                            className={`p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'}`}
                        />
                        <input
                            placeholder="Year"
                            value={edu.year || ''}
                            onChange={e => updateArrayItem('education', index, 'year', e.target.value)}
                            className={`p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'}`}
                        />
                    </div>
                </div>
            ))}
        </div>
    );

    const renderSkills = () => (
        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <Code size={20} className="text-indigo-500" /> Skills
                </h3>
            </div>
            <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-white/5' : 'bg-gray-50 border-gray-200'}`}>
                <p className="text-xs text-gray-500 mb-2">Separate skills with commas (e.g. React, Python, Leadership)</p>
                <textarea
                    placeholder="List all your skills..."
                    rows={4}
                    value={resume.skills.join(', ') || ''}
                    onChange={e => setResume({ ...resume, skills: e.target.value.split(',').map(s => s.trim()) })}
                    className={`w-full p-3 rounded-lg border text-sm ${isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200'} resize-none`}
                />
            </div>
        </div>
    );

    // Preview Style Adjustment (to ensure clean capture)
    const previewStyle = {
        fontFamily: "'Inter', sans-serif",
        width: '8.5in', // Standard letter width
        minHeight: '11in', // Standard letter height
        padding: '0.75in',
        boxSizing: 'border-box',
        backgroundColor: 'white',
        margin: '0 auto',
        boxShadow: isDarkMode ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : '0 25px 50px -12px rgba(0, 0, 0, 0.1)'
    };

    // Preview Component
    const ResumePreview = () => (
        <div ref={previewRef} style={previewStyle} className="text-slate-800">
            {/* Header */}
            <div className="text-center border-b pb-6 mb-6">
                {resume.personal_info.photo && (
                    <div className="flex justify-center mb-4">
                        <img src={resume.personal_info.photo} alt="Profile" className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" />
                    </div>
                )}
                <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2 uppercase">{resume.personal_info.fullName || 'Your Name'}</h1>
                <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-600 font-medium">
                    {resume.personal_info.email && <span>{resume.personal_info.email}</span>}
                    {resume.personal_info.phone && <span>• {resume.personal_info.phone}</span>}
                    {resume.personal_info.location && <span>• {resume.personal_info.location}</span>}
                    {resume.personal_info.linkedin && <span>• {resume.personal_info.linkedin}</span>}
                </div>
            </div>

            {/* Summary */}
            {resume.summary && (
                <div className="mb-8">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-3 border-b border-indigo-100 pb-1">Professional Summary</h2>
                    <p className="text-sm leading-relaxed text-slate-700">{resume.summary}</p>
                </div>
            )}

            {/* Experience */}
            {resume.experience.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-4 border-b border-indigo-100 pb-1">Work Experience</h2>
                    <div className="space-y-6">
                        {resume.experience.map((exp, i) => (
                            <div key={i}>
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-bold text-slate-900">{exp.role}</h3>
                                    <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">{exp.duration}</span>
                                </div>
                                <div className="text-sm font-semibold text-indigo-500 mb-2">{exp.company}</div>
                                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{exp.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Education */}
            {resume.education.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-4 border-b border-indigo-100 pb-1">Education</h2>
                    <div className="space-y-4">
                        {resume.education.map((edu, i) => (
                            <div key={i}>
                                <div className="flex justify-between items-baseline">
                                    <h3 className="font-bold text-slate-900">{edu.institution}</h3>
                                    <span className="text-xs font-semibold text-slate-500">{edu.year}</span>
                                </div>
                                <div className="text-sm text-slate-700">{edu.degree}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Skills */}
            {resume.skills.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-3 border-b border-indigo-100 pb-1">Skills</h2>
                    <div className="flex flex-wrap gap-2">
                        {resume.skills.map((skill, i) => (
                            <span key={i} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md border border-slate-200">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className={`h-screen flex flex-col bg-[var(--background)] text-[var(--text-main)] font-['Outfit'] relative overflow-hidden transition-all duration-700`}>
            {/* Ambient Background Lights */}
            <div className={`absolute top-0 right-0 w-[40%] h-[40%] ${isDarkMode ? 'bg-indigo-600/5' : 'bg-indigo-500/5'} blur-[120px] rounded-full`}></div>

            {/* Navbar */}
            <div className={`h-20 ${isDarkMode ? 'glass-panel border-white/5' : 'bg-white/80 backdrop-blur-xl border-[var(--border-color)]'} border-b px-8 flex items-center justify-between relative z-20`}>
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/dashboard')} className={`p-3 ${isDarkMode ? 'bg-white/5 hover:bg-white/10 border-white/5' : 'bg-[var(--glass-bg)] hover:bg-black/5 border-[var(--border-color)]'} rounded-2xl transition-all group border`}>
                        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div className="flex flex-col">
                        <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} mb-1`}>Deployment ID</span>
                        <input
                            value={resume.title}
                            onChange={(e) => setResume({ ...resume, title: e.target.value })}
                            className={`bg-transparent font-black text-xl outline-none border-b border-transparent focus:border-indigo-500/50 transition-all tracking-tight text-[var(--text-main)]`}
                        />
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="hidden md:flex items-center gap-2 mr-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <User size={14} className={activeSection === 'personal' ? 'text-indigo-500' : ''} />
                        <Briefcase size={14} className={activeSection === 'experience' ? 'text-indigo-500' : ''} />
                        <GraduationCap size={14} className={activeSection === 'education' ? 'text-indigo-500' : ''} />
                        <Code size={14} className={activeSection === 'skills' ? 'text-indigo-500' : ''} />
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary py-3 px-8 text-[10px] uppercase tracking-[0.2em]"
                        >
                            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            Sync
                        </button>

                        {/* Modern Saved Resumes Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowResumesDropdown(!showResumesDropdown)}
                                className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all flex items-center gap-2 ${isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-[var(--border-color)] bg-[var(--glass-bg)] text-[var(--text-main)] hover:bg-black/5'}`}
                            >
                                <List size={16} />
                                Repository
                                <ChevronDown size={14} className={`transition-transform duration-300 ${showResumesDropdown ? 'rotate-180' : ''}`} />
                            </button>

                            {showResumesDropdown && (
                                <div className="absolute right-0 mt-4 w-80 glass-panel rounded-3xl overflow-hidden z-50 animate-in slide-in-from-top-2 duration-300 border-white/10">
                                    <div className="p-4 bg-white/5 border-b border-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-gray-500">
                                        Active Nodes
                                    </div>
                                    <div className="max-h-96 overflow-y-auto custom-scrollbar p-2">
                                        {savedResumes.length > 0 ? (
                                            <>
                                                {savedResumes.map(r => (
                                                    <button
                                                        key={r.id}
                                                        onClick={() => {
                                                            navigate(`/resume-builder/${r.id}`);
                                                            setShowResumesDropdown(false);
                                                        }}
                                                        className={`w-full text-left p-4 rounded-2xl transition-all mb-1 group/item ${r.id === parseInt(id)
                                                            ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                                                            : 'hover:bg-white/5 text-gray-400 hover:text-white border border-transparent'
                                                            }`}
                                                    >
                                                        <div className="font-black text-xs uppercase tracking-tight">{r.title}</div>
                                                        <div className="text-[9px] opacity-50 mt-1 font-bold">
                                                            SYNCED: {new Date(r.uploaded_at).toLocaleDateString()}
                                                        </div>
                                                    </button>
                                                ))}
                                                <div className="mt-4 pt-4 border-t border-white/5 p-2">
                                                    <button
                                                        onClick={handleClearHistory}
                                                        className="w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[9px] font-black uppercase tracking-widest transition-all border border-red-500/20"
                                                    >
                                                        Purge Repository
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="p-8 text-center">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-600">No data found</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleDownload}
                            disabled={downloading}
                            className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all flex items-center gap-2 disabled:opacity-50 ${isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-[var(--border-color)] bg-[var(--glass-bg)] text-[var(--text-main)] hover:bg-black/5'}`}
                        >
                            {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                            Export
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden relative z-10">
                {/* Editor Sidebar */}
                <div className={`w-full md:w-[500px] ${isDarkMode ? 'glass-panel border-white/5' : 'bg-white border-[var(--border-color)]'} m-4 rounded-[2.5rem] overflow-y-auto p-10 space-y-10 border shadow-2xl custom-scrollbar`}>

                    {/* Navigation Pills */}
                    <div className="flex gap-3 mb-8 overflow-x-auto pb-4 scrollbar-none">
                        {[
                            { id: 'personal', icon: User, label: 'Identity' },
                            { id: 'experience', icon: Briefcase, label: 'Sectors' },
                            { id: 'education', icon: GraduationCap, label: 'Nexus' },
                            { id: 'skills', icon: Code, label: 'Deltas' },
                        ].map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveSection(item.id)}
                                className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all border duration-300 ${activeSection === item.id
                                    ? `bg-indigo-600/10 ${isDarkMode ? 'text-white' : 'text-indigo-700'} border-indigo-500/30`
                                    : `${isDarkMode ? 'bg-white/5 text-gray-500 hover:text-white hover:bg-white/10' : 'bg-black/5 text-slate-500 hover:text-[var(--text-main)] hover:bg-black/10'} border-transparent`
                                    }`}
                            >
                                <item.icon size={14} className={activeSection === item.id ? 'text-indigo-400' : ''} />
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {/* Section Content */}
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {activeSection === 'personal' && renderFormInfo()}
                        {activeSection === 'experience' && renderExperience()}
                        {activeSection === 'education' && renderEducation()}
                        {activeSection === 'skills' && renderSkills()}
                    </div>
                </div>

                {/* Live Preview Area */}
                <div className={`flex-1 overflow-y-auto p-12 custom-scrollbar ${isDarkMode ? 'bg-slate-950/20' : 'bg-black/5'}`}>
                    <div className="flex justify-center transition-transform origin-top duration-300">
                        <div className="relative group">
                            <div className="absolute inset-0 bg-indigo-500/10 blur-[100px] rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                            <ResumePreview />
                        </div>
                    </div>
                </div>
            </div>

            {/* Camera Modal */}
            {isCameraOpen && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] max-w-md w-full relative shadow-2xl border border-white/10 slide-in-from-bottom-8">
                        <button onClick={closeCamera} className="absolute top-6 right-6 text-slate-500 hover:text-red-500 transition-colors">
                            <X size={24} />
                        </button>
                        <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-slate-900 dark:text-white tracking-tight">
                            <Camera className="text-indigo-500" /> Capture Photo
                        </h3>
                        <div className="rounded-2xl overflow-hidden bg-black mb-6 aspect-video relative flex items-center justify-center shadow-inner border border-white/5">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                            <div className="absolute inset-0 ring-inset ring-2 ring-indigo-500/50 rounded-2xl pointer-events-none"></div>
                        </div>
                        <button onClick={capturePhoto} className="w-full py-4 bg-indigo-500 text-white rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/25">
                            <Camera size={18} /> Capture Now
                        </button>
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResumeBuilder;
