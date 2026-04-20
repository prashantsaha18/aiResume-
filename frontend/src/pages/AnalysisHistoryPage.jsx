import React, { useEffect, useState } from 'react';
import { getAnalysisHistory } from '../api';
import { Card, ScoreRing, Badge, Spinner, EmptyState } from '../components/UI';

function AnalysisCard({ analysis }) {
  const [expanded, setExpanded] = useState(false);
  const score = Math.round(analysis.ats_score || 0);
  const date = new Date(analysis.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <Card className="mb-3 cursor-pointer" onClick={() => setExpanded((p) => !p)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ScoreRing score={score} size={56} />
          <div>
            <div className="font-syne font-semibold text-sm">
              ATS Score: <span style={{ color: score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)' }}>{score}/100</span>
            </div>
            <div className="text-xs text-[var(--text3)] mt-0.5">{date}</div>
            <div className="flex gap-1.5 mt-1.5">
              {analysis.found_keywords?.slice(0, 3).map((k, i) => (
                <span key={i} className="text-[10px] px-1.5 py-0.5 bg-emerald-500/12 text-emerald-400 rounded-full">{k}</span>
              ))}
              {(analysis.found_keywords?.length || 0) > 3 && (
                <span className="text-[10px] text-[var(--text3)]">+{analysis.found_keywords.length - 3} more</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Formatting', v: Math.round(analysis.formatting_score || 0) },
              { label: 'Content', v: Math.round(analysis.content_score || 0) },
              { label: 'Keywords', v: Math.round(analysis.keywords_score || 0) },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-sm font-bold text-[var(--text)]">{s.v}%</div>
                <div className="text-[10px] text-[var(--text3)]">{s.label}</div>
              </div>
            ))}
          </div>
          <span className="text-[var(--text3)] text-sm">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-[var(--border)] animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs font-medium text-emerald-400 mb-2">Strengths</p>
              {analysis.strengths?.map((s, i) => (
                <div key={i} className="flex gap-2 text-xs text-[var(--text)] mb-1.5">
                  <span className="text-emerald-400">✓</span><span>{s}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--red)] mb-2">Weaknesses</p>
              {analysis.weaknesses?.map((w, i) => (
                <div key={i} className="flex gap-2 text-xs text-[var(--text)] mb-1.5">
                  <span className="text-[var(--red)]">!</span><span>{w}</span>
                </div>
              ))}
            </div>
          </div>
          {analysis.overall_feedback && (
            <p className="text-xs text-[var(--text2)] bg-[var(--bg2)] rounded-lg p-3 leading-relaxed">
              {analysis.overall_feedback}
            </p>
          )}
          {analysis.missing_keywords?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-[var(--text2)] mb-2">Missing Keywords</p>
              <div className="flex flex-wrap gap-1">
                {analysis.missing_keywords.map((k, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 bg-red-500/10 text-red-400 rounded-full">{k}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default function AnalysisHistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalysisHistory()
      .then((r) => setAnalyses(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-7 max-w-4xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold">Analysis History</h1>
        <p className="text-[var(--text2)] text-sm mt-1">
          {analyses.length} past {analyses.length === 1 ? 'analysis' : 'analyses'} — click to expand details
        </p>
      </div>

      {loading && (
        <div className="flex justify-center py-16"><Spinner size={36} /></div>
      )}

      {!loading && analyses.length === 0 && (
        <EmptyState
          icon="🔍"
          title="No analyses yet"
          desc="Run your first resume analysis from the Analyzer page to see results here."
        />
      )}

      {!loading && analyses.map((a) => (
        <AnalysisCard key={a.id} analysis={a} />
      ))}
    </div>
  );
}
