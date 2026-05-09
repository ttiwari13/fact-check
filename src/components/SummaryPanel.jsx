import React from 'react';
import { ShieldAlert, ShieldCheck, Shield, AlertOctagon } from 'lucide-react';

const RISK_CONFIG = {
  LOW:      { icon: ShieldCheck,  color: 'var(--green)', bg: 'rgba(46,204,113,0.1)',  border: 'rgba(46,204,113,0.25)'  },
  MEDIUM:   { icon: Shield,       color: 'var(--amber)', bg: 'rgba(245,166,35,0.1)',  border: 'rgba(245,166,35,0.25)'  },
  HIGH:     { icon: ShieldAlert,  color: 'var(--red)',   bg: 'rgba(232,72,85,0.08)',  border: 'rgba(232,72,85,0.25)'   },
  CRITICAL: { icon: AlertOctagon, color: 'var(--red)',   bg: 'rgba(232,72,85,0.12)',  border: 'rgba(232,72,85,0.4)'    },
};

export default function SummaryPanel({ summary, verdictCounts }) {
  if (!summary) return null;
  const risk = RISK_CONFIG[summary.risk_level] || RISK_CONFIG.MEDIUM;
  const Icon = risk.icon;
  const total = verdictCounts.verified + verdictCounts.inaccurate + verdictCounts.false;

  return (
    <div style={{
      background: risk.bg, border: `1px solid ${risk.border}`,
      borderRadius: 20, padding: '28px 28px', marginBottom: 32
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
        {/* Trust score donut */}
        <div style={{ textAlign: 'center', flexShrink: 0 }}>
          <div style={{ position: 'relative', width: 90, height: 90 }}>
            <svg width="90" height="90" viewBox="0 0 90 90">
              <circle cx="45" cy="45" r="36" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
              <circle cx="45" cy="45" r="36" fill="none" stroke={risk.color} strokeWidth="10"
                strokeDasharray={`${(summary.overall_trust_score / 100) * 226} 226`}
                strokeLinecap="round" transform="rotate(-90 45 45)"
                style={{ transition: 'stroke-dasharray 1s ease' }} />
            </svg>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 20, color: risk.color }}>
                {summary.overall_trust_score}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--muted)' }}>TRUST</span>
            </div>
          </div>
        </div>

        {/* Text content */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Icon size={18} color={risk.color} />
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 11, color: risk.color,
              letterSpacing: '0.1em', fontWeight: 600
            }}>
              {summary.risk_level} RISK
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 18, marginBottom: 10, lineHeight: 1.35 }}>
            {summary.headline}
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.65, marginBottom: 14 }}>
            {summary.recommendation}
          </p>
          {summary.key_issues?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {summary.key_issues.map((issue, i) => (
                <span key={i} style={{
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8, padding: '4px 12px', fontSize: 12, color: 'var(--white)'
                }}> {issue}</span>
              ))}
            </div>
          )}
        </div>

        {/* Verdict breakdown */}
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 130 }}>
          {[
            { label: 'Verified',    count: verdictCounts.verified,   color: 'var(--green)' },
            { label: 'Inaccurate',  count: verdictCounts.inaccurate, color: 'var(--amber)' },
            { label: 'False',       count: verdictCounts.false,       color: 'var(--red)'   },
          ].map(v => (
            <div key={v.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{v.label}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  height: 4, width: Math.round((v.count / total) * 60) + 4,
                  background: v.color, borderRadius: 999, opacity: 0.7
                }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: v.color, fontWeight: 600, minWidth: 20 }}>
                  {v.count}
                </span>
              </div>
            </div>
          ))}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8, marginTop: 4,
            display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>Total</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--white)', fontWeight: 600 }}>{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
