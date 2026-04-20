import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithEmail, registerWithEmail, loginWithGoogle, resetPassword } from '../firebase';
import { Btn, Input, Spinner } from '../components/UI';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register | forgot
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email) return toast.error('Email is required');

    setLoading(true);
    try {
      if (mode === 'forgot') {
        await resetPassword(form.email);
        toast.success('Password reset email sent!');
        setMode('login');
      } else if (mode === 'register') {
        if (!form.password || form.password.length < 6)
          return toast.error('Password must be at least 6 characters');
        if (form.password !== form.confirm) return toast.error('Passwords do not match');
        await registerWithEmail(form.email, form.password, form.name);
        toast.success('Account created! Welcome 🎉');
        navigate('/dashboard');
      } else {
        if (!form.password) return toast.error('Password is required');
        await loginWithEmail(form.email, form.password);
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err.code === 'auth/invalid-credential' ? 'Invalid email or password'
        : err.code === 'auth/email-already-in-use' ? 'Email already registered'
        : err.code === 'auth/user-not-found' ? 'No account found with this email'
        : err.message;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md animate-fade-in relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="gradient-text font-syne text-3xl font-bold tracking-tight mb-1">ResumeAI Pro</div>
          <p className="text-sm text-[var(--text2)]">Your intelligent career co-pilot</p>
        </div>

        <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-2xl p-8 glow">
          {/* Mode tabs */}
          {mode !== 'forgot' && (
            <div className="flex gap-2 mb-7 bg-[var(--bg2)] rounded-xl p-1">
              {['login', 'register'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    mode === m
                      ? 'bg-[var(--bg3)] text-[var(--text)] shadow-sm'
                      : 'text-[var(--text2)] hover:text-[var(--text)]'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>
          )}

          {mode === 'forgot' && (
            <div className="mb-6">
              <button onClick={() => setMode('login')} className="text-sm text-[var(--text2)] hover:text-[var(--text)] flex items-center gap-1 mb-4">
                ← Back to sign in
              </button>
              <h2 className="font-syne font-bold text-lg mb-1">Reset Password</h2>
              <p className="text-sm text-[var(--text2)]">We'll send a reset link to your email</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <Input label="Full Name" placeholder="Alex Johnson" value={form.name} onChange={set('name')} />
            )}
            <Input label="Email Address" type="email" placeholder="you@email.com" value={form.email} onChange={set('email')} required />
            {mode !== 'forgot' && (
              <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required />
            )}
            {mode === 'register' && (
              <Input label="Confirm Password" type="password" placeholder="••••••••" value={form.confirm} onChange={set('confirm')} required />
            )}

            {mode === 'login' && (
              <div className="text-right -mt-1">
                <button type="button" onClick={() => setMode('forgot')} className="text-xs text-[var(--blue)] hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <Btn type="submit" loading={loading} className="w-full justify-center mt-1 py-3">
              {mode === 'login' ? 'Sign In →' : mode === 'register' ? 'Create Account →' : 'Send Reset Email →'}
            </Btn>
          </form>

          {mode !== 'forgot' && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[var(--border)]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[var(--bg3)] px-3 text-xs text-[var(--text3)]">or</span>
                </div>
              </div>

              <Btn
                variant="ghost"
                className="w-full justify-center"
                onClick={handleGoogle}
                loading={loading}
                type="button"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </Btn>
            </>
          )}
        </div>

        <p className="text-center text-xs text-[var(--text3)] mt-5">
          By continuing you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
