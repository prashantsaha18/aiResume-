import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { analyzeResume, uploadResumePDF } from '../api';
import { useResume } from '../context/ResumeContext';
import { Btn, Card, ScoreRing, Badge, TabBar } from '../components/UI';
import toast from 'react-hot-toast';

export default function AnalyzerPage() {
  const { activeResume } = useResume();
  const [resumeText, setResumeText] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState('paste');

  const importFromBuilder = () => {
    if (!activeResume?.full_name) return toast.error('No resume in builder yet');
    const parts = [
      activeResume.full_name, activeResume.email, activeResume.phone,
      activeResume.summary,
      ...(activeResume.experience || []).flatMap(e => [`${e.title} at ${e.company} (${e.period})`, ...(e.bullets || [])]),
      ...(activeResume.education || []).map(e => `${e.degree}, ${e.school}, ${e.year}`),
      `Skills: ${[...(activeResume.technical_skills || []), ...(activeResume.soft_skills || [])].join(', ')}`,
      ...(activeResume.projects || []).map(p => `${p.name}: ${p.desc}`),
      ...(activeResume.certifications || []),
    ];
    setResumeText(parts.filter(Boolean).join('\n'));
    toast.success('Imported from builder!');
  };

  const onDrop = useCallback(async (files) => {
    const file = files[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await uploadResumePDF(form);
      setResumeText(res.data.text);
      toast.success(`Extracted ${res.data.word_count} words from PDF`);
    } catch (e) { toast.error('PDF extraction failed: ' + e.message); }
    setUploading(false);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': ['.pdf'] }, maxFiles: 1 });

  const runAnalysis = async () => {
    if (!resumeText.trim()) return toast.error('Please add resume text first');
    setLoading(true); setResult(null);
    try {
      const res = await analyzeResume({ resume_text: resumeText, job_description: jobDesc });
      setResult(res.data);
    } catch (e) { toast.error(e.message); }
    setLoading(false);
  };

  const scoreCards = result ? [
    { label: 'ATS Score', value: result.ats_score || 0, color: 'var(--blue)' },
    { label: 'Formatting', value: result.formatting_score || 0, color: 'var(--purple)' },
    { label: 'Content', value: result.content_score || 0, color: 'var(--green)' },
    { label: 'Skills', value: result.skills_score || 0, color: 'var(--amber)' },
    { label: 'Keywords', value: result.keywords_score || 0, color: 'var(--cyan)' },
    { label: 'Readability', value: result.readability_score || 0, color: '#f472b6' },
  ] : [];

  return (
    <div className="p-7 max-w-4xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold">Resume Analyzer</h1>
        <p className="text-[var(--text2)] text-sm mt-1">AI-powered ATS analysis and feedback</p>
      </div>

      <TabBar
        tabs={[{ id: 'paste', label: '📋 Paste Text' }, { id: 'upload', label: '📄 Upload PDF' }]}
        active={tab} onChange={setTab}
      />
      <div className="mt-4 mb-4" />

      {tab === 'paste' && (
        <Card className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-medium text-[var(--text2)]">Resume Text</label>
            <Btn variant="ghost" size="sm" onClick={importFromBuilder}>📋 Import from Builder</Btn>
          </div>
          <textarea
            className="w-full h-48 px-4 py-3 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] outline-none focus:border-[var(--blue)] resize-none placeholder:text-[var(--text3)]"
            placeholder="Paste your full resume text here..."
            value={resumeText} onChange={(e) => setResumeText(e.target.value)}
          />
          <p className="text-xs text-[var(--text3)] mt-2">{resumeText.split(/\s+/).filter(Boolean).length} words</p>
        </Card>
      )}

      {tab === 'upload' && (
        <Card className="mb-4">
          <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${isDragActive ? 'border-[var(--blue)] bg-blue-500/5' : 'border-[var(--border)] hover:border-[var(--border2)]'}`}>
            <input {...getInputProps()} />
            <div className="text-4xl mb-3">{uploading ? '⏳' : '📄'}</div>
            {uploading
              ? <p className="text-sm text-[var(--text2)]">Extracting text from PDF...</p>
              : <><p className="text-sm font-medium">{isDragActive ? 'Drop PDF here' : 'Drag & drop your PDF resume'}</p>
                  <p className="text-xs text-[var(--text3)] mt-1">or click to browse · Max 10MB</p></>}
          </div>
          {resumeText && (
            <div className="mt-3 p-3 bg-[var(--bg2)] rounded-lg">
              <p className="text-xs text-[var(--green)]">✓ PDF extracted — {resumeText.split(/\s+/).filter(Boolean).length} words ready for analysis</p>
            </div>
          )}
        </Card>
      )}

      <Card className="mb-4">
        <label className="text-xs font-medium text-[var(--text2)] mb-2 block">Job Description (optional — improves keyword matching)</label>
        <textarea
          className="w-full h-32 px-4 py-3 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] outline-none focus:border-[var(--blue)] resize-none placeholder:text-[var(--text3)]"
          placeholder="Paste the target job description for better ATS keyword matching..."
          value={jobDesc} onChange={(e) => setJobDesc(e.target.value)}
        />
      </Card>

      <Btn onClick={runAnalysis} loading={loading} disabled={!resumeText.trim()} className="mb-6">
        🔍 Analyze Resume
      </Btn>

      {/* Results */}
      {result && (
        <div className="animate-fade-in space-y-5">
          {/* Score rings */}
          <Card>
            <h3 className="font-syne font-semibold text-sm mb-5">Score Breakdown</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {scoreCards.map((s) => (
                <ScoreRing key={s.label} score={Math.round(s.value)} size={72} label={s.label} />
              ))}
            </div>
          </Card>

          {/* Keywords */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">✅ Found Keywords</h3>
              <div className="flex flex-wrap gap-1.5">
                {(result.found_keywords || []).map((k, i) => (
                  <span key={i} className="px-2.5 py-0.5 bg-emerald-500/12 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-medium">{k}</span>
                ))}
              </div>
            </Card>
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">❌ Missing Keywords</h3>
              <div className="flex flex-wrap gap-1.5">
                {(result.missing_keywords || []).map((k, i) => (
                  <span key={i} className="px-2.5 py-0.5 bg-red-500/12 text-red-400 border border-red-500/20 rounded-full text-xs font-medium">{k}</span>
                ))}
              </div>
            </Card>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">💪 Strengths</h3>
              {(result.strengths || []).map((s, i) => (
                <div key={i} className="flex gap-2 items-start mb-2.5 text-sm">
                  <span className="text-[var(--green)] mt-0.5">✓</span>
                  <span className="text-[var(--text)] leading-relaxed">{s}</span>
                </div>
              ))}
            </Card>
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">⚠️ Weaknesses</h3>
              {(result.weaknesses || []).map((w, i) => (
                <div key={i} className="flex gap-2 items-start mb-2.5 text-sm">
                  <span className="text-[var(--red)] mt-0.5">!</span>
                  <span className="text-[var(--text)] leading-relaxed">{w}</span>
                </div>
              ))}
            </Card>
          </div>

          {/* Suggestions */}
          <Card>
            <h3 className="font-syne font-semibold text-sm mb-3">💡 AI Suggestions</h3>
            {(result.suggestions || []).map((s, i) => (
              <div key={i} className="flex gap-3 items-start mb-3 p-3 bg-[var(--bg2)] rounded-lg">
                <span className="text-[var(--blue)] font-bold text-sm min-w-[20px]">{i + 1}.</span>
                <p className="text-sm leading-relaxed">{s}</p>
              </div>
            ))}
          </Card>

          {/* Overall feedback */}
          {result.overall_feedback && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">📝 Overall Assessment</h3>
              <p className="text-sm text-[var(--text2)] leading-relaxed">{result.overall_feedback}</p>
            </Card>
          )}

          {/* Grammar issues */}
          {result.grammar_issues?.length > 0 && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">🔤 Grammar Issues</h3>
              {result.grammar_issues.map((g, i) => (
                <div key={i} className="flex gap-2 items-start mb-2 text-sm">
                  <span className="text-[var(--amber)]">→</span><span>{g}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
