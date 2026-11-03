import React, { useState } from 'react';
import { X, Key, CheckCircle2, AlertTriangle, Cpu, Database, ExternalLink } from 'lucide-react';
import { testApiKey } from '../utils/api';

export default function SettingsModal({ isOpen, onClose, apiKey, setApiKey, atsMode, setAtsMode }) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [tempKey, setTempKey] = useState(apiKey || '');

  if (!isOpen) return null;

  const handleTestKey = async () => {
    if (!tempKey.trim()) {
      setTestResult({ valid: false, message: 'Please enter an API key first.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testApiKey(tempKey.trim());
      setTestResult(res);
      if (res.valid) {
        setApiKey(tempKey.trim());
        localStorage.setItem('placepro_gemini_key', tempKey.trim());
      }
    } catch (err) {
      setTestResult({ valid: false, message: err.message || 'Key validation error' });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    setApiKey(tempKey.trim());
    localStorage.setItem('placepro_gemini_key', tempKey.trim());
    localStorage.setItem('placepro_ats_mode', atsMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Engine & AI Configuration</h3>
              <p className="text-xs text-slate-400">Customize your ATS scoring and intelligence engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Gemini API Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-brand-400" />
                Google Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-brand-400 hover:text-brand-300 flex items-center gap-1 hover:underline"
              >
                Get Key for Free <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                value={tempKey}
                onChange={(e) => {
                  setTempKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="AIzaSy... (Optional, fallback heuristic engine ready)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition"
              />
              <button
                type="button"
                onClick={handleTestKey}
                disabled={testing}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                {testing ? 'Testing...' : 'Verify'}
              </button>
            </div>
            {testResult && (
              <div
                className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                  testResult.valid
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                }`}
              >
                {testResult.valid ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                <span>{testResult.message}</span>
              </div>
            )}
            <p className="text-[11px] text-slate-400">
              💡 Even without an API key, PlacePro operates using its built-in enterprise ATS heuristic engine!
            </p>
          </div>

          {/* ATS Analysis Rigor */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Default ATS Rigor Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'standard', name: 'Standard ATS', desc: 'Workday, Greenhouse' },
                { id: 'faang', name: 'Strict FAANG', desc: 'Google, Meta, Apple' },
                { id: 'startup', name: 'High-Growth', desc: 'Impact & Agility' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setAtsMode(mode.id)}
                  className={`p-2.5 rounded-xl text-left border transition-all ${
                    atsMode === mode.id
                      ? 'bg-brand-600/20 border-brand-500 text-white shadow-sm'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold">{mode.name}</p>
                  <p className="text-[10px] text-slate-500">{mode.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Storage Information */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <Database className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-400">
              <span className="text-slate-200 font-medium">Storage Architecture:</span> SQLite local database with instant REST endpoints, ready for Supabase or Firebase cloud sync in 1 click.
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex justify-end gap-2.5 bg-slate-950/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white shadow-lg shadow-brand-600/30 transition"
          >
            Save Preferences
          </button>
        </div>

      </div>
    </div>
  );
}
