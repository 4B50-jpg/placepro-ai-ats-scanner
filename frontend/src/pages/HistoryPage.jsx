import React, { useState } from 'react';
import { 
  History, Search, Trash2, Download, ArrowUpRight, CheckCircle2, 
  AlertTriangle, RotateCcw, Calendar, Briefcase, Building2 
} from 'lucide-react';
import CardTilt from '../components/CardTilt';

export default function HistoryPage({ scans = [], onLoadScan, onDeleteScan, onClearAll, onNewScan }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredScans = scans.filter((s) => {
    const term = searchTerm.toLowerCase();
    return (
      (s.job_title && s.job_title.toLowerCase().includes(term)) ||
      (s.company && s.company.toLowerCase().includes(term)) ||
      (s.resume_name && s.resume_name.toLowerCase().includes(term))
    );
  });

  const avgScore = scans.length > 0 
    ? Math.round(scans.reduce((acc, curr) => acc + (curr.ats_score || 0), 0) / scans.length) 
    : 0;

  const highestScore = scans.length > 0
    ? Math.max(...scans.map(s => s.ats_score || 0))
    : 0;

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scans, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `PlacePro_Scans_History_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-2">
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail & Evolution</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Scan History & Score Progression</h1>
          <p className="text-xs text-slate-400 mt-1">Review your past benchmark scans, track keyword improvements, and reload reports.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {scans.length > 0 && (
            <>
              <button
                onClick={handleExportJSON}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-800 transition"
              >
                <Download className="w-3.5 h-3.5 text-brand-400" />
                <span>Export JSON</span>
              </button>
              <button
                onClick={() => {
                  if (window.confirm("Are you sure you want to clear all scan history?")) {
                    onClearAll();
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-xs font-semibold text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/30 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            </>
          )}

          <button
            onClick={onNewScan}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white shadow-lg shadow-brand-600/30 transition"
          >
            <span>+ New Scan</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Scans', value: scans.length, desc: 'Evaluated resumes' },
          { label: 'Average ATS Score', value: `${avgScore}%`, desc: 'Across all target roles' },
          { label: 'Highest Benchmark', value: `${highestScore}%`, desc: 'Best optimization match' },
          { label: 'Latest Evaluated', value: scans[0]?.job_title || 'None', desc: scans[0]?.company || 'Ready for scan' },
        ].map((stat, idx) => (
          <CardTilt key={idx} className="glass-panel p-4 border-slate-800">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{stat.label}</p>
            <p className="text-2xl font-extrabold text-white font-mono mt-1 truncate">{stat.value}</p>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">{stat.desc}</p>
          </CardTilt>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="relative mb-6">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter past scans by role title, company, or file name..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
        />
      </div>

      {/* Scans List */}
      {filteredScans.length > 0 ? (
        <div className="space-y-3">
          {filteredScans.map((scan) => {
            const score = scan.ats_score || 0;
            const scoreColor = score >= 80 
              ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
              : score >= 60
              ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
              : 'text-rose-400 border-rose-500/30 bg-rose-500/10';

            const formattedDate = new Date(scan.created_at).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <CardTilt key={scan.id} className="glass-panel p-4 sm:p-5 border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Left: Score Badge + Details */}
                <div className="flex items-center gap-4">
                  {/* Circular Score Badge */}
                  <div className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${scoreColor}`}>
                    <span className="font-mono font-extrabold text-lg leading-none">{score}%</span>
                    <span className="text-[9px] uppercase tracking-wider font-bold mt-0.5">ATS</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm sm:text-base">{scan.job_title || 'General Role'}</h4>
                      {scan.company && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {scan.company}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <Calendar className="w-3 h-3 text-slate-500" /> {formattedDate}
                      </span>
                      <span>•</span>
                      <span className="truncate max-w-xs">{scan.resume_name || 'Resume'}</span>
                      <span>•</span>
                      <span className="text-rose-400 font-medium">
                        {scan.missing_skills?.length || 0} missing keywords
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onLoadScan(scan)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600/20 hover:bg-brand-600 text-brand-300 hover:text-white border border-brand-500/30 text-xs font-semibold transition"
                  >
                    <span>View Report</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteScan(scan.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    title="Delete Scan Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </CardTilt>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl glass-panel border-slate-800">
          <History className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Scan History Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
            Run your first resume scan against a target job description to build your progression history!
          </p>
          <button
            onClick={onNewScan}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition"
          >
            Launch Scan Studio
          </button>
        </div>
      )}

    </div>
  );
}
