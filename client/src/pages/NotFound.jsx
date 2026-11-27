import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const NotFound = () => {
  const navigate  = useNavigate();
  const { user }  = useSelector((s) => s.auth);
  const homeLink  = { admin: '/admin/dashboard', doctor: '/doctor/dashboard', patient: '/patient/dashboard' }[user?.role] || '/login';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-8 relative overflow-hidden">
      {/* bg blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-600/20 blur-[100px] animate-pulse-soft pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-violet-600/15 blur-[80px] animate-pulse-soft pointer-events-none" style={{ animationDelay:'1.5s' }} />

      <div className="text-center relative z-10 animate-fade-up">
        <div className="w-28 h-28 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-glow animate-float">
          <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <p className="text-indigo-400 font-bold text-sm uppercase tracking-widest mb-2">Error 404</p>
        <h1 className="text-8xl font-black text-white mb-3 tracking-tight">404</h1>
        <h2 className="text-2xl font-bold text-slate-300 mb-3">Page Not Found</h2>
        <p className="text-slate-500 mb-10 max-w-sm mx-auto">The page you're looking for doesn't exist or has been moved.</p>

        <div className="flex gap-3 justify-center">
          <button onClick={() => navigate(-1)} className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-150 backdrop-blur">
            ← Go Back
          </button>
          <Link to={homeLink} className="btn-primary px-6">
            {user ? 'Dashboard →' : 'Sign In →'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
