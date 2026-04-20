import React, { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useResume } from '../context/ResumeContext';
import ResumePreview from '../components/ResumePreview';
import { Btn, Card, Input, TabBar, Badge } from '../components/UI';
import toast from 'react-hot-toast';
import { enhanceBullet } from '../api';

const TABS = [
  { id: 'personal', label: '👤 Personal' },
  { id: 'experience', label: '💼 Experience' },
  { id: 'education', label: '🎓 Education' },
  { id: 'skills', label: '🛠 Skills' },
  { id: 'projects', label: '🚀 Projects' },
  { id: 'extras', label: '🏆 Extras' },
  { id: 'versions', label: '🕐 Versions' },
];

const TEMPLATES = {
  fresher: {
    label: '🎓 Fresher', full_name: 'Your Name', email: 'email@university.edu', phone: '+1 (555) 000-0000', location: 'City, State',
    summary: 'Motivated recent graduate with strong CS foundations seeking entry-level opportunities to apply academic knowledge.',
    education: [{ degree: 'B.S. Computer Science', school: 'State University', year: '2024', gpa: '3.7' }],
    experience: [{ title: 'Intern', company: 'Tech Company', period: 'Summer 2023', bullets: ['Developed features for web app', 'Collaborated with senior engineers'] }],
    technical_skills: ['Python', 'Java', 'JavaScript', 'HTML/CSS', 'Git', 'SQL'],
    soft_skills: ['Quick Learner', 'Team Player', 'Communication'],
    projects: [{ name: 'Final Year Project', desc: 'Built ML model for sentiment analysis with 85% accuracy using Python and scikit-learn.' }],
    certifications: ['Google IT Support Certificate', 'Coursera Python Specialization'],
  },
  developer: {
    label: '💻 Developer', full_name: 'Your Name', email: 'dev@email.com', phone: '+1 (555) 000-0000', location: 'Remote / San Francisco, CA',
    summary: 'Senior full-stack engineer with 6+ years building scalable microservices and React applications. Passionate about developer experience and system design.',
    education: [{ degree: 'B.S. Computer Science', school: 'UC Berkeley', year: '2018', gpa: '3.9' }],
    experience: [{ title: 'Senior Software Engineer', company: 'BigTech Inc.', period: '2020–Present', bullets: ['Architected microservices serving 10M+ daily requests', 'Led team of 8 engineers across 3 time zones', 'Reduced infrastructure costs by $200K/year'] }],
    technical_skills: ['React', 'Node.js', 'Go', 'Kubernetes', 'AWS', 'PostgreSQL', 'Redis', 'Kafka', 'TypeScript'],
    soft_skills: ['Technical Leadership', 'System Design', 'Mentoring', 'Agile'],
    projects: [{ name: 'Open Source Library', desc: 'Maintainer of popular OSS library with 15K GitHub stars and 200+ contributors.' }],
    certifications: ['AWS Solutions Architect', 'CKA Kubernetes Administrator'],
  },
  internship: {
    label: '🚀 Internship', full_name: 'Your Name', email: 'student@university.edu', phone: '+1 (555) 000-0000', location: 'College Town, State',
    summary: 'Junior CS student passionate about software development, eager to contribute to real-world projects through a software engineering internship.',
    education: [{ degree: 'B.S. Computer Science (Junior)', school: 'State University', year: 'Expected 2026', gpa: '3.6' }],
    experience: [{ title: 'Teaching Assistant', company: 'CS Department', period: '2023–Present', bullets: ['Graded assignments for 150 students', 'Held weekly office hours for Data Structures'] }],
    technical_skills: ['Python', 'JavaScript', 'React', 'SQL', 'Git', 'HTML/CSS'],
    soft_skills: ['Detail-Oriented', 'Communication', 'Problem Solving'],
    projects: [{ name: 'Portfolio Website', desc: 'Built and deployed responsive React portfolio on Netlify.' }],
    certifications: ['Coursera Python for Everybody'],
  },
};

function BulletRow({ value, onChange, onRemove, onEnhance }) {
  const [loading, setLoading] = useState(false);
  const enhance = async () => {
    if (!value.trim()) return;
    setLoading(true);
    try {
      const res = await enhanceBullet({ bullet: value });
      const best = res.data.alternatives?.[0]?.text;
      if (best) { onChange(best); toast.success('Bullet enhanced!'); }
    } catch { toast.error('Enhancement failed'); }
    setLoading(false);
  };
  return (
    <div className="flex gap-2 items-start">
      <textarea
        className="flex-1 px-3 py-2 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-[var(--text)] text-sm outline-none focus:border-[var(--blue)] resize-none"
        rows={2} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder="• Achievement or responsibility..."
      />
      <div className="flex flex-col gap-1 flex-shrink-0">
        <button onClick={enhance} disabled={loading} title="AI enhance" className="px-2 py-1 bg-blue-500/10 text-[var(--blue)] border border-blue-500/20 rounded text-xs hover:bg-blue-500/20 disabled:opacity-50">
          {loading ? '...' : '✨'}
        </button>
        <button onClick={onRemove} className="px-2 py-1 bg-red-500/10 text-[var(--red)] border border-red-500/20 rounded text-xs hover:bg-red-500/20">✕</button>
      </div>
    </div>
  );
}

