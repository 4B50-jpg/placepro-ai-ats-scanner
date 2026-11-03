import React, { useState, useEffect } from 'react';
import { 
  Sparkles, CheckCircle2, AlertTriangle, Copy, Check, Download, 
  RotateCcw, ArrowRight, Zap, Target, Layers, FileCheck, ExternalLink,
  ChevronRight, Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import CardTilt from '../components/CardTilt';
import ScoreGauge from '../components/ScoreGauge';

export default function ResultsPage({ scanData, onNewScan }) {
  const [activeTab, setActiveTab] = useState('bullets'); // 'bullets' | 'full' | 'skills'
  const [copied, setCopied] = useState(false);
  const [addedSkills, setAddedSkills] = useState([]);

  useEffect(() => {
    if (scanData?.ats_score >= 80) {
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Confetti fallback
      }
    }
  }, [scanData]);

  if (!scanData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">No Active Scan Data</h2>
        <p className="text-slate-400 text-sm mb-6">Please run a scan from the Scan Studio first.</p>
        <button
          onClick={onNewScan}
          className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition"
        >
          Go to Scan Studio
        </button>
      </div>
    );
  }

  const {
    ats_score = 0,
    breakdown = {},
    summary_verdict = '',
    missing_skills = [],
    matched_skills = [],
    improvements = [],
    rewritten_resume = {},
    job_title = 'Target Role',
    company = 'Organization',
    resume_name = 'Resume.pdf',
    engine = 'PlacePro Engine'
  } = scanData;

  const handleCopyFullResume = () => {
    const textToCopy = rewritten_resume.full_optimized_markdown || rewritten_resume.professional_summary || '';
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const content = rewritten_resume.full_optimized_markdown || '';
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PlacePro_Optimized_${(job_title || 'Resume').replace(/\s+/g, '_')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleAddSkill = (skill) => {
    if (addedSkills.includes(skill)) {
      setAddedSkills(addedSkills.filter(s => s !== skill));
    } else {
      setAddedSkills([...addedSkills, skill]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl glass-panel border-slate-800 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-brand-500/20 text-brand-300 border border-brand-500/30">
              ATS Match Intelligence
            </span>
            <span className="text-xs text-slate-400">Targeting:</span>
            <span className="text-xs font-semibold text-white">{job_title}</span>
            {company && (
              <span className="text-xs text-slate-400">at <span className="text-slate-200 font-medium">{company}</span></span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ATS Compatibility & Optimization Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Scanned file: <span className="text-slate-300 font-mono">{resume_name}</span> • Powered by {engine}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleCopyFullResume}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Resume!' : 'Copy Markdown'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5 text-brand-400" />
            <span>Download .MD</span>
          </button>

          <button
            onClick={onNewScan}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white shadow-lg shadow-brand-600/30 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Scan</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Column (Diagnosis & Metrics) | Right Column (Rewriter & Skills) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: 5 Cols on desktop */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Radial Score Card */}
          <CardTilt className="glass-panel p-6 border-slate-800 text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Overall ATS Parsability & Match</h3>
            <ScoreGauge score={ats_score} size={190} />

            {/* Verdict text */}
            <p className="text-xs text-slate-300 leading-relaxed mt-4 px-2 py-3 rounded-xl bg-slate-950/60 border border-slate-850">
              "{summary_verdict || `Resume shows an estimated ${ats_score}% ATS match score for ${job_title}.`}"
            </p>

            {/* 4-Pillar Breakdown Bars */}
            <div className="mt-6 space-y-3.5 text-left">
              {[
                { 
                  name: 'Keywords & Hard Skills', 
                  score: breakdown.keywords_score ?? 70, 
                  icon: Target, 
                  color: 'bg-indigo-500' 
                },
                { 
                  name: 'STAR Metric & Impact', 
                  score: breakdown.experience_score ?? 65, 
                  icon: Zap, 
                  color: 'bg-emerald-500' 
                },
                { 
                  name: 'ATS Formatting & Cleanliness', 
                  score: breakdown.formatting_score ?? 85, 
                  icon: FileCheck, 
                  color: 'bg-cyan-500' 
                },
                { 
                  name: 'Role & Seniority Relevance', 
                  score: breakdown.relevance_score ?? 75, 
                  icon: Layers, 
                  color: 'bg-amber-500' 
                },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 flex items-center gap-1.5 font-medium">
                      <item.icon className="w-3.5 h-3.5 text-slate-400" />
                      {item.name}
                    </span>
                    <span className="font-mono font-bold text-white">{item.score}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${item.color} transition-all duration-1000`} 
                      style={{ width: `${Math.min(100, Math.max(5, item.score))}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardTilt>

          {/* Critical Red Flags & Improvements */}
          <CardTilt className="glass-panel p-6 border-slate-800">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">ATS Flagged Issues & Fixes</h3>
            </div>

            <div className="space-y-3">
              {improvements.length > 0 ? (
                improvements.map((imp, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-850 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{imp.section || 'General'}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        imp.severity === 'high' 
                          ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' 
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                      }`}>
                        {imp.severity || 'Medium'}
                      </span>
                    </div>
                    <p className="text-rose-300/90 font-medium">{imp.issue}</p>
                    <p className="text-slate-400 text-[11px] leading-relaxed pt-1">{imp.recommendation}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No major formatting traps or critical penalties detected!</p>
              )}
            </div>
          </CardTilt>

        </div>

        {/* Right Column: 7 Cols on desktop (Rewriter & Skills Hub) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Interactive Navigation Tabs for Right Panel */}
          <div className="glass-panel p-2 rounded-2xl border-slate-800 flex items-center gap-2">
            {[
              { id: 'bullets', label: 'STAR Bullet Rewrites', count: rewritten_resume.bullet_points_enhanced?.length },
              { id: 'skills', label: 'Keywords & Skill Gap', count: missing_skills?.length },
              { id: 'full', label: 'Full Optimized Resume' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab 1: STAR Enhanced Bullets */}
          {activeTab === 'bullets' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/20 text-xs text-brand-200 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-brand-400 shrink-0" />
                <span>
                  Our AI analyzed weak passive bullets from your resume and transformed them into active, quantified STAR accomplishments.
                </span>
              </div>

              {rewritten_resume.bullet_points_enhanced?.map((bullet, idx) => (
                <CardTilt key={idx} className="glass-panel p-5 border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300">
                      Bullet #{idx + 1} Enhancement
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                        {bullet.power_verbs || 'Action Verb'}
                      </span>
                      {bullet.metric_added && (
                        <span className="text-[10px] font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                          {bullet.metric_added}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Before */}
                  <div className="p-3 rounded-lg bg-rose-500/5 border border-rose-500/15 text-xs text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 block mb-1">
                      Before (Passive / Weak):
                    </span>
                    <p className="line-through decoration-rose-500/40 text-slate-400">{bullet.original}</p>
                  </div>

                  {/* After */}
                  <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> After (Optimized STAR Bullet):
                    </span>
                    <p className="font-medium text-white leading-relaxed">{bullet.rewritten}</p>
                  </div>

                  {/* Rationale */}
                  {bullet.rationale && (
                    <p className="text-[11px] text-slate-400 italic">
                      💡 {bullet.rationale}
                    </p>
                  )}
                </CardTilt>
              ))}
            </div>
          )}

          {/* Tab 2: Skills Matrix & Gap Analysis */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              
              {/* Missing Critical Skills */}
              <CardTilt className="glass-panel p-6 border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Missing Keywords & High-Priority Skills ({missing_skills.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400">Click to add to your plan</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {missing_skills.map((item, idx) => {
                    const isAdded = addedSkills.includes(item.skill);
                    return (
                      <button
                        key={idx}
                        onClick={() => toggleAddSkill(item.skill)}
                        className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          isAdded
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : item.category === 'critical'
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:border-rose-400'
                            : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:border-amber-400'
                        }`}
                        title={item.reason}
                      >
                        {isAdded ? <Check className="w-3 h-3 text-emerald-400" /> : <Plus className="w-3 h-3 text-slate-400 group-hover:text-white" />}
                        <span>{item.skill}</span>
                        <span className="text-[9px] uppercase px-1 rounded bg-black/30 text-slate-400">
                          {item.category || 'Missing'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {missing_skills.length === 0 && (
                  <p className="text-xs text-slate-400">Incredible! All core target skills detected in your resume.</p>
                )}
              </CardTilt>

              {/* Matched Skills */}
              <CardTilt className="glass-panel p-6 border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Matched Keywords & Recognized Competencies ({matched_skills.length})
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {matched_skills.map((item, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>{item.skill}</span>
                    </div>
                  ))}
                </div>
              </CardTilt>

            </div>
          )}

          {/* Tab 3: Full Optimized Resume */}
          {activeTab === 'full' && (
            <CardTilt className="glass-panel p-6 border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Optimized Candidate Profile</h3>
                  <p className="text-xs text-slate-400">Clean, ATS-friendly markdown ready for submission</p>
                </div>
                <button
                  onClick={handleCopyFullResume}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy All'}</span>
                </button>
              </div>

              {/* Markdown Display Box */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[500px] overflow-y-auto">
                {rewritten_resume.full_optimized_markdown || rewritten_resume.professional_summary || 'No formatted markdown available.'}
              </div>
            </CardTilt>
          )}

        </div>

      </div>

    </div>
  );
}
