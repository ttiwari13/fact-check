import { useState, useCallback } from 'react';
import { extractTextFromPDF } from '../utils/pdfExtractor';
import { extractClaims, verifyClaim, generateSummary } from '../utils/geminiAPI';

export function useFactCheck() {
  const [phase, setPhase] = useState('idle'); 
  const [progress, setProgress] = useState({ current: 0, total: 0, label: '' });
  const [claims, setClaims] = useState([]);
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState('');

  const reset = useCallback(() => {
    setPhase('idle');
    setProgress({ current: 0, total: 0, label: '' });
    setClaims([]);
    setResults([]);
    setSummary(null);
    setError(null);
    setFileName('');
  }, []);

  const run = useCallback(async (file) => {
    try {
      setError(null);
      setFileName(file.name);
      setPhase('extracting');
      setProgress({ current: 0, total: 1, label: 'Reading PDF…' });
      const text = await extractTextFromPDF(file);
      if (!text.trim()) throw new Error('Could not extract text from this PDF. It may be scanned/image-based.');
      setProgress({ current: 0, total: 1, label: 'Identifying verifiable claims…' });
      const extractedClaims = await extractClaims(text);
      if (!extractedClaims.length) throw new Error('No verifiable claims found in this document.');
      setClaims(extractedClaims);
      setPhase('verifying');
      const verificationResults = [];
      for (let i = 0; i < extractedClaims.length; i++) {
        setProgress({
          current: i + 1,
          total: extractedClaims.length,
          label: `Verifying claim ${i + 1} of ${extractedClaims.length}…`
        });
        setResults(prev => {
          const next = [...prev];
          next[i] = { verdict: 'CHECKING' };
          return next;
        });
        const result = await verifyClaim(extractedClaims[i]);
        verificationResults.push(result);
        setResults([...verificationResults]);
      }
      setPhase('summarizing');
      setProgress({ current: 0, total: 1, label: 'Generating executive summary…' });
      const exec = await generateSummary(extractedClaims, verificationResults);
      setSummary(exec);

      setPhase('done');
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
      setPhase('error');
    }
  }, []);

  return { phase, progress, claims, results, summary, error, fileName, run, reset };
}
