import React, { useState } from 'react';
import { useResume } from '../context/ResumeContext';
import { Btn, Card, Input, Select } from '../components/UI';
import { generateCoverLetter, jobApplyAssistant, generatePortfolio } from '../api';
import toast from 'react-hot-toast';

function getResumeText(r) {
  if (!r?.full_name) return '';
  return [
    r.full_name, r.email, r.summary,
    ...(r.experience || []).flatMap(e => [`${e.title} at ${e.company}`, ...(e.bullets || [])]),
    `Skills: ${[...(r.technical_skills || []), ...(r.soft_skills || [])].join(', ')}`,
    ...(r.projects || []).map(p => `${p.name}: ${p.desc}`),
  ].filter(Boolean).join('\n');
}

// ── Cover Letter ──────────────────────────────────────────────────────────────
export function CoverLetterPage() {
  const { activeResume } = useResume();
  const [form, setForm] = useState({ company: '', role: '', jd: '', tone: 'professional' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const generate = async () => {
    const resumeText = getResumeText(activeResume);
    if (!resumeText) return toast.error('Fill in Resume Builder first');
    if (!form.company || !form.role) return toast.error('Company and role are required');
    setLoading(true); setResult('');
    try {
      const res = await generateCoverLetter({ resume_text: resumeText, ...form, job_description: form.jd });
      setResult(res.data.cover_letter);
    } catch (e) { toast.error(e.message); }
    setLoading(false);
  };

  return (
    <div className="p-7 max-w-3xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold">📝 Cover Letter Generator</h1>
        <p className="text-[var(--text2)] text-sm mt-1">AI-crafted cover letters tailored to your target role</p>
      </div>

      <Card className="mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <Input label="Company Name *" placeholder="Google, Stripe, Airbnb..." value={form.company} onChange={set('company')} />
          <Input label="Job Role *" placeholder="Senior Software Engineer..." value={form.role} onChange={set('role')} />
        </div>
        <div className="mb-4">
          <Select label="Tone" value={form.tone} onChange={set('tone')}>
            <option value="professional">Professional</option>
            <option value="enthusiastic">Enthusiastic</option>
            <option value="formal">Formal & Traditional</option>
            <option value="conversational">Conversational & Modern</option>
            <option value="concise">Concise & Direct</option>
          </Select>
        </div>
        <Input label="Job Description (optional)" textarea value={form.jd} onChange={set('jd')} rows={5}
          placeholder="Paste the job description for more targeted, keyword-rich cover letter..." />
        <div className="mt-4">
          <Btn onClick={generate} loading={loading}>✨ Generate Cover Letter</Btn>
        </div>
      </Card>

      {result && (
        <Card className="animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-syne font-semibold text-sm">Generated Cover Letter</h3>
            <div className="flex gap-2">
              <Btn variant="ghost" size="sm" onClick={() => { navigator.clipboard?.writeText(result); toast.success('Copied!'); }}>Copy</Btn>
              <Btn variant="ghost" size="sm" onClick={() => window.print()}>Print</Btn>
            </div>
          </div>
          <div className="bg-white text-gray-800 rounded-xl p-8 text-sm leading-relaxed whitespace-pre-wrap font-dm shadow-inner">
            {result}
          </div>
        </Card>
      )}
    </div>
  );
}

// ── Job Match ─────────────────────────────────────────────────────────────────
export function JobMatchPage() {
  const { activeResume } = useResume();
  const [form, setForm] = useState({ job_title: '', job_description: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const analyze = async () => {
    const resumeText = getResumeText(activeResume);
    if (!resumeText) return toast.error('Fill in Resume Builder first');
    if (!form.job_title || !form.job_description) return toast.error('Both fields are required');
    setLoading(true); setResult(null);
    try {
      const res = await jobApplyAssistant({ resume_text: resumeText, ...form });
      setResult(res.data);
    } catch (e) { toast.error(e.message); }
    setLoading(false);
  };

  const verdictColor = result?.verdict_color === 'green' ? 'var(--green)'
    : result?.verdict_color === 'red' ? 'var(--red)' : 'var(--amber)';

  return (
    <div className="p-7 max-w-3xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold">🎯 Job Apply Assistant</h1>
        <p className="text-[var(--text2)] text-sm mt-1">Should you apply? Get an honest AI assessment before submitting</p>
      </div>

      <Card className="mb-4">
        <Input label="Job Title *" placeholder="Senior Frontend Engineer at Meta..." value={form.job_title} onChange={set('job_title')} className="mb-4" />
        <Input label="Full Job Description *" textarea value={form.job_description} onChange={set('job_description')} rows={8}
          placeholder="Paste the complete job description including requirements, responsibilities, and qualifications..." />
        <div className="mt-4">
          <Btn onClick={analyze} loading={loading}>🎯 Analyze Job Match</Btn>
        </div>
      </Card>

      {result && (
        <div className="animate-fade-in space-y-4">
          {/* Verdict */}
          <Card>
            <div className="flex items-center gap-5">
              <div className="text-5xl font-syne font-bold" style={{ color: verdictColor }}>{result.match_score}%</div>
              <div>
                <div className="font-syne font-bold text-lg" style={{ color: verdictColor }}>{result.verdict}</div>
                <div className="text-xs text-[var(--text2)] mt-1">Callback likelihood: <span className="font-medium" style={{ color: verdictColor }}>{result.likelihood_of_callback}</span></div>
              </div>
            </div>
            {result.reasoning && <p className="mt-4 text-sm text-[var(--text2)] leading-relaxed border-t border-[var(--border)] pt-4">{result.reasoning}</p>}
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3 text-emerald-400">💪 Your Strengths</h3>
              {(result.top_strengths || []).map((s, i) => (
                <div key={i} className="flex gap-2 text-sm mb-2"><span className="text-emerald-400">✓</span><span>{s}</span></div>
              ))}
            </Card>
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3 text-[var(--red)]">⚠️ Key Gaps</h3>
              {(result.key_gaps || []).map((g, i) => (
                <div key={i} className="flex gap-2 text-sm mb-2"><span className="text-[var(--red)]">!</span><span>{g}</span></div>
              ))}
            </Card>
          </div>

          {result.application_tips?.length > 0 && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">📋 Before You Apply</h3>
              {result.application_tips.map((t, i) => (
                <div key={i} className="flex gap-3 mb-2.5 p-2.5 bg-[var(--bg2)] rounded-lg text-sm">
                  <span className="text-[var(--blue)] font-bold min-w-[20px]">{i + 1}.</span><span>{t}</span>
                </div>
              ))}
            </Card>
          )}

          {result.interview_talking_points?.length > 0 && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-3">🗣 Interview Talking Points</h3>
              {result.interview_talking_points.map((t, i) => (
                <div key={i} className="flex gap-2 text-sm mb-2"><span className="text-[var(--purple)]">→</span><span>{t}</span></div>
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

// ── Portfolio Generator ───────────────────────────────────────────────────────
export function PortfolioPage() {
  const { activeResume } = useResume();
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(false);
  const [html, setHtml] = useState('');

  const generate = async () => {
    const resumeText = getResumeText(activeResume);
    if (!resumeText) return toast.error('Fill in Resume Builder first');
    setLoading(true); setHtml('');
    try {
      const res = await generatePortfolio({ resume_text: resumeText, theme });
      setHtml(res.data.portfolio_html);
      toast.success('Portfolio generated!');
    } catch (e) { toast.error(e.message); }
    setLoading(false);
  };

  const download = () => {
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(activeResume?.full_name || 'portfolio').replace(/\s/g, '-').toLowerCase()}-portfolio.html`;
    a.click();
    toast.success('Download started!');
  };

  return (
    <div className="p-7 max-w-3xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold">🌐 Portfolio Generator</h1>
        <p className="text-[var(--text2)] text-sm mt-1">Generate a complete personal portfolio website from your resume data</p>
      </div>

      <Card className="mb-6 text-center py-10">
        <div className="text-5xl mb-4">🌐</div>
        <h3 className="font-syne font-bold text-lg mb-2">One-Click Portfolio</h3>
        <p className="text-sm text-[var(--text2)] max-w-sm mx-auto leading-relaxed mb-6">
          Generate a beautiful, dark-themed single-page portfolio website from your resume.
          Download as HTML and deploy anywhere — GitHub Pages, Netlify, Vercel.
        </p>
        <div className="flex items-center justify-center gap-3 mb-6">
          <label className="text-xs text-[var(--text2)]">Theme:</label>
          {['dark', 'light', 'minimal'].map((t) => (
            <button key={t} onClick={() => setTheme(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${theme === t ? 'bg-blue-500/15 text-[var(--blue)] border-blue-500/25' : 'border-[var(--border)] text-[var(--text2)] hover:border-[var(--border2)]'}`}>
              {t}
            </button>
          ))}
        </div>
        <Btn onClick={generate} loading={loading} className="mx-auto">
          ⚡ Generate My Portfolio
        </Btn>
      </Card>

      {html && (
        <Card className="animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-syne font-semibold text-sm">✅ Portfolio Ready</h3>
            <Btn variant="success" onClick={download}>⬇ Download HTML</Btn>
          </div>
          <div className="bg-[var(--bg2)] rounded-lg p-3 font-mono text-xs text-[var(--text3)] max-h-40 overflow-auto">
            {html.slice(0, 800)}...
          </div>
          <p className="text-xs text-[var(--text2)] mt-3">
            {html.length.toLocaleString()} characters generated. Download and open in a browser to preview, then deploy to GitHub Pages or Netlify.
          </p>
        </Card>
      )}
    </div>
  );
}
