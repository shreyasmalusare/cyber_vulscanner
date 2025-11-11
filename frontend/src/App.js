import React, { useState, useEffect } from 'react';
import './App.css';
import './styles/cyberpunk.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MagicCursor from './components/MagicCursor';
import NetworkBackground from './components/NetworkBackground';
import ScanHero from './components/ScanHero';
import Dashboard from './components/Dashboard';
import InspectorPanel from './components/InspectorPanel';
import ScanLogStream from './components/ScanLogStream';
import ThreatMeter from './components/ThreatMeter';
import { Toaster } from './components/ui/toaster';
import { mockScanResults, mockScanLogs } from './mocks/vulnerabilityData';

/**
 * Main App Component
 * 
 * Features:
 * - Magic cursor with particle trail
 * - Animated network background
 * - Scan hero with URL input
 * - Live scan log streaming
 * - Animated threat meter
 * - Dashboard with vulnerability cards
 * - Inspector panel for detailed view
 * 
 * DEMO-ONLY: Uses mock data. In production, replace with actual backend API calls.
 */
function App() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState(null);
  const [scanLogs, setScanLogs] = useState([]);
  const [selectedVuln, setSelectedVuln] = useState(null);
  const [currentRiskScore, setCurrentRiskScore] = useState(0);

  // DEMO: Simulate scanning process
  const handleScanStart = (scanConfig) => {
    setIsScanning(true);
    setScanResults(null);
    setScanLogs([]);
    setCurrentRiskScore(0);

    // Simulate log streaming
    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < mockScanLogs.length) {
        setScanLogs((prev) => [...prev, mockScanLogs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(logInterval);
      }
    }, 200);

    // Simulate risk score increase
    let score = 0;
    const scoreInterval = setInterval(() => {
      if (score < mockScanResults.riskScore) {
        score += 2;
        setCurrentRiskScore(Math.min(score, mockScanResults.riskScore));
      } else {
        clearInterval(scoreInterval);
      }
    }, 100);

    // Complete scan after logs finish
    setTimeout(() => {
      setIsScanning(false);
      setScanResults(mockScanResults);
      setCurrentRiskScore(mockScanResults.riskScore);
    }, mockScanLogs.length * 200 + 500);
  };

  return (
    <BrowserRouter>
      <div className="relative min-h-screen overflow-x-hidden bg-[#07070A] text-white font-ui">
        {/* Magic Cursor */}
        <MagicCursor />

        {/* Animated Network Background */}
        <NetworkBackground isScanning={isScanning} />

        {/* Toast Notifications */}
        <Toaster />

        <Routes>
          <Route
            path="/"
            element={
              <div className="relative z-10">
                {/* Hero Section */}
                {!scanResults && (
                  <ScanHero onScanStart={handleScanStart} isScanning={isScanning} />
                )}

                {/* Scanning State */}
                {isScanning && (
                  <div className="mx-auto max-w-7xl px-4 py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <ScanLogStream logs={scanLogs} isScanning={isScanning} />
                      <ThreatMeter riskScore={currentRiskScore} isScanning={isScanning} />
                    </div>
                  </div>
                )}

                {/* Results Dashboard */}
                {scanResults && !isScanning && (
                  <>
                    <Dashboard scanResults={scanResults} onVulnClick={setSelectedVuln} />
                    
                    {/* Inspector Panel */}
                    {selectedVuln && (
                      <InspectorPanel
                        vulnerability={selectedVuln}
                        onClose={() => setSelectedVuln(null)}
                      />
                    )}
                  </>
                )}
              </div>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
