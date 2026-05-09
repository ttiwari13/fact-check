import React, { useState, useRef } from 'react';
import { Upload, FileText, Zap } from 'lucide-react';

export default function UploadZone({ onFile }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFile = (file) => {
    if (file && file.type === 'application/pdf') onFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '0 24px' }}>
      {/* Hero text */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,194,178,0.1)', border: '1px solid rgba(0,194,178,0.25)',
          borderRadius: 999, padding: '6px 16px', marginBottom: 24
        }}>
          <Zap size={12} color="var(--teal)" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', letterSpacing: '0.1em' }}>
             LIVE WEB SEARCH
          </span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-head)', fontSize: 'clamp(36px, 5vw, 58px)',
          fontWeight: 800, lineHeight: 1.05, marginBottom: 16,
          background: 'linear-gradient(135deg, #f0f4f8 40%, #00c2b2)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>
          Truth Layer<br />for Your Docs
        </h1>

        <p style={{ color: 'var(--muted)', fontSize: 16, lineHeight: 1.6, maxWidth: 480, margin: '0 auto' }}>
          Upload any PDF. The agent extracts claims, cross-references them against live web data,
          and flags every inaccuracy — instantly.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--teal)' : 'var(--border)'}`,
          borderRadius: 20,
          padding: '56px 32px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging ? 'rgba(0,194,178,0.05)' : 'var(--surface)',
          transition: 'all 0.2s ease',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Ambient glow when dragging */}
        {dragging && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(circle at center, rgba(0,194,178,0.08) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />
        )}

        <div style={{
          width: 72, height: 72, borderRadius: 18,
          background: 'linear-gradient(135deg, rgba(0,194,178,0.2), rgba(0,194,178,0.05))',
          border: '1px solid rgba(0,194,178,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          <Upload size={28} color="var(--teal)" />
        </div>

        <p style={{ fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
          Drop your PDF here
        </p>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>
          or click to browse files
        </p>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'var(--teal)', borderRadius: 12,
          padding: '12px 28px', fontFamily: 'var(--font-head)',
          fontWeight: 700, fontSize: 15, color: '#0a0f1e',
          boxShadow: '0 4px 24px rgba(0,194,178,0.35)'
        }}>
          <FileText size={16} />
          Select PDF
        </div>

        <p style={{ marginTop: 20, color: 'var(--muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
          PDF files only · Max 50MB recommended
        </p>
        <input ref={inputRef} type="file" accept=".pdf" style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files[0])} />
      </div>

      {/* How it works */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 32 }}>
        {[
          { n: '01', label: 'Extract', desc: 'Pulls stats, dates & figures' },
          { n: '02', label: 'Verify', desc: 'Live web cross-reference' },
          { n: '03', label: 'Report', desc: 'Flags with confidence score' },
        ].map(step => (
          <div key={step.n} style={{
            background: 'var(--surface)', borderRadius: 14,
            padding: '20px 16px', border: '1px solid var(--border)', textAlign: 'center'
          }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', marginBottom: 8 }}>{step.n}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{step.label}</div>
            <div style={{ color: 'var(--muted)', fontSize: 12 }}>{step.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
