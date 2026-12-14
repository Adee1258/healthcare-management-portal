import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const routeLabels = {
  '/patient/dashboard':      { title: 'Dashboard',        sub: 'Welcome back' },
  '/patient/doctors':        { title: 'Find Doctors',      sub: 'Search specialists' },
  '/patient/appointments':   { title: 'Appointments',      sub: 'Manage your schedule' },
  '/patient/medical-records':{ title: 'Medical Records',   sub: 'Your health history' },
  '/patient/reviews':        { title: 'My Reviews',        sub: 'Rate your doctors' },
  '/patient/profile':        { title: 'My Profile',        sub: 'Account settings' },
  '/doctor/dashboard':       { title: 'Dashboard',         sub: 'Welcome back' },
  '/doctor/appointments':    { title: 'Appointments',      sub: 'Manage bookings' },
  '/doctor/medical-records': { title: 'Medical Records',   sub: 'Patient records' },
  '/doctor/schedule':        { title: 'My Schedule',       sub: 'Availability settings' },
  '/doctor/profile':         { title: 'My Profile',        sub: 'Account settings' },
  '/admin/dashboard':        { title: 'Dashboard',         sub: 'System overview' },
  '/admin/users':            { title: 'Users',             sub: 'Manage users' },
  '/admin/doctors':          { title: 'Doctor Approvals',  sub: 'Review applications' },
  '/admin/appointments':     { title: 'Appointments',      sub: 'All bookings' },
  '/admin/analytics':        { title: 'Analytics',         sub: 'Reports & insights' },
  '/admin/notifications':    { title: 'Notifications',     sub: 'System notifications' },
  '/admin/profile':          { title: 'My Profile',        sub: 'Account settings' },
  '/notifications':          { title: 'Notifications',     sub: 'Your alerts' },
};

const roleConfig = {
  admin:   { label:'Admin',   grad:'linear-gradient(135deg,#6d28d9,#7c3aed)', badgeBg:'bg-violet-100', badgeText:'text-violet-700', badgeBorder:'border-violet-200' },
  doctor:  { label:'Doctor',  grad:'linear-gradient(135deg,#047857,#059669)', badgeBg:'bg-emerald-100',badgeText:'text-emerald-700',badgeBorder:'border-emerald-200' },
  patient: { label:'Patient', grad:'linear-gradient(135deg,#0891b2,#0e7490)', badgeBg:'bg-cyan-100',   badgeText:'text-cyan-700',   badgeBorder:'border-cyan-200'    },
};