export default function BuilderPage() {
  const { activeResume, setActiveResume, saving, saveResume, resumes, fetchResumes, removeResume } = useResume();
  const [tab, setTab] = useState('personal');
  const [showPreview, setShowPreview] = useState(true);
  const [sections, setSections] = useState(['experience', 'education', 'skills', 'projects', 'extras']);

  useEffect(() => { fetchResumes(); }, [fetchResumes]);

  const set = useCallback((key, val) => {
    setActiveResume((prev) => ({ ...prev, [key]: val }));
  }, [setActiveResume]);

  const setSkillsText = (key, text) => {
    set(key, text.split(',').map((s) => s.trim()).filter(Boolean));
  };

  const addExp = () => set('experience', [...(activeResume.experience || []), { title: '', company: '', period: '', location: '', bullets: [''] }]);
  const addEdu = () => set('education', [...(activeResume.education || []), { degree: '', school: '', year: '', gpa: '' }]);
  const addProj = () => set('projects', [...(activeResume.projects || []), { name: '', tech: '', desc: '' }]);
  const removeExp = (i) => set('experience', activeResume.experience.filter((_, k) => k !== i));
  const removeEdu = (i) => set('education', activeResume.education.filter((_, k) => k !== i));
  const removeProj = (i) => set('projects', activeResume.projects.filter((_, k) => k !== i));

  const updateExp = (i, field, val) => {
    const next = [...(activeResume.experience || [])];
    next[i] = { ...next[i], [field]: val };
    set('experience', next);
  };
  const updateBullet = (expIdx, bIdx, val) => {
    const next = [...(activeResume.experience || [])];
    const bullets = [...(next[expIdx].bullets || [])];
    bullets[bIdx] = val;
    next[expIdx] = { ...next[expIdx], bullets };
    set('experience', next);
  };
  const addBullet = (i) => {
    const next = [...(activeResume.experience || [])];
    next[i] = { ...next[i], bullets: [...(next[i].bullets || []), ''] };
    set('experience', next);
  };
  const removeBullet = (expIdx, bIdx) => {
    const next = [...(activeResume.experience || [])];
    next[expIdx].bullets = next[expIdx].bullets.filter((_, k) => k !== bIdx);
    set('experience', next);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(sections);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    setSections(items);
  };

  const applyTemplate = (key) => {
    const t = TEMPLATES[key];
    setActiveResume((prev) => ({ ...prev, ...t, soft_skills: t.soft_skills || [], technical_skills: t.technical_skills || [] }));
    toast.success(`${t.label} template applied!`);
  };

  const handleSave = () => saveResume(activeResume);

  const handleDownloadPDF = () => {
    window.print();
    toast.success('Print dialog opened. Save as PDF.');
  };

  const r = activeResume;

  return (
    <div className="p-6 max-w-7xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="font-syne text-2xl font-bold">Resume Builder</h1>
          <p className="text-[var(--text2)] text-sm mt-1">Build your professional story</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Btn variant="ghost" size="sm" onClick={() => setShowPreview((p) => !p)}>
            {showPreview ? '👁 Hide Preview' : '👁 Show Preview'}
          </Btn>
          {Object.entries(TEMPLATES).map(([k, t]) => (
            <Btn key={k} variant="ghost" size="sm" onClick={() => applyTemplate(k)}>{t.label}</Btn>
          ))}
          <Btn variant="success" size="sm" onClick={handleSave} loading={saving}>💾 Save</Btn>
          <Btn size="sm" onClick={handleDownloadPDF}>⬇ PDF</Btn>
        </div>
      </div>

      {/* Resume name */}
      <div className="mb-5 max-w-xs">
        <Input label="Resume Name" value={r.name || ''} onChange={(e) => set('name', e.target.value)} placeholder="My Resume" />
      </div>

      <TabBar tabs={TABS} active={tab} onChange={setTab} />
      <div className="mt-5" />

      <div className={`grid gap-5 ${showPreview ? 'grid-cols-1 xl:grid-cols-[1fr_380px]' : 'grid-cols-1'}`}>
        {/* Editor */}
        <div className="min-w-0">

          {/* Personal */}
          {tab === 'personal' && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Full Name" value={r.full_name || ''} onChange={(e) => set('full_name', e.target.value)} placeholder="Alex Johnson" />
                <Input label="Email" type="email" value={r.email || ''} onChange={(e) => set('email', e.target.value)} placeholder="alex@email.com" />
                <Input label="Phone" value={r.phone || ''} onChange={(e) => set('phone', e.target.value)} placeholder="+1 (555) 234-5678" />
                <Input label="Location" value={r.location || ''} onChange={(e) => set('location', e.target.value)} placeholder="San Francisco, CA" />
                <Input label="LinkedIn URL" value={r.linkedin_url || ''} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="linkedin.com/in/alex" />
                <Input label="GitHub URL" value={r.github_url || ''} onChange={(e) => set('github_url', e.target.value)} placeholder="github.com/alex" />
                <Input label="Portfolio URL" value={r.portfolio_url || ''} onChange={(e) => set('portfolio_url', e.target.value)} placeholder="alexjohnson.dev" />
              </div>
              <div className="mt-4">
                <Input label="Professional Summary" textarea value={r.summary || ''} onChange={(e) => set('summary', e.target.value)} rows={4} placeholder="Experienced engineer with a passion for..." />
              </div>
            </Card>
          )}

          {/* Experience */}
          {tab === 'experience' && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-syne font-semibold text-sm">Work Experience</h3>
                <Btn variant="ghost" size="sm" onClick={addExp}>+ Add Role</Btn>
              </div>
              <div className="flex flex-col gap-6">
                {(r.experience || []).map((exp, i) => (
                  <div key={i} className="relative pb-6 border-b border-[var(--border)] last:border-0 last:pb-0">
                    <button onClick={() => removeExp(i)} className="absolute top-0 right-0 text-[var(--text3)] hover:text-[var(--red)] text-xs px-2 py-1 rounded border border-[var(--border)] hover:border-red-500/30">Remove</button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 pr-20">
                      <Input label="Job Title" value={exp.title || ''} onChange={(e) => updateExp(i, 'title', e.target.value)} placeholder="Senior Engineer" />
                      <Input label="Company" value={exp.company || ''} onChange={(e) => updateExp(i, 'company', e.target.value)} placeholder="Acme Corp" />
                      <Input label="Period" value={exp.period || ''} onChange={(e) => updateExp(i, 'period', e.target.value)} placeholder="2021 – Present" />
                      <Input label="Location (optional)" value={exp.location || ''} onChange={(e) => updateExp(i, 'location', e.target.value)} placeholder="Remote / NYC" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[var(--text2)]">Bullet Points <span className="text-[var(--text3)]">(✨ = AI enhance)</span></label>
                      {(exp.bullets || []).map((b, j) => (
                        <BulletRow key={j} value={b}
                          onChange={(v) => updateBullet(i, j, v)}
                          onRemove={() => removeBullet(i, j)}
                          onEnhance={() => {}}
                        />
                      ))}
                      <Btn variant="ghost" size="sm" onClick={() => addBullet(i)}>+ Add Bullet</Btn>
                    </div>
                  </div>
                ))}
                {(r.experience || []).length === 0 && (
                  <p className="text-[var(--text3)] text-sm text-center py-6">No experience added yet. Click "+ Add Role" to start.</p>
                )}
              </div>
            </Card>
          )}

          {/* Education */}
          {tab === 'education' && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-syne font-semibold text-sm">Education</h3>
                <Btn variant="ghost" size="sm" onClick={addEdu}>+ Add</Btn>
              </div>
              {(r.education || []).map((edu, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5 pb-5 border-b border-[var(--border)] last:border-0">
                  <Input label="Degree" value={edu.degree || ''} onChange={(e) => { const n=[...r.education]; n[i]={...n[i],degree:e.target.value}; set('education',n); }} placeholder="B.S. Computer Science" />
                  <Input label="School" value={edu.school || ''} onChange={(e) => { const n=[...r.education]; n[i]={...n[i],school:e.target.value}; set('education',n); }} placeholder="MIT" />
                  <Input label="Graduation Year" value={edu.year || ''} onChange={(e) => { const n=[...r.education]; n[i]={...n[i],year:e.target.value}; set('education',n); }} placeholder="2024" />
                  <Input label="GPA (optional)" value={edu.gpa || ''} onChange={(e) => { const n=[...r.education]; n[i]={...n[i],gpa:e.target.value}; set('education',n); }} placeholder="3.8" />
                  <div className="md:col-span-2 flex justify-end"><Btn variant="danger" size="sm" onClick={() => removeEdu(i)}>Remove</Btn></div>
                </div>
              ))}
            </Card>
          )}

          {/* Skills */}
          {tab === 'skills' && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-4">Skills</h3>
              <div className="flex flex-col gap-5">
                <div>
                  <Input label="Technical Skills (comma-separated)" textarea value={(r.technical_skills || []).join(', ')} onChange={(e) => setSkillsText('technical_skills', e.target.value)} rows={3} placeholder="React, Node.js, TypeScript, PostgreSQL, AWS..." />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(r.technical_skills || []).map((s, i) => <Badge key={i} color="blue">{s}</Badge>)}
                  </div>
                </div>
                <div>
                  <Input label="Soft Skills (comma-separated)" textarea value={(r.soft_skills || []).join(', ')} onChange={(e) => setSkillsText('soft_skills', e.target.value)} rows={2} placeholder="Leadership, Communication, Agile..." />
                </div>
                <div>
                  <Input label="Languages (comma-separated)" value={(r.languages || []).join(', ')} onChange={(e) => setSkillsText('languages', e.target.value)} placeholder="English (Native), Spanish (Fluent)..." />
                </div>
              </div>
            </Card>
          )}

          {/* Projects */}
          {tab === 'projects' && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-syne font-semibold text-sm">Projects</h3>
                <Btn variant="ghost" size="sm" onClick={addProj}>+ Add Project</Btn>
              </div>
              {(r.projects || []).map((proj, i) => (
                <div key={i} className="mb-5 pb-5 border-b border-[var(--border)] last:border-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <Input label="Project Name" value={proj.name || ''} onChange={(e) => { const n=[...r.projects]; n[i]={...n[i],name:e.target.value}; set('projects',n); }} placeholder="AI Dashboard" />
                    <Input label="Tech Stack" value={proj.tech || ''} onChange={(e) => { const n=[...r.projects]; n[i]={...n[i],tech:e.target.value}; set('projects',n); }} placeholder="React, Python, PostgreSQL" />
                  </div>
                  <Input label="Description" textarea value={proj.desc || ''} onChange={(e) => { const n=[...r.projects]; n[i]={...n[i],desc:e.target.value}; set('projects',n); }} rows={2} placeholder="What you built, impact, technologies..." />
                  <div className="flex justify-end mt-2"><Btn variant="danger" size="sm" onClick={() => removeProj(i)}>Remove</Btn></div>
                </div>
              ))}
            </Card>
          )}

          {/* Extras */}
          {tab === 'extras' && (
            <Card>
              <h3 className="font-syne font-semibold text-sm mb-4">Certifications & Awards</h3>
              <div className="flex flex-col gap-4">
                <Input label="Certifications (one per line)" textarea value={(r.certifications || []).join('\n')} onChange={(e) => set('certifications', e.target.value.split('\n').filter(Boolean))} rows={4} placeholder="AWS Certified Developer&#10;Google Cloud Professional&#10;PMP" />
                <Input label="Awards & Recognition (one per line)" textarea value={(r.awards || []).join('\n')} onChange={(e) => set('awards', e.target.value.split('\n').filter(Boolean))} rows={3} placeholder="Dean's List 2023&#10;Hackathon Winner" />
              </div>
            </Card>
          )}

          {/* Versions */}
          {tab === 'versions' && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-syne font-semibold text-sm">Saved Versions</h3>
              </div>
              {resumes.length === 0 ? (
                <p className="text-[var(--text3)] text-sm text-center py-6">No saved resumes yet. Fill out the form and click Save.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {resumes.map((rv) => (
                    <div key={rv.id} className="flex items-center justify-between px-4 py-3 bg-[var(--bg2)] rounded-lg border border-[var(--border)]">
                      <div>
                        <div className="text-sm font-medium">{rv.name}</div>
                        <div className="text-xs text-[var(--text3)]">v{rv.version_number} · {new Date(rv.updated_at).toLocaleDateString()}</div>
                      </div>
                      <div className="flex gap-2">
                        <Btn variant="ghost" size="sm" onClick={() => setActiveResume(rv)}>Load</Btn>
                        <Btn variant="danger" size="sm" onClick={() => removeResume(rv.id)}>✕</Btn>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="hidden xl:block">
            <div className="sticky top-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[var(--text2)]">Live Preview</span>
                <Btn variant="ghost" size="sm" onClick={handleDownloadPDF}>⬇ PDF</Btn>
              </div>
              <div className="overflow-auto max-h-[85vh]">
                <ResumePreview data={activeResume} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
