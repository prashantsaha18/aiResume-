import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api';
import { Btn, Card, Input, Badge } from '../components/UI';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, dbUser, setDbUser } = useAuth();
  const [form, setForm] = useState({
    display_name: dbUser?.display_name || user?.displayName || '',
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const res = await updateProfile(form);
      setDbUser(res.data);
      toast.success('Profile updated!');
    } catch (e) {
      toast.error(e.message);
    }
    setSaving(false);
  };

  const planColor = dbUser?.plan === 'pro' ? 'purple' : dbUser?.plan === 'enterprise' ? 'amber' : 'gray';

  return (
    <div className="p-7 max-w-2xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold">Account Settings</h1>
        <p className="text-[var(--text2)] text-sm mt-1">Manage your profile and subscription</p>
      </div>

      {/* Avatar */}
      <Card className="mb-4 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white flex-shrink-0">
          {user?.photoURL
            ? <img src={user.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" />
            : (dbUser?.display_name || user?.email || 'U')[0].toUpperCase()}
        </div>
        <div>
          <div className="font-syne font-semibold text-lg">{dbUser?.display_name || user?.displayName || 'User'}</div>
          <div className="text-sm text-[var(--text2)]">{user?.email}</div>
          <div className="mt-1.5"><Badge color={planColor}>{(dbUser?.plan || 'free').toUpperCase()} PLAN</Badge></div>
        </div>
      </Card>

      {/* Profile form */}
      <Card className="mb-4">
        <h3 className="font-syne font-semibold text-sm mb-4">Profile Information</h3>
        <div className="flex flex-col gap-4">
          <Input
            label="Display Name"
            value={form.display_name}
            onChange={(e) => setForm((p) => ({ ...p, display_name: e.target.value }))}
            placeholder="Your full name"
          />
          <div>
            <label className="text-xs font-medium text-[var(--text2)] block mb-1.5">Email Address</label>
            <div className="px-3.5 py-2.5 bg-[var(--bg2)] border border-[var(--border)] rounded-lg text-sm text-[var(--text3)]">
              {user?.email} <span className="text-xs">(managed by Firebase)</span>
            </div>
          </div>
          <Btn onClick={save} loading={saving} className="self-start">Save Changes</Btn>
        </div>
      </Card>

      {/* Plan info */}
      <Card className="mb-4">
        <h3 className="font-syne font-semibold text-sm mb-4">Subscription</h3>
        <div className="flex items-center justify-between p-4 bg-[var(--bg2)] rounded-xl border border-[var(--border)]">
          <div>
            <div className="font-medium capitalize">{dbUser?.plan || 'Free'} Plan</div>
            <div className="text-xs text-[var(--text2)] mt-1">
              {dbUser?.plan === 'free' ? 'Limited AI features · 5 analyses/month' : 'Unlimited AI features · Priority support'}
            </div>
          </div>
          {dbUser?.plan === 'free' && (
            <Btn size="sm">Upgrade to Pro ⭐</Btn>
          )}
        </div>
      </Card>

      {/* Account info */}
      <Card>
        <h3 className="font-syne font-semibold text-sm mb-4">Account Details</h3>
        <div className="space-y-3 text-sm">
          {[
            { label: 'Firebase UID', value: user?.uid?.slice(0, 20) + '...' },
            { label: 'Member Since', value: dbUser?.date_joined ? new Date(dbUser.date_joined).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
            { label: 'Auth Provider', value: user?.providerData?.[0]?.providerId === 'google.com' ? 'Google OAuth' : 'Email / Password' },
          ].map((row) => (
            <div key={row.label} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
              <span className="text-[var(--text2)]">{row.label}</span>
              <span className="text-[var(--text)] font-mono text-xs">{row.value}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
