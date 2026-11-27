import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const patientNav = [
  { to: '/patient/dashboard',       label: 'Dashboard',       icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { to: '/patient/doctors',         label: 'Find Doctors',    icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
  { to: '/patient/appointments',    label: 'Appointments',    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { to: '/patient/medical-records', label: 'Medical Records', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { to: '/patient/reviews',         label: 'My Reviews',      icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' },
  { to: '/patient/profile',         label: 'My Profile',      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
];

const doctorNav = [
  { to: '/doctor/dashboard',       label: 'Dashboard',       icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { to: '/doctor/appointments',    label: 'Appointments',    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { to: '/doctor/medical-records', label: 'Medical Records', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { to: '/doctor/schedule',        label: 'My Schedule',     icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { to: '/doctor/profile',         label: 'My Profile',      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
];

const adminNav = [
  { to: '/admin/dashboard',    label: 'Dashboard',        icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { to: '/admin/users',        label: 'Users',            icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  { to: '/admin/doctors',      label: 'Doctor Approvals', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
  { to: '/admin/appointments', label: 'Appointments',     icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { to: '/admin/analytics',    label: 'Analytics',        icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { to: '/admin/notifications', label: 'Notifications',   icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
  { to: '/admin/profile',      label: 'My Profile',       icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
];

const navMap    = { patient: patientNav, doctor: doctorNav, admin: adminNav };
const roleLabel = { patient: 'Patient Portal', doctor: 'Doctor Portal', admin: 'Admin Portal' };

/* ── shared nav item renderer ── */
const NavItem = ({ to, label, icon, badge }) => (
  <NavLink key={to} to={to} className="block">
    {({ isActive }) => (
      <div
        className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer select-none"
        style={isActive ? {
          background: 'linear-gradient(135deg, #eef2ff, #f5f3ff)',
          boxShadow: 'inset 3px 0 0 #6366f1',
          border: '1px solid #e0e7ff',
        } : { border: '1px solid transparent' }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = '#f8fafc';
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = '';
        }}
      >
        {/* Icon box */}
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-150"
          style={isActive
            ? { background: 'linear-gradient(135deg, #6366f1, #7c3aed)' }
            : { background: '#f1f5f9' }
          }
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
            style={{ color: isActive ? '#ffffff' : '#94a3b8' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
          </svg>
        </div>

        {/* Label */}
        <span
          className="flex-1 transition-colors duration-150 font-semibold"
          style={{ color: isActive ? '#4338ca' : '#64748b' }}
        >
          {label}
        </span>

        {/* Badge */}
        {badge > 0 && (
          <span
            className="text-white text-[9px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none"
            style={{ background: 'linear-gradient(135deg,#e11d48,#be123c)', boxShadow: '0 0 8px rgba(225,29,72,0.3)' }}
          >
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </div>
    )}
  </NavLink>
);

const Sidebar = ({ isOpen, onClose, role }) => {
  const { unreadCount } = useSelector((s) => s.notifications);
  const location  = useLocation();
  const navItems  = navMap[role] || [];

  useEffect(() => { onClose(); }, [location.pathname]);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        style={{ background: '#ffffff', borderRight: '1px solid #e2e8f0' }}
      >
        {/* no glow needed on white */}
        <div className="absolute top-0 left-0 w-full h-40 pointer-events-none" />

        {/* ── Header ── */}
        <div
          className="relative z-10 flex items-center justify-between h-16 px-5"
          style={{ borderBottom: '1px solid #e2e8f0' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="relative w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)', boxShadow: '0 0 18px rgba(99,102,241,0.35)' }}
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <p className="text-slate-900 font-black text-sm leading-none tracking-tight">Healthcare</p>
              <p className="text-[10px] font-semibold tracking-widest uppercase mt-0.5 text-indigo-500">
                {roleLabel[role] || 'Portal'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ── Section label ── */}
        <div className="relative z-10 px-5 pt-5 pb-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Navigation
          </p>
        </div>

        {/* ── Nav items ── */}
        <nav className="relative z-10 flex-1 px-3 space-y-0.5 overflow-y-auto pb-4">
          {navItems.map((item) => (
            <NavItem key={item.to} to={item.to} label={item.label} icon={item.icon} />
          ))}

          {/* Divider */}
          <div className="my-3 mx-1 h-px bg-slate-100" />

          {/* Notifications (with badge) */}
          <NavItem
            to="/notifications"
            label="Notifications"
            icon="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            badge={unreadCount}
          />
        </nav>

        {/* ── Footer ── */}
        <div
        className="relative z-10 px-5 py-4 border-t border-slate-100"
        >
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-medium text-slate-400">
              All systems online
            </span>
          </div>
          <p className="text-[9px] mt-1 font-medium text-slate-300">
            Healthcare Portal v2.0
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
