import React, { useState } from 'react';
import { useResume } from '../context/ResumeContext';
import { Btn, Card, AIResult } from '../components/UI';
import {
  improveResume, detectWeaknesses, checkGrammar,
  atsKeywordMatch, skillGapAnalysis, detectFakeResume,
  recommendJobRoles, enhanceBullet,
} from '../api';
import toast from 'react-hot-toast';

const TOOLS = [
  { id: 'ats', icon: '🎯', title: 'ATS Keyword Match', desc: 'Compare resume vs job description', needsJD: true, color: 'var(--blue)' },
  { id: 'skillgap', icon: '🔬', title: 'Skill Gap Detector', desc: 'Identify missing skills for target role', needsJD: true, color: 'var(--purple)' },
  { id: 'improver', icon: '⚡', title: 'AI Resume Improver', desc: 'One-click professional rewrite', color: 'var(--cyan)' },
  { id: 'bullet', icon: '✏️', title: 'Bullet Point Enhancer', desc: 'Improve individual bullet points', needsBullet: true, color: 'var(--amber)' },
  { id: 'weakness', icon: '🔎', title: 'Weakness Detector', desc: 'Find and fix resume weaknesses', color: 'var(--red)' },
  { id: 'grammar', icon: '📖', title: 'Grammar Checker', desc: 'Grammar, readability & passive voice', color: 'var(--green)' },
  { id: 'fake', icon: '🚨', title: 'Fake Resume Detector', desc: 'Spot exaggerated claims & buzzwords', color: 'var(--amber)' },
  { id: 'jobroles', icon: '💼', title: 'Job Role Recommender', desc: 'Best-fit job titles for your profile', color: 'var(--cyan)' },
];

function getResumeText(r) {
  return [
    r.full_name, r.email, r.summary,
    ...(r.experience || []).flatMap(e => [`${e.title} at ${e.company} (${e.period})`, ...(e.bullets || [])]),
    ...(r.education || []).map(e => `${e.degree}, ${e.school}`),
    `Skills: ${[...(r.technical_skills || []), ...(r.soft_skills || [])].join(', ')}`,
    ...(r.projects || []).map(p => `${p.name}: ${p.desc}`),
    ...(r.certifications || []),
  ].filter(Boolean).join('\n');
}

