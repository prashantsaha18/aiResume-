import React from 'react';
import clsx from 'clsx';

// ── Button ────────────────────────────────────────────────────────────────────
export function Btn({ children, variant = 'primary', size = 'md', className = '', loading = false, ...props }) {
  const base = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all duration-150 cursor-pointer border disabled:opacity-50 disabled:cursor-not-allowed';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
  const variants = {
    primary: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white border-transparent hover:opacity-90 active:scale-95',
    ghost: 'bg-transparent text-[var(--text2)] border-[var(--border)] hover:bg-[var(--bg3)] hover:text-[var(--text)]',
    danger: 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20',
    outline: 'bg-transparent text-[var(--blue)] border-[var(--blue)]/40 hover:bg-[var(--blue)]/10',
  };
  return (
    <button className={clsx(base, sizes[size], variants[variant], className)} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner size={14} />}
      {children}
    </button>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <div
      style={{ width: size, height: size, border: '2px solid var(--border)', borderTopColor: 'var(--blue)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0 }}
    />
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={clsx('bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-5 transition-all duration-200', hover && 'hover:border-[var(--border2)] hover:bg-[var(--bg4)] hover:-translate-y-0.5', className)}
      {...props}
    >
      {children}
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, className = '', textarea = false, ...props }) {
  const base = 'w-full px-3.5 py-2.5 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-[var(--text)] text-sm outline-none transition-all focus:border-[var(--blue)] focus:ring-2 focus:ring-blue-500/10 placeholder:text-[var(--text3)]';
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-[var(--text2)] tracking-wide">{label}</label>}
      {textarea
        ? <textarea className={clsx(base, 'resize-y min-h-[80px] leading-relaxed', className)} {...props} />
        : <input className={clsx(base, className)} {...props} />}
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ label, children, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-[var(--text2)] tracking-wide">{label}</label>}
      <select className={clsx('px-3.5 py-2.5 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-[var(--text)] text-sm outline-none focus:border-[var(--blue)]', className)} {...props}>
        {children}
      </select>
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'blue' }) {
  const colors = {
    blue: 'bg-blue-500/15 text-blue-400',
    purple: 'bg-purple-500/15 text-purple-400',
    green: 'bg-emerald-500/15 text-emerald-400',
    red: 'bg-red-500/15 text-red-400',
    amber: 'bg-amber-500/15 text-amber-400',
    gray: 'bg-white/10 text-[var(--text2)]',
    cyan: 'bg-cyan-500/15 text-cyan-400',
  };
  return <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide', colors[color])}>{children}</span>;
}

// ── Score Ring ─────────────────────────────────────────────────────────────────
export function ScoreRing({ score = 0, size = 80, label }) {
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)';
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg2)" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
        <text x={size / 2} y={size / 2 + 5} textAnchor="middle" fill={color}
          fontSize={size * 0.22} fontWeight="700" fontFamily="Syne, sans-serif">{score}</text>
      </svg>
      {label && <span className="text-xs text-[var(--text2)] font-medium text-center">{label}</span>}
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
export function ProgressBar({ value, color = 'var(--blue)', label, showValue = true }) {
  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between mb-1.5 text-xs">
          {label && <span className="text-[var(--text2)]">{label}</span>}
          {showValue && <span className="font-semibold" style={{ color }}>{value}%</span>}
        </div>
      )}
      <div className="h-1.5 bg-[var(--bg2)] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

// ── Section Header ────────────────────────────────────────────────────────────
export function SectionLabel({ children }) {
  return <p className="text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--text3)] px-4 py-2">{children}</p>;
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📄', title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="text-4xl">{icon}</div>
      <h3 className="font-syne font-semibold text-[var(--text)]">{title}</h3>
      {desc && <p className="text-sm text-[var(--text2)] max-w-xs leading-relaxed">{desc}</p>}
      {action}
    </div>
  );
}

// ── AI Result Box ─────────────────────────────────────────────────────────────
export function AIResult({ text, title = 'AI Analysis', onCopy }) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-syne font-semibold text-sm">{title}</h3>
        {onCopy && (
          <Btn variant="ghost" size="sm" onClick={() => { navigator.clipboard?.writeText(text); onCopy?.(); }}>
            Copy
          </Btn>
        )}
      </div>
      <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text)] bg-[var(--bg2)] border border-[var(--border)] rounded-lg p-4 overflow-auto max-h-96 font-dm">
        {text}
      </pre>
    </Card>
  );
}

// ── Tab Bar ───────────────────────────────────────────────────────────────────
export function TabBar({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={clsx(
            'px-4 py-1.5 rounded-lg text-xs font-medium transition-all border',
            active === t.id
              ? 'bg-blue-500/12 text-[var(--blue)] border-blue-500/25'
              : 'text-[var(--text2)] border-transparent hover:bg-[var(--bg3)] hover:text-[var(--text)]'
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, unit = '', color = 'var(--blue)', icon }) {
  return (
    <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-4 flex flex-col items-center text-center gap-1">
      {icon && <span className="text-2xl mb-1">{icon}</span>}
      <div className="font-syne font-bold text-3xl" style={{ color }}>
        {value}<span className="text-lg">{unit}</span>
      </div>
      <div className="text-xs text-[var(--text2)] font-medium">{label}</div>
    </div>
  );
}
