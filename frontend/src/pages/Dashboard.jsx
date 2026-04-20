import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Chart, RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, DoughnutController, ArcElement } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { useResume } from '../context/ResumeContext';
import { getDashboardStats } from '../api';
import { Card, StatCard, ProgressBar, Badge, Btn } from '../components/UI';

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, DoughnutController, ArcElement);

const QUICK_LINKS = [
  { to: '/builder', icon: '✏️', label: 'Build Resume', desc: 'Create or edit your resume', color: 'var(--blue)' },
  { to: '/analyzer', icon: '🔍', label: 'Analyze Resume', desc: 'Get ATS score and feedback', color: 'var(--purple)' },
  { to: '/ai-tools', icon: '✨', label: 'AI Toolkit', desc: '9 powerful AI tools', color: 'var(--cyan)' },
  { to: '/chat', icon: '💬', label: 'Career Chat', desc: 'Ask your AI career coach', color: 'var(--green)' },
];

const TIPS = [
  { icon: '📊', text: 'Add measurable achievements — numbers boost ATS scores by 35%' },
  { icon: '🔑', text: 'Include keywords from job descriptions in your skills section' },
  { icon: '⚡', text: 'Use strong action verbs: Led, Built, Scaled, Architected, Optimized' },
  { icon: '📏', text: 'Keep your resume to 1-2 pages; recruiters spend 7 seconds on first scan' },
];

export default function Dashboard() {
  const { user, dbUser } = useAuth();
  const { resumes, fetchResumes } = useResume();
  const [stats, setStats] = useState(null);
  const radarRef = useRef(null);
  const radarChart = useRef(null);

  const name = dbUser?.display_name || user?.displayName || 'there';

  useEffect(() => {
    fetchResumes();
    getDashboardStats().then((r) => setStats(r.data)).catch(() => {});
  }, [fetchResumes]);

  useEffect(() => {
    if (!radarRef.current) return;
    if (radarChart.current) radarChart.current.destroy();
    radarChart.current = new Chart(radarRef.current, {
      type: 'radar',
      data: {
        labels: ['Formatting', 'Content', 'Skills', 'Keywords', 'ATS Score', 'Readability'],
        datasets: [{
          label: 'Your Resume',
          data: [78, 82, 70, 65, stats?.latest_ats_score || 74, 85],
          backgroundColor: 'rgba(79,142,247,0.08)',
          borderColor: 'rgba(79,142,247,0.7)',
          borderWidth: 2,
          pointBackgroundColor: 'var(--blue)',
          pointRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: {
          r: {
            beginAtZero: true,
            max: 100,
            grid: { color: 'rgba(42,53,86,0.6)' },
            ticks: { color: 'rgba(138,155,196,0.5)', font: { size: 10 }, stepSize: 25 },
            pointLabels: { color: 'var(--text2)', font: { size: 10 } },
          },
        },
        plugins: { legend: { display: false } },
      },
    });
    return () => radarChart.current?.destroy();
  }, [stats]);

  const skillBars = [
    { label: 'React', pct: 90, color: 'var(--blue)' },
    { label: 'Node.js', pct: 78, color: 'var(--blue)' },
    { label: 'TypeScript', pct: 72, color: 'var(--purple)' },
    { label: 'AWS', pct: 55, color: 'var(--amber)' },
    { label: 'Docker', pct: 60, color: 'var(--cyan)' },
    { label: 'GraphQL', pct: 48, color: 'var(--green)' },
  ];

  return (
    <div className="p-7 max-w-6xl animate-fade-in">
      {/* Header */}
      <div className="mb-7">
        <h1 className="font-syne text-2xl font-bold">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {name.split(' ')[0]} 👋</h1>
        <p className="text-[var(--text2)] text-sm mt-1">Here's your career dashboard at a glance</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Resume Score" value={stats?.latest_ats_score || 74} unit="%" color="var(--blue)" icon="📊" />
        <StatCard label="ATS Compatible" value={82} unit="%" color="var(--green)" icon="✅" />
        <StatCard label="Saved Versions" value={stats?.version_count || resumes.length || 0} color="var(--purple)" icon="💾" />
        <StatCard label="Analyses Run" value={stats?.analysis_count || 0} color="var(--amber)" icon="🔍" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Radar */}
        <Card>
          <h3 className="font-syne font-semibold text-sm mb-4">Resume Strength Radar</h3>
          <canvas ref={radarRef} style={{ maxHeight: 240 }} />
        </Card>

        {/* AI Tips */}
        <Card>
          <h3 className="font-syne font-semibold text-sm mb-4">💡 AI Recommendations</h3>
          <div className="flex flex-col gap-2.5">
            {TIPS.map((tip, i) => (
              <div key={i} className="flex gap-3 items-start bg-[var(--bg2)] rounded-lg p-3">
                <span className="text-base mt-0.5">{tip.icon}</span>
                <p className="text-xs text-[var(--text)] leading-relaxed">{tip.text}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Skill coverage + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Card>
          <h3 className="font-syne font-semibold text-sm mb-4">Skill Coverage</h3>
          <div className="flex flex-col gap-3">
            {skillBars.map((s) => (
              <ProgressBar key={s.label} label={s.label} value={s.pct} color={s.color} />
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-syne font-semibold text-sm mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {QUICK_LINKS.map((link) => (
              <Link key={link.to} to={link.to}>
                <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-xl p-4 hover:border-[var(--border2)] transition-all hover:-translate-y-0.5 cursor-pointer group h-full">
                  <div className="text-2xl mb-2">{link.icon}</div>
                  <div className="font-syne font-semibold text-sm group-hover:text-[var(--blue)] transition-colors">{link.label}</div>
                  <div className="text-xs text-[var(--text2)] mt-1">{link.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent resumes */}
      {resumes.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-syne font-semibold text-sm">Your Resumes</h3>
            <Link to="/builder"><Btn variant="ghost" size="sm">+ New Resume</Btn></Link>
          </div>
          <div className="grid gap-2">
            {resumes.slice(0, 4).map((r) => (
              <Link key={r.id} to="/builder">
                <div className="flex items-center justify-between px-4 py-3 bg-[var(--bg2)] rounded-lg border border-[var(--border)] hover:border-[var(--border2)] transition-all">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">📄</div>
                    <div>
                      <div className="text-sm font-medium">{r.name}</div>
                      <div className="text-xs text-[var(--text3)]">v{r.version_number} · Updated {new Date(r.updated_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.is_primary && <Badge color="blue">Primary</Badge>}
                    {r.last_score && <Badge color={r.last_score >= 75 ? 'green' : r.last_score >= 50 ? 'amber' : 'red'}>{Math.round(r.last_score)}%</Badge>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