function ToolPanel({ tool, onBack, resumeText }) {
  const [jd, setJd] = useState('');
  const [bullet, setBullet] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    if (!resumeText) return toast.error('No resume loaded. Fill in the Resume Builder first.');
    setLoading(true); setResult(null);
    try {
      let res;
      switch (tool.id) {
        case 'ats': res = await atsKeywordMatch({ resume_text: resumeText, job_description: jd }); break;
        case 'skillgap': res = await skillGapAnalysis({ resume_text: resumeText, job_description: jd }); break;
        case 'improver': res = await improveResume({ resume_text: resumeText }); break;
        case 'bullet': res = await enhanceBullet({ bullet }); break;
        case 'weakness': res = await detectWeaknesses({ resume_text: resumeText }); break;
        case 'grammar': res = await checkGrammar({ resume_text: resumeText }); break;
        case 'fake': res = await detectFakeResume({ resume_text: resumeText }); break;
        case 'jobroles': res = await recommendJobRoles({ resume_text: resumeText }); break;
        default: break;
      }
      setResult(res.data);
    } catch (e) { toast.error(e.message); }
    setLoading(false);
  };

  const canRun = !loading && (tool.needsJD ? jd.trim() : true) && (tool.needsBullet ? bullet.trim() : true);
  const resultText = result ? JSON.stringify(result, null, 2) : '';

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Btn variant="ghost" size="sm" onClick={onBack}>← Back</Btn>
        <div>
          <h2 className="font-syne text-xl font-bold">{tool.icon} {tool.title}</h2>
          <p className="text-[var(--text2)] text-sm">{tool.desc}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 max-w-3xl">
        {/* Resume context */}
        <Card>
          <p className="text-xs text-[var(--text2)] mb-2">Using resume from builder</p>
          <div className="px-3 py-2 bg-[var(--bg2)] rounded-lg text-xs text-[var(--text3)] border border-[var(--border)] truncate">
            {resumeText ? resumeText.slice(0, 120) + '...' : 'No resume — go to Resume Builder first'}
          </div>
        </Card>

        {tool.needsJD && (
          <Card>
            <label className="text-xs font-medium text-[var(--text2)] block mb-2">Job Description *</label>
            <textarea
              className="w-full h-36 px-4 py-3 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] outline-none focus:border-[var(--blue)] resize-none placeholder:text-[var(--text3)]"
              placeholder="Paste the full job description here..."
              value={jd} onChange={(e) => setJd(e.target.value)}
            />
          </Card>
        )}

        {tool.needsBullet && (
          <Card>
            <label className="text-xs font-medium text-[var(--text2)] block mb-2">Bullet Point to Enhance *</label>
            <textarea
              className="w-full h-24 px-4 py-3 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] outline-none focus:border-[var(--blue)] resize-none placeholder:text-[var(--text3)]"
              placeholder="Paste a bullet point from your resume e.g. 'Responsible for managing team projects'"
              value={bullet} onChange={(e) => setBullet(e.target.value)}
            />
          </Card>
        )}

        <Btn onClick={run} disabled={!canRun} loading={loading}>
          {tool.icon} Run {tool.title}
        </Btn>

        {result && (
          <div className="animate-fade-in">
            {/* Pretty render for known shapes */}
            {tool.id === 'ats' && <ATSResult data={result} />}
            {tool.id === 'skillgap' && <SkillGapResult data={result} />}
            {tool.id === 'bullet' && <BulletResult data={result} />}
            {tool.id === 'jobroles' && <JobRolesResult data={result} />}
            {!['ats','skillgap','bullet','jobroles'].includes(tool.id) && (
              <AIResult title={`${tool.icon} ${tool.title} Results`} text={resultText}
                onCopy={() => toast.success('Copied!')} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ATSResult({ data }) {
  return (
    <Card>
      <div className="flex items-center gap-4 mb-4">
        <div className="text-4xl font-syne font-bold text-[var(--blue)]">{data.match_score || data.keyword_match_percentage}%</div>
        <div>
          <div className="font-semibold">{data.recommendation}</div>
          <div className="text-xs text-[var(--text2)]">{data.reasoning}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs font-medium text-[var(--text2)] mb-2">✅ Matched Keywords</p>
          <div className="flex flex-wrap gap-1">{(data.matched_keywords || []).map((k,i)=><span key={i} className="text-xs px-2 py-0.5 bg-emerald-500/12 text-emerald-400 rounded-full">{k}</span>)}</div>
        </div>
        <div>
          <p className="text-xs font-medium text-[var(--text2)] mb-2">❌ Missing Critical</p>
          <div className="flex flex-wrap gap-1">{(data.missing_critical_keywords || []).map((k,i)=><span key={i} className="text-xs px-2 py-0.5 bg-red-500/12 text-red-400 rounded-full">{k}</span>)}</div>
        </div>
      </div>
      {data.optimization_tips && <div><p className="text-xs font-medium text-[var(--text2)] mb-2">💡 Tips</p>{data.optimization_tips.map((t,i)=><div key={i} className="text-xs text-[var(--text)] mb-1">• {t}</div>)}</div>}
    </Card>
  );
}

function SkillGapResult({ data }) {
  return (
    <Card>
      <div className="text-3xl font-syne font-bold text-[var(--blue)] mb-4">{data.overall_readiness}% Readiness</div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div><p className="text-xs font-medium text-emerald-400 mb-2">✅ Matching Skills</p>{(data.matching_skills||[]).map((s,i)=><div key={i} className="text-xs text-[var(--text)] mb-1">• {s}</div>)}</div>
        <div><p className="text-xs font-medium text-red-400 mb-2">❌ Critical Missing</p>{(data.critical_missing_skills||[]).map((s,i)=><div key={i} className="text-xs text-[var(--text)] mb-1">• {s}</div>)}</div>
      </div>
      {data.learning_path?.length > 0 && (
        <div><p className="text-xs font-medium text-[var(--text2)] mb-2">📚 Learning Path</p>
          {data.learning_path.map((lp,i)=><div key={i} className="mb-2 p-2 bg-[var(--bg2)] rounded-lg"><div className="text-xs font-medium">{lp.skill} <span className="text-[var(--text3)]">· {lp.estimated_time}</span></div><div className="text-xs text-[var(--text2)]">{lp.resources?.join(', ')}</div></div>)}
        </div>
      )}
    </Card>
  );
}

function BulletResult({ data }) {
  return (
    <Card>
      {data.issues_with_original?.length > 0 && (
        <div className="mb-4"><p className="text-xs font-medium text-[var(--red)] mb-2">Issues with original</p>{data.issues_with_original.map((i,k)=><div key={k} className="text-xs text-[var(--text)] mb-1">• {i}</div>)}</div>
      )}
      <p className="text-xs font-medium text-[var(--text2)] mb-3">✨ Enhanced Alternatives</p>
      {(data.alternatives || []).map((alt, i) => (
        <div key={i} className="mb-3 p-3 bg-[var(--bg2)] rounded-lg border border-[var(--border)]">
          <div className="text-sm font-medium text-[var(--text)] mb-1">"{alt.text}"</div>
          <div className="text-xs text-[var(--text3)]">{alt.reason}</div>
          <button className="mt-2 text-xs text-[var(--blue)] hover:underline" onClick={()=>{navigator.clipboard?.writeText(alt.text);toast.success('Copied!');}}>Copy</button>
        </div>
      ))}
    </Card>
  );
}

function JobRolesResult({ data }) {
  return (
    <div className="space-y-3">
      {(data.recommendations || []).map((r, i) => (
        <Card key={i}>
          <div className="flex items-center justify-between mb-2">
            <div className="font-syne font-semibold text-sm">{r.title}</div>
            <span className="text-[var(--blue)] font-bold text-sm">{r.match_percentage}%</span>
          </div>
          <div className="text-xs text-[var(--text2)] mb-2">{r.why_good_fit}</div>
          <div className="text-xs text-[var(--green)] font-medium">{r.salary_range}</div>
          {r.top_companies_hiring?.length > 0 && <div className="text-xs text-[var(--text3)] mt-1">Hiring: {r.top_companies_hiring.join(', ')}</div>}
        </Card>
      ))}
    </div>
  );
}

export default function AIToolsPage() {
  const { activeResume } = useResume();
  const [activeTool, setActiveTool] = useState(null);
  const resumeText = getResumeText(activeResume || {});

  if (activeTool) {
    return (
      <div className="p-7 max-w-4xl animate-fade-in">
        <ToolPanel tool={activeTool} onBack={() => setActiveTool(null)} resumeText={resumeText} />
      </div>
    );
  }

  return (
    <div className="p-7 max-w-5xl animate-fade-in">
      <div className="mb-7">
        <h1 className="font-syne text-2xl font-bold">AI Toolkit</h1>
        <p className="text-[var(--text2)] text-sm mt-1">8 powerful AI tools to supercharge your resume and career</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {TOOLS.map((tool) => (
          <div
            key={tool.id}
            onClick={() => setActiveTool(tool)}
            className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-5 cursor-pointer transition-all hover:border-[var(--border2)] hover:bg-[var(--bg4)] hover:-translate-y-1 group"
          >
            <div className="text-3xl mb-3">{tool.icon}</div>
            <div className="font-syne font-semibold text-sm mb-1.5 group-hover:text-[var(--blue)] transition-colors">{tool.title}</div>
            <div className="text-xs text-[var(--text2)] leading-relaxed mb-4">{tool.desc}</div>
            <div className="flex items-center justify-between">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/12 text-[var(--blue)] font-medium">AI Powered</span>
              <span className="text-[var(--text3)] group-hover:text-[var(--blue)] transition-colors text-sm">→</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
