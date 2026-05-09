import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const VERDICT_CONFIG = {
  VERIFIED:   { icon: CheckCircle2, color: 'var(--green)', label: 'Verified',    cls: 'tag-verified'   },
  INACCURATE: { icon: AlertTriangle, color: 'var(--amber)', label: 'Inaccurate', cls: 'tag-inaccurate'  },
  FALSE:      { icon: XCircle,       color: 'var(--red)',   label: 'False',       cls: 'tag-false'       },
};

export default function ClaimCard({ claim, result, index }) {
  const [expanded, setExpanded] = useState(result?.verdict !== 'VERIFIED');
  const cfg = VERDICT_CONFIG[result?.verdict] || VERDICT_CONFIG.FALSE;
  const Icon = cfg.icon;

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 16, overflow: 'hidden',
      borderLeft: `3px solid ${cfg.color}`
    }}>
      {/* Header row */}
      <div
        onClick={() => setExpanded(e => !e)}
        style={{
          display: 'flex', alignItems: 'flex-start', gap: 14,
          padding: '18px 20px', cursor: 'pointer',
          background: expanded ? 'rgba(255,255,255,0.02)' : 'transparent'
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${cfg.color}18`, marginTop: 1
        }}>
          <Icon size={18} color={cfg.color} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
              #{String(index + 1).padStart(2, '0')} · {claim.category}
            </span>
            <span className={`tag ${cfg.cls}`}>{cfg.label}</span>
            {result?.confidence != null && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
                {result.confidence}% confidence
              </span>
            )}
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.55, fontWeight: 500, color: 'var(--white)' }}>
            "{claim.claim}"
          </p>
        </div>

        <div style={{ flexShrink: 0, color: 'var(--muted)', marginTop: 4 }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && result && (
        <div style={{
          padding: '0 20px 18px 70px',
          display: 'flex', flexDirection: 'column', gap: 12
        }}>
          {/* Context */}
          <div style={{
            background: 'var(--surface2)', borderRadius: 10, padding: '10px 14px',
            fontSize: 13, color: 'var(--muted)', lineHeight: 1.55,
            fontStyle: 'italic', borderLeft: `2px solid var(--border)`
          }}>
            Context: {claim.context}
          </div>

          {/* Explanation */}
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.06em' }}>
              FINDING
            </div>
            <p style={{ fontSize: 14, color: 'var(--white)', lineHeight: 1.6 }}>
              {result.explanation}
            </p>
          </div>

          {/* Correct value if inaccurate/false */}
          {result.correct_value && (
            <div style={{
              background: result.verdict === 'INACCURATE' ? 'rgba(245,166,35,0.08)' : 'rgba(232,72,85,0.08)',
              border: `1px solid ${result.verdict === 'INACCURATE' ? 'rgba(245,166,35,0.2)' : 'rgba(232,72,85,0.2)'}`,
              borderRadius: 10, padding: '10px 14px'
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: result.verdict === 'INACCURATE' ? 'var(--amber)' : 'var(--red)', marginBottom: 4, letterSpacing: '0.06em' }}>
                CORRECT VALUE
              </div>
              <p style={{ fontSize: 14, color: 'var(--white)', fontWeight: 500 }}>
                {result.correct_value}
              </p>
            </div>
          )}

          {/* Source */}
          {result.source && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ExternalLink size={12} color="var(--muted)" />
              <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                Source: {result.source}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