const Navbar = ({ onMenuClick }) => {
  const dispatch        = useDispatch();
  const navigate        = useNavigate();
  const location        = useLocation();
  const { user }        = useSelector((s) => s.auth);
  const { unreadCount } = useSelector((s) => s.notifications);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen]       = useState(false);
  const dropdownRef = useRef(null);
  const notifRef    = useRef(null);

  useEffect(() => {
    const fn = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
      if (notifRef.current    && !notifRef.current.contains(e.target))    setNotifOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  useEffect(() => { setDropdownOpen(false); setNotifOpen(false); }, [location.pathname]);

  const handleLogout = () => { setDropdownOpen(false); dispatch(logout()); navigate('/login'); };

  const profileLink = { patient:'/patient/profile', doctor:'/doctor/profile', admin:'/admin/profile' }[user?.role] || '/';
  const dashLink    = { admin:'/admin/dashboard', doctor:'/doctor/dashboard', patient:'/patient/dashboard' }[user?.role] || '/';
  const initials    = user ? `${user.firstName?.[0]||''}${user.lastName?.[0]||''}`.toUpperCase() : '??';
  const currentPage = routeLabels[location.pathname] || { title:'Healthcare Portal', sub:'' };
  const rc          = roleConfig[user?.role] || roleConfig.patient;

  return (
    <header className="h-16 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 flex-shrink-0 bg-white"
      style={{
        borderBottom: '1px solid #e2e8f0',
        boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
      }}>

      {/* ── LEFT ── */}
      <div className="flex items-center gap-4 min-w-0">
        <button onClick={onMenuClick} aria-label="Open menu"
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-all duration-150">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Breadcrumb — desktop */}
        <div className="hidden lg:block min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
            <Link to={dashLink} className="hover:text-indigo-600 transition-colors font-medium flex items-center gap-1 group">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Home
            </Link>
            <svg className="w-3 h-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-slate-500 font-medium truncate">{currentPage.title}</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 leading-none tracking-tight truncate">
            {currentPage.title}
          </h1>
        </div>

        {/* Mobile logo */}
        <Link to={dashLink} className="lg:hidden flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background:'linear-gradient(135deg,#6366f1,#7c3aed)', boxShadow:'0 2px 8px rgba(99,102,241,0.35)' }}>
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <span className="font-bold text-slate-900 text-sm">Healthcare</span>
        </Link>
      </div>

      {/* ── RIGHT ── */}
      <div className="flex items-center gap-1.5">

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => { setNotifOpen(!notifOpen); setDropdownOpen(false); }}
            className="relative p-2.5 rounded-xl text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all duration-150"
            aria-label="Notifications">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 text-white text-[9px] font-black rounded-full flex items-center justify-center px-1 leading-none"
                style={{ background:'linear-gradient(135deg,#e11d48,#be123c)', boxShadow:'0 0 8px rgba(225,29,72,0.5)' }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-deep border border-slate-100 z-50 animate-scale-in origin-top-right overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100">
                <div>
                  <p className="text-sm font-bold text-slate-900">Notifications</p>
                  {unreadCount > 0 && <p className="text-xs text-slate-400">{unreadCount} unread</p>}
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${unreadCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                  {unreadCount > 0 ? `${unreadCount} New` : 'All Read'}
                </span>
              </div>
              <div className="p-3">
                {unreadCount === 0 ? (
                  <div className="text-center py-6">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    </div>
                    <p className="text-xs font-semibold text-slate-500">You're all caught up!</p>
                    <p className="text-xs text-slate-400 mt-0.5">No new notifications</p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 text-center py-2">
                    {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <div className="border-t border-slate-100 px-3 py-2.5">
                <Link to="/notifications" onClick={() => setNotifOpen(false)}
                  className="flex items-center justify-center gap-1.5 w-full py-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-xl transition-colors">
                  View all notifications
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-slate-200 mx-1" />

        {/* User menu */}
        <div className="relative" ref={dropdownRef}>
          <button onClick={() => { setDropdownOpen(!dropdownOpen); setNotifOpen(false); }}
            className="flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-all duration-150">
            <div className="w-8 h-8 rounded-xl flex-shrink-0 overflow-hidden"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
              {user?.avatar
                ? <img src={user.avatar} alt={initials} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-white text-xs font-black"
                    style={{ background: rc.grad }}>{initials}</div>}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.firstName} {user?.lastName}</p>
              <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full border capitalize leading-none ${rc.badgeBg} ${rc.badgeText} ${rc.badgeBorder}`}>
                {rc.label}
              </span>
            </div>
            <svg className={`w-3.5 h-3.5 text-slate-400 hidden md:block transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-deep border border-slate-100 z-50 animate-scale-in origin-top-right overflow-hidden">
              <div className="px-4 py-3.5 bg-gradient-to-br from-slate-50 to-indigo-50/40 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0"
                    style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
                    {user?.avatar
                      ? <img src={user.avatar} alt={initials} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-white text-sm font-black"
                          style={{ background: rc.grad }}>{initials}</div>}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div className="py-1.5 px-1.5">
                <Link to={profileLink} onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl transition-colors group">
                    <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-100 transition-colors flex-shrink-0">
                      <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <span className="font-medium">My Profile</span>
                  </Link>
                <Link to="/notifications" onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl transition-colors group">
                  <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-100 transition-colors flex-shrink-0">
                    <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <span className="font-medium flex-1">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
              </div>

              <div className="border-t border-slate-100 py-1.5 px-1.5">
                <button onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50 rounded-xl transition-colors group">
                  <div className="w-7 h-7 bg-rose-50 rounded-lg flex items-center justify-center group-hover:bg-rose-100 transition-colors flex-shrink-0">
                    <svg className="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </div>
                  <span className="font-semibold">Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
