import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MouseSpotlight from './components/MouseSpotlight';
import SettingsModal from './components/SettingsModal';
import ScanPage from './pages/ScanPage';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage';
import { checkHealth, scanResume, getHistory, deleteScan, clearAllHistory } from './utils/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('scan'); // 'scan' | 'results' | 'history'
  const [currentScan, setCurrentScan] = useState(null);
  const [historyScans, setHistoryScans] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking');
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [apiKey, setApiKey] = useState(localStorage.getItem('placepro_gemini_key') || '');
  const [atsMode, setAtsMode] = useState(localStorage.getItem('placepro_ats_mode') || 'standard');

  // Load initial health and past scan history
  useEffect(() => {
    async function init() {
      const health = await checkHealth();
      setBackendStatus(health.status === 'online' ? 'online' : 'offline');
      
      const scans = await getHistory();
      setHistoryScans(scans);
      
      // Auto-populate current scan from latest if available
      if (scans.length > 0 && !currentScan) {
        setCurrentScan(scans[0]);
      }
    }
    init();
  }, []);

  const handleScanSubmit = async (formData) => {
    setIsScanning(true);
    setScanStep(0);

    // Stepper visual animation
    const stepInterval = setInterval(() => {
      setScanStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 700);

    try {
      const result = await scanResume({
        ...formData,
        apiKey: apiKey || undefined,
        atsMode: atsMode || formData.atsMode || 'standard'
      });

      clearInterval(stepInterval);
      setScanStep(4);
      setTimeout(() => {
        setIsScanning(false);
        setCurrentScan(result);
        setActiveTab('results');
        // Refresh history
        getHistory().then(setHistoryScans);
      }, 500);

    } catch (err) {
      clearInterval(stepInterval);
      setIsScanning(false);
      alert(`Scan could not complete: ${err.message || 'Unknown error'}`);
    }
  };

  const handleLoadScan = (scan) => {
    setCurrentScan(scan);
    setActiveTab('results');
  };

  const handleDeleteScan = async (scanId) => {
    await deleteScan(scanId);
    setHistoryScans((prev) => prev.filter((s) => s.id !== scanId));
    if (currentScan?.id === scanId) {
      setCurrentScan(null);
    }
  };

  const handleClearAll = async () => {
    await clearAllHistory();
    setHistoryScans([]);
    setCurrentScan(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-brand-500/30 selection:text-brand-100">
      
      {/* Dynamic Cursor Spotlight Tracking */}
      <MouseSpotlight />

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        backendStatus={backendStatus}
        hasCurrentScan={Boolean(currentScan)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Page Content Container with Smooth Transitions */}
      <main className="flex-1 pb-16">
        {activeTab === 'scan' && (
          <div className="animate-fade-in">
            <ScanPage
              onScanSubmit={handleScanSubmit}
              isScanning={isScanning}
              scanStep={scanStep}
            />
          </div>
        )}

        {activeTab === 'results' && (
          <div className="animate-fade-in">
            <ResultsPage
              scanData={currentScan}
              onNewScan={() => setActiveTab('scan')}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="animate-fade-in">
            <HistoryPage
              scans={historyScans}
              onLoadScan={handleLoadScan}
              onDeleteScan={handleDeleteScan}
              onClearAll={handleClearAll}
              onNewScan={() => setActiveTab('scan')}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-6 px-4 text-center text-xs text-slate-500">
        <p className="flex items-center justify-center gap-2">
          <span>PlacePro AI</span> • <span>Enterprise ATS & Career Intelligence Suite</span> • <span>Zero data collection • 100% Client-Side Privacy</span>
        </p>
      </footer>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={setApiKey}
        atsMode={atsMode}
        setAtsMode={setAtsMode}
      />

    </div>
  );
}
