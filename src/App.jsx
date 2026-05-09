import React from 'react';
import { useFactCheck } from './hooks/useFactCheck';
import UploadZone from './components/UploadZone';
import ProgressPanel from './components/ProgressPanel';
import ResultsView from './components/ResultsView';
import { ShieldAlert } from 'lucide-react';

export default function App() {
  const { phase, progress, claims, results, summary, error, fileName, run, reset } = useFactCheck();

  const isIdle = phase === 'idle';
  const isProcessing = ['extracting', 'verifying', 'summarizing'].includes(phase);
  const isDone = phase === 'done';
  const isError = phase === 'error';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        background: 'rgba(10,15,30,0.85)',
        backdropFilter: 'blur(12px)',
        padding: '0 32px',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, var(--teal), var(--teal-dim))',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <ShieldAlert size={17} color="#0a0f1e" />
            </div>
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 17 }}>
              GEO <span style={{ color: 'var(--teal)' }}>Fact-Check</span> Agent
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 8px var(--green)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>Live</span>
          </div>
        </div>
      </header>

      {/* Background ambient */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: -200, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,194,178,0.06) 0%, transparent 70%)'
        }} />
        <div style={{
          position: 'absolute', bottom: -200, right: -100,
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,166,35,0.04) 0%, transparent 70%)'
        }} />
      </div>

      {/* Main content */}
      <main style={{ flex: 1, padding: isDone ? '40px 0 80px' : '80px 0', position: 'relative', zIndex: 1 }}>
        {isIdle && <UploadZone onFile={run} />}
        {isProcessing && (
          <ProgressPanel phase={phase} progress={progress} fileName={fileName} claims={claims} results={results} />
        )}
        {isDone && (
          <ResultsView claims={claims} results={results} summary={summary} fileName={fileName} onReset={reset} />
        )}
        {isError && (
          <div style={{ maxWidth: 480, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
            <div style={{
              background: 'rgba(232,72,85,0.08)', border: '1px solid rgba(232,72,85,0.25)',
              borderRadius: 20, padding: '40px 32px'
            }}>
              <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 20, color: 'var(--red)', marginBottom: 12 }}>
                Analysis Failed
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.65, marginBottom: 24 }}>{error}</p>
              <button onClick={reset} style={{
                background: 'var(--teal)', border: 'none', borderRadius: 12,
                padding: '12px 28px', color: '#0a0f1e', fontFamily: 'var(--font-head)',
                fontWeight: 700, fontSize: 15, cursor: 'pointer'
              }}>
                Try Again
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '16px 32px', textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
          GEO Fact-Check Agent · Built with Gemini AI + Live Web Search · Claims verified against live data
        </p>
      </footer>
    </div>
  );
}