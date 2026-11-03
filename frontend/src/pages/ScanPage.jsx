import React, { useState, useRef } from 'react';
import { 
  UploadCloud, FileText, Sparkles, CheckCircle2, X, ArrowRight, 
  Briefcase, Building2, Sliders, AlertCircle, Wand2 
} from 'lucide-react';
import CardTilt from '../components/CardTilt';
import { JOB_PRESETS, SAMPLE_RESUME } from '../utils/presets';

export default function ScanPage({ onScanSubmit, isScanning, scanStep }) {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [useTextMode, setUseTextMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [jobTitle, setJobTitle] = useState('Senior Full Stack Engineer');
  const [company, setCompany] = useState('Stripe');
  const [jobDescription, setJobDescription] = useState(JOB_PRESETS[0].description);
  const [atsMode, setAtsMode] = useState('standard');
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelected = (selectedFile) => {
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setError('Please upload a valid PDF document.');
      return;
    }
    setError(null);
    setFile(selectedFile);
    setUseTextMode(false);
  };

  const handlePresetSelect = (preset) => {
    setJobTitle(preset.title);
    setCompany(preset.company);
    setJobDescription(preset.description);
    setAtsMode(preset.ats_mode);
  };

  const handleLoadSampleResume = () => {
    setUseTextMode(true);
    setResumeText(SAMPLE_RESUME);
    setFile(null);
    setError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file && !resumeText.trim()) {
      setError('Please upload a PDF resume or paste resume text.');
      return;
    }
    if (!jobDescription.trim()) {
      setError('Please paste the target job description to match against.');
      return;
    }
    setError(null);
    onScanSubmit({
      file,
      resumeText,
      jobTitle,
      company,
      jobDescription,
      atsMode,
    });
  };

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span>Next-Generation ATS Radar & AI Resume Tailor</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
          Beat the ATS Filter with <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">AI Precision</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-400">
          Upload your resume in PDF, paste your target job requirements, and receive a comprehensive ATS match score, missing skills breakdown, and AI-rewritten high-impact resume.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="max-w-4xl mx-auto mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main 2-Column Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Column 1: Resume Upload / Input */}
          <CardTilt className="glass-panel p-6 sm:p-7 flex flex-col justify-between border-slate-800">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Upload Candidate Resume</h3>
                    <p className="text-xs text-slate-400">PDF documents or direct text extraction</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setUseTextMode(!useTextMode);
                    setError(null);
                  }}
                  className="text-xs text-brand-400 hover:text-brand-300 font-medium hover:underline"
                >
                  {useTextMode ? 'Upload PDF Instead' : 'Paste Raw Text'}
                </button>
              </div>

              {!useTextMode ? (
                /* Drag and Drop Zone */
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative cursor-pointer border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[260px] ${
                    isDragging
                      ? 'border-brand-500 bg-brand-500/10 scale-[1.01]'
                      : file
                      ? 'border-emerald-500/50 bg-emerald-500/5'
                      : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/50 bg-slate-950/40'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelected(e.target.files[0]);
                      }
                    }}
                  />

                  {file ? (
                    <div className="space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white truncate max-w-xs">{file.name}</p>
                        <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB • PDF Document Ready</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-xs font-semibold text-slate-300 hover:text-rose-300 transition"
                      >
                        <X className="w-3.5 h-3.5" /> Remove File
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mx-auto group-hover:scale-110 transition-transform">
                        <UploadCloud className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          Drag & drop your resume PDF here, or <span className="text-brand-400 underline">browse</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Supports standard text-based PDF formats up to 10MB</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Paste Text Area */
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Paste resume content:</span>
                    <span>{resumeText.split(/\s+/).filter(Boolean).length} words</span>
                  </div>
                  <textarea
                    rows={10}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste full resume text here..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition font-mono leading-relaxed"
                  />
                </div>
              )}
            </div>

            {/* Quick Sample Button */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-500">Need a quick test?</span>
              <button
                type="button"
                onClick={handleLoadSampleResume}
                className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 hover:underline"
              >
                <Wand2 className="w-3.5 h-3.5" /> Load Sample Resume
              </button>
            </div>
          </CardTilt>

          {/* Column 2: Job Description & Parameters */}
          <CardTilt className="glass-panel p-6 sm:p-7 flex flex-col justify-between border-slate-800">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Target Job Description</h3>
                    <p className="text-xs text-slate-400">Specify role requirements to benchmark</p>
                  </div>
                </div>

                {/* Preset Chips */}
                <div className="flex items-center gap-1.5">
                  {JOB_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePresetSelect(p)}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold transition ${
                        jobTitle === p.title
                          ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                      }`}
                      title={p.title}
                    >
                      {p.company}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Company inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-brand-400" /> Target Role
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-brand-400" /> Company (Optional)
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Google, Stripe"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Job Description Textarea */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">Paste Job Description:</span>
                  <span>{jobDescription.split(/\s+/).filter(Boolean).length} words</span>
                </div>
                <textarea
                  rows={7}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste responsibilities, required skills, qualifications..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition font-mono leading-relaxed"
                />
              </div>
            </div>

            {/* ATS Rigor Selector */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-brand-400" /> Rigor:
              </span>
              <div className="flex gap-2">
                {[
                  { id: 'standard', label: 'Standard ATS' },
                  { id: 'faang', label: 'Strict FAANG' },
                  { id: 'startup', label: 'Startup' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setAtsMode(mode.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      atsMode === mode.id
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </CardTilt>

        </div>

        {/* Scan Action CTA */}
        <div className="flex justify-center pt-2">
          <button
            type="submit"
            disabled={isScanning}
            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-emerald-600 text-white font-bold text-base shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-5 h-5 text-white animate-spin-slow" />
            <span>Analyze & Optimize with PlacePro AI</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </form>

      {/* Radar Scanning Overlay Screen */}
      {isScanning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-center shadow-2xl relative overflow-hidden">
            
            {/* Ambient scanner effect */}
            <div className="w-24 h-24 rounded-full border-2 border-brand-500/40 border-t-brand-400 animate-spin mx-auto mb-6 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Sparkles className="w-8 h-8 text-brand-400 animate-pulse" />
            </div>

            <h3 className="text-xl font-bold text-white mb-2">Analyzing Resume with ATS Engine</h3>
            <p className="text-xs text-slate-400 mb-6">Benchmarking keywords, structure, and STAR impact metrics...</p>

            {/* Stepper Progress */}
            <div className="space-y-3 text-left">
              {[
                "Extracting document text & structural metadata...",
                "Running hard skills & competency token matching...",
                "Evaluating STAR metrics & quantifiable achievements...",
                "Synthesizing Gemini ATS score & tailored rewrite..."
              ].map((stepText, idx) => {
                const isDone = scanStep > idx;
                const isCurrent = scanStep === idx;
                return (
                  <div key={idx} className="flex items-center gap-3 text-xs">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      isDone 
                        ? 'bg-emerald-500 text-black font-bold' 
                        : isCurrent 
                        ? 'border-2 border-brand-400 text-brand-400 animate-pulse' 
                        : 'border border-slate-800 text-slate-600'
                    }`}>
                      {isDone ? '✓' : idx + 1}
                    </div>
                    <span className={isCurrent ? 'text-white font-semibold' : isDone ? 'text-slate-400' : 'text-slate-600'}>
                      {stepText}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
