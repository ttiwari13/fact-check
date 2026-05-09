import React, { useState } from 'react';
import ClaimCard from './ClaimCard';
import SummaryPanel from './SummaryPanel';
import { RotateCcw, Download } from 'lucide-react';

const FILTERS = ['ALL', 'FALSE', 'INACCURATE', 'VERIFIED'];

export default function ResultsView({ claims, results, summary, fileName, onReset }) {
  const [filter, setFilter] = useState('ALL');

  const verdictCounts = results.reduce((acc, r) => {
    if (r?.verdict === 'VERIFIED') acc.verified++;
    else if (r?.verdict === 'INACCURATE') acc.inaccurate++;
    else if (r?.verdict === 'FALSE') acc.false++;
    return acc;
  }, { verified: 0, inaccurate: 0, false: 0 });

  const filtered = claims
    .map((c, i) => ({ claim: c, result: results[i], index: i }))
    .filter(({ result }) => filter === 'ALL' || result?.verdict === filter);

  const handleExport = () => {
    const rows = [['#', 'Claim', 'Category', 'Verdict', 'Confidence', 'Explanation', 'Correct Value', 'Source']];
    claims.forEach((c, i) => {
      const r = results[i] || {};
      rows.push([i + 1, c.claim, c.category, r.verdict || '', r.confidence || '', r.explanation || '', r.correct_value || '', r.source || '']);
    });
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'factcheck-report.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 24px' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 26, marginBottom: 4 }}>
            Fact-Check Report
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
            {fileName}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExport} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '9px 16px', color: 'var(--white)',
            cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-head)', fontWeight: 600
          }}>
            <Download size={14} /> Export CSV
          </button>
          <button onClick={onReset} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'var(--teal)', border: 'none',
            borderRadius: 10, padding: '9px 16px', color: '#0a0f1e',
            cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-head)', fontWeight: 700
          }}>
            <RotateCcw size={14} /> New PDF
          </button>
        </div>
      </div>

      {/* Summary panel */}
      <SummaryPanel summary={summary} verdictCounts={verdictCounts} />

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {FILTERS.map(f => {
          const count = f === 'ALL' ? claims.length
            : f === 'VERIFIED' ? verdictCounts.verified
            : f === 'INACCURATE' ? verdictCounts.inaccurate
            : verdictCounts.false;
          const active = filter === f;
          const color = f === 'VERIFIED' ? 'var(--green)' : f === 'INACCURATE' ? 'var(--amber)' : f === 'FALSE' ? 'var(--red)' : 'var(--teal)';
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '7px 16px', borderRadius: 999,
              border: active ? `1px solid ${color}` : '1px solid var(--border)',
              background: active ? `${color}18` : 'var(--surface)',
              color: active ? color : 'var(--muted)',
              fontFamily: 'var(--font-mono)', fontSize: 12, cursor: 'pointer',
              fontWeight: active ? 600 : 400, transition: 'all 0.15s'
            }}>
              {f} {count > 0 && <span style={{ marginLeft: 4, opacity: 0.7 }}>({count})</span>}
            </button>
          );
        })}
      </div>

      {/* Claims list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--muted)', fontSize: 14 }}>
            No claims match this filter.
          </div>
        ) : (
          filtered.map(({ claim, result, index }) => (
            <ClaimCard key={index} claim={claim} result={result} index={index} />
          ))
        )}
      </div>
    </div>
  );
}
