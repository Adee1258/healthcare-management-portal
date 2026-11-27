import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../../store/slices/authSlice';

const features = [
  { icon: '🩺', title: '50+ Specialists',  desc: 'Board-certified doctors',  delay: '0s'    },
  { icon: '⚡', title: 'Instant Booking',  desc: 'Real-time availability',   delay: '0.1s'  },
  { icon: '🔒', title: 'Secure Records',   desc: 'HIPAA-level encryption',   delay: '0.2s'  },
  { icon: '⭐', title: '4.9 / 5 Rating',   desc: 'Patient satisfaction',     delay: '0.3s'  },
];

const quickLogins = [
  { role: 'Admin',   email: 'admin@healthcare.com',         password: 'password123', color: 'from-violet-500 to-purple-600',  icon: '🛡️' },
  { role: 'Doctor',  email: 'sarah.johnson@healthcare.com', password: 'password123', color: 'from-cyan-500 to-blue-600',      icon: '🩺' },
  { role: 'Patient', email: 'john.smith@email.com',         password: 'password123', color: 'from-emerald-500 to-teal-600',   icon: '👤' },
];

const Login = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm]         = useState({ email: '', password: '' });
  const [showPw, setShowPw]     = useState(false);
  const [focused, setFocused]   = useState('');
  const [quickLoading, setQuickLoading] = useState('');

  const handleQuickLogin = async (ql) => {
    setQuickLoading(ql.role);
    const res = await dispatch(login({ email: ql.email, password: ql.password }));
    setQuickLoading('');
    if (res.meta.requestStatus === 'fulfilled') {
      const role = res.payload.user.role;
      navigate({ admin: '/admin/dashboard', doctor: '/doctor/dashboard', patient: '/patient/dashboard' }[role] || '/');
    }
  };

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(login(form));
    if (res.meta.requestStatus === 'fulfilled') {
      const role = res.payload.user.role;
      navigate({ admin: '/admin/dashboard', doctor: '/doctor/dashboard', patient: '/patient/dashboard' }[role] || '/');
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden bg-slate-50">

      {/* ════════ LEFT HERO PANEL ════════ */}
      <div className="hidden lg:flex lg:w-[52%] relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 45%, #0c1a35 100%)' }}>

        {/* Animated orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-15%] left-[-8%] w-[480px] h-[480px] rounded-full animate-pulse-soft"
            style={{ background: 'rgba(99,102,241,0.18)', filter: 'blur(70px)' }} />
          <div className="absolute bottom-[-10%] right-[-8%] w-[400px] h-[400px] rounded-full animate-pulse-soft"
            style={{ background: 'rgba(124,58,237,0.15)', filter: 'blur(70px)', animationDelay: '1.2s' }} />
          <div className="absolute top-[38%] left-[28%] w-[280px] h-[280px] rounded-full animate-pulse-soft"
            style={{ background: 'rgba(6,182,212,0.12)', filter: 'blur(55px)', animationDelay: '2.5s' }} />
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)', backgroundSize: '44px 44px' }} />
        </div>

        {/* Top: Brand */}
        <div className="relative z-10 animate-fade-up">
          <div className="flex items-center gap-3 mb-16">
            <div className="relative w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #7c3aed)', boxShadow: '0 0 28px rgba(99,102,241,0.55)' }}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {/* rotating ring */}
              <div className="absolute inset-[-5px] rounded-2xl border border-indigo-400/30 animate-spin-slow" />
            </div>
            <div>
              <p className="text-white font-black text-lg tracking-tight leading-none">Healthcare</p>
              <p className="text-indigo-300 text-[10px] font-bold tracking-[0.18em] uppercase mt-0.5">Portal</p>
            </div>
          </div>

          {/* Headline */}
          <div className="mb-12">
            <div className="glass-pill mb-5 w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              Trusted by 50,000+ patients worldwide
            </div>

            <h1 className="text-5xl xl:text-6xl font-black leading-[1.08] tracking-tight mb-5">
              <span className="text-white">Your Health,</span>
              <br />
              <span style={{
                background: 'linear-gradient(135deg, #a5b4fc 0%, #c084fc 40%, #67e8f9 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                Our Priority
              </span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
              Connect with verified specialists, book appointments instantly, and manage your entire health journey — all in one place.
            </p>
          </div>
        </div>

        {/* Bottom: Feature cards */}
        <div className="relative z-10 grid grid-cols-2 gap-3">
          {features.map((f, i) => (
            <div key={f.title}
              className="group p-4 rounded-2xl cursor-default transition-all duration-300 hover:scale-[1.03]"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(12px)',
                animationDelay: f.delay,
              }}>
              <span className="text-2xl mb-2.5 block animate-float"
                style={{ animationDelay: `${i * 0.6}s` }}>{f.icon}</span>
              <p className="text-white font-bold text-sm">{f.title}</p>
              <p className="text-slate-500 text-xs mt-0.5">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Floating decorative circles */}
        <div className="absolute bottom-32 right-10 w-20 h-20 rounded-full border border-indigo-500/20 animate-float-slow pointer-events-none" />
        <div className="absolute top-28 right-6 w-10 h-10 rounded-full border border-violet-400/20 animate-float pointer-events-none" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-16 w-2.5 h-2.5 rounded-full bg-indigo-400/40 animate-pulse-soft pointer-events-none" />
        <div className="absolute bottom-52 left-10 w-2 h-2 rounded-full bg-cyan-400/50 animate-pulse-soft pointer-events-none" style={{ animationDelay: '2s' }} />
      </div>

      {/* ════════ RIGHT FORM PANEL ════════ */}
      <div className="flex-1 flex items-center justify-center p-8 relative bg-white overflow-hidden">

        {/* Subtle background accent */}
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)', transform: 'translate(30%,-30%)' }} />
        <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 70%)', transform: 'translate(-30%,30%)' }} />

        <div className="w-full max-w-[420px] relative z-10 animate-fade-up">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-black text-slate-900 text-lg">Healthcare Portal</span>
          </div>

          {/* Header */}
          <div className="mb-7">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 mt-1.5 text-sm">Sign in to continue your health journey</p>
          </div>

          {/* Quick Login */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Quick Login (Demo)</p>
            <div className="grid grid-cols-3 gap-2">
              {quickLogins.map((ql) => (
                <button key={ql.role} type="button"
                  onClick={() => handleQuickLogin(ql)}
                  disabled={!!quickLoading || loading}
                  className={`relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl bg-gradient-to-br ${ql.color} text-white text-xs font-bold shadow-md hover:scale-[1.04] hover:shadow-lg active:scale-[0.97] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden`}>
                  <div className="absolute inset-0 opacity-0 hover:opacity-20 bg-white transition-opacity duration-200 rounded-2xl" />
                  {quickLoading === ql.role
                    ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <span className="text-lg leading-none">{ql.icon}</span>
                  }
                  <span>{ql.role}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-5 mb-1">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium">or sign in manually</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="label">Email Address</label>
              <div className={`relative transition-transform duration-200 ${focused === 'email' ? 'scale-[1.01]' : ''}`}>
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className={`w-4 h-4 transition-colors ${focused === 'email' ? 'text-indigo-500' : 'text-slate-400'}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input type="email" name="email" value={form.email} onChange={handleChange}
                  onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
                  placeholder="you@example.com" required className="input-field pl-10" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className={`relative transition-transform duration-200 ${focused === 'password' ? 'scale-[1.01]' : ''}`}>
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className={`w-4 h-4 transition-colors ${focused === 'password' ? 'text-indigo-500' : 'text-slate-400'}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input type={showPw ? 'text' : 'password'} name="password" value={form.password}
                  onChange={handleChange} onFocus={() => setFocused('password')} onBlur={() => setFocused('')}
                  placeholder="••••••••" required className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors">
                  {showPw
                    ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  }
                </button>
              </div>
            </div>

            {/* Inline error */}
            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200">
                <svg className="w-4 h-4 text-rose-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-rose-600 font-medium">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full btn-primary py-3.5 text-base mt-2 group relative overflow-hidden">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.12),transparent)' }} />
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
              ) : (
                <>
                  Sign In
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200"
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 font-semibold hover:text-violet-600 transition-colors">
              Create account →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
