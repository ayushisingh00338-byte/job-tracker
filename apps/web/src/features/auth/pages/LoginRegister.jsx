import React, { useState } from 'react';
import { BriefcaseBusiness, KeyRound, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { DEVELOPER_INFO } from '../../../shared/constants/developerInfo.js';
import AboutModal from '../../../shared/components/AboutModal.jsx';
import Footer from '../../../shared/components/Footer.jsx';

export default function LoginRegister() {
  const { login, register } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
        showToast('Welcome back!', 'success');
      } else {
        await register(name.trim(), email.trim(), password);
        showToast('Account created! Welcome to TrackOps.', 'success');
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Authentication failed. Please check your credentials.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount() {
    setMode('login');
    setEmail('abhay@abhay-sharma.com.np');
    setPassword('DemoPassword123!');
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19] text-slate-100 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[640px] h-[400px] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none" />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-6">
          {/* Header Branding */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/35 text-indigo-400 mx-auto">
              <BriefcaseBusiness className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">TrackOps</h1>
            <p className="text-sm text-slate-400">
              Job Application &amp; Interview Tracker for SWE &amp; Cybersecurity Roles
            </p>
          </div>

          {/* Auth Card */}
          <div className="glass-panel rounded-2xl p-6 sm:p-7 shadow-glass border border-white/[0.08] space-y-5">
            {/* Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0B0F19]/80 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 rounded-lg text-sm font-medium transition ${
                  mode === 'login'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`py-2 rounded-lg text-sm font-medium transition ${
                  mode === 'register'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Abhay Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-lg shadow-indigo-950/50 transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Free Account'}</span>
              </button>
            </form>

            {/* Demo Account Helper */}
            <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
              <button
                type="button"
                onClick={fillDemoAccount}
                className="w-full py-2 px-3 rounded-xl glass-card hover:bg-white/[0.06] text-xs font-medium text-indigo-300 flex items-center justify-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Fill Seeded Demo Credentials ({DEVELOPER_INFO.name})</span>
              </button>
              <p className="text-[11px] font-mono text-slate-500 text-center flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80" />
                JWT Auth • Bcrypt • Rate-Limited • Strict User Isolation
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer onOpenAbout={() => setAboutOpen(true)} />
      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
