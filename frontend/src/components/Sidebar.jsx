import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SectionLabel } from './UI';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', icon: '⬛', label: 'Dashboard' },
      { to: '/builder', icon: '✏️', label: 'Resume Builder' },
      { to: '/analyzer', icon: '🔍', label: 'Analyzer' },
      { to: '/history', icon: '📊', label: 'Analysis History' },
    ],
  },
  {
    label: 'AI Tools',
    items: [
      { to: '/ai-tools', icon: '✨', label: 'AI Toolkit' },
      { to: '/cover-letter', icon: '📝', label: 'Cover Letter' },
      { to: '/job-match', icon: '🎯', label: 'Job Match' },
      { to: '/portfolio', icon: '🌐', label: 'Portfolio Gen' },
    ],
  },
  {
    label: 'Assistant',
    items: [
      { to: '/chat', icon: '💬', label: 'Chat Assistant' },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', icon: '👤', label: 'Profile & Settings' },
    ],
  },
];

export default function Sidebar() {
  const { user, dbUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
      toast.success('Signed out');
    } catch {
      toast.error('Logout failed');
    }
  };

  const displayName = dbUser?.display_name || user?.displayName || user?.email || 'User';
  const initials = displayName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <aside className="w-[220px] min-w-[220px] bg-[var(--bg2)] border-r border-[var(--border)] h-screen flex flex-col fixed left-0 top-0 overflow-y-auto z-40">
      <NavLink to="/dashboard" className="block px-5 pt-6 pb-4 hover:opacity-80 transition-opacity">
        <div className="gradient-text font-syne text-xl font-bold tracking-tight">ResumeAI</div>
        <div className="text-[10px] text-[var(--text3)] mt-0.5 font-medium tracking-wide uppercase">Pro Career Platform</div>
      </NavLink>

      <nav className="flex-1 py-1 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-1">
            <SectionLabel>{group.label}</SectionLabel>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-2.5 mx-2 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 mb-0.5',
                    isActive
                      ? 'bg-blue-500/12 text-[var(--blue)] border border-blue-500/20'
                      : 'text-[var(--text2)] hover:bg-[var(--bg3)] hover:text-[var(--text)] border border-transparent'
                  )
                }
              >
                <span className="text-[15px] w-5 text-center leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-[var(--border)] flex-shrink-0">
        <div className="flex items-center gap-2.5 px-2 py-2.5 rounded-xl hover:bg-[var(--bg3)] transition-colors cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 overflow-hidden">
            {user?.photoURL ? <img src={user.photoURL} alt="avatar" className="w-full h-full object-cover" /> : initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-semibold text-[var(--text)] truncate">{displayName.split(' ')[0]}</div>
            <div className="text-[10px] text-[var(--text3)]">{dbUser?.plan === 'pro' ? '⭐ Pro' : 'Free Plan'}</div>
          </div>
          <button onClick={handleLogout} title="Sign out" className="opacity-0 group-hover:opacity-100 p-1 rounded text-[var(--text3)] hover:text-[var(--red)] transition-all text-sm">↩</button>
        </div>
      </div>
    </aside>
  );
}
