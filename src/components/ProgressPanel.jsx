import React from 'react';
import { Loader2, FileSearch, Globe, BarChart3 } from 'lucide-react';

const steps = [
  { key: 'extracting', icon: FileSearch, label: 'Extracting Claims' },
  { key: 'verifying',  icon: Globe,       label: 'Verifying via Web'  },
  { key: 'summarizing',icon: BarChart3,    label: 'Generating Report'  },
];

export default function ProgressPanel({ phase, progress, fileName, claims, results }) {
  const currentStepIndex = steps.findIndex(s => s.key === phase);
  const pct = phase === 'verifying' && progress.total > 0
    ? Math.round((progress.current / progress.total) * 100)
    : phase === 'extracting' ? 25
    : phase === 'summarizing' ? 90
    : 0;

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '0 24px' }}>
      {/* File badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '14px 20px', marginBottom: 32
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: 'rgba(0,194,178,0.15)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <FileSearch size={20} color="var(--teal)" />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {fileName}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
            {progress.label}
          </div>
        </div>
        <Loader2 size={20} color="var(--teal)" style={{ marginLeft: 'auto', flexShrink: 0,
          animation: 'spin 1s linear infinite' }} />
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Progress bar */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--teal)' }}>
            {progress.label}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
            {pct}%
          </span>
        </div>
        <div style={{ height: 6, background: 'var(--border)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`, borderRadius: 999,
            background: 'linear-gradient(90deg, var(--teal-dim), var(--teal))',
            transition: 'width 0.4s ease',
            boxShadow: '0 0 12px rgba(0,194,178,0.5)'
          }} />
        </div>
      </div>

      {/* Step indicators */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
        {steps.map((step, i) => {
          const Icon = step.icon;
          const done = i < currentStepIndex;
          const active = i === currentStepIndex;
          return (
            <div key={step.key} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 18px', borderRadius: 14,
              background: active ? 'rgba(0,194,178,0.08)' : 'var(--surface)',
              border: `1px solid ${active ? 'rgba(0,194,178,0.3)' : 'var(--border)'}`,
              transition: 'all 0.3s ease'
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? 'rgba(46,204,113,0.15)' : active ? 'rgba(0,194,178,0.15)' : 'var(--surface2)'
              }}>
                <Icon size={17} color={done ? 'var(--green)' : active ? 'var(--teal)' : 'var(--muted)'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontFamily: 'var(--font-head)', fontWeight: 600, fontSize: 14,
                  color: done ? 'var(--green)' : active ? 'var(--white)' : 'var(--muted)'
                }}>
                  {step.label}
                </div>
                {active && phase === 'verifying' && (
                  <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 2 }}>
                    {progress.current} of {progress.total} claims verified
                  </div>
                )}
              </div>
              {done && <span style={{ color: 'var(--green)', fontSize: 18 }}>✓</span>}
              {active && <Loader2 size={16} color="var(--teal)" style={{ animation: 'spin 1s linear infinite' }} />}
            </div>
          );
        })}
      </div>

      {/* Live results preview during verification */}
      {phase === 'verifying' && results.length > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 16 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)', marginBottom: 12, letterSpacing: '0.08em' }}>
            LIVE RESULTS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {claims.slice(0, results.length).map((claim, i) => {
              const res = results[i];
              const verdict = res?.verdict;
              const cls = verdict === 'VERIFIED' ? 'tag-verified'
                : verdict === 'INACCURATE' ? 'tag-inaccurate'
                : verdict === 'FALSE' ? 'tag-false'
                : 'tag-checking';
              const label = verdict === 'CHECKING' ? '…' : verdict;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span className={`tag ${cls}`} style={{ marginTop: 1, flexShrink: 0 }}>{label}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
                    {claim.claim.length > 80 ? claim.claim.slice(0, 80) + '…' : claim.claim}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
