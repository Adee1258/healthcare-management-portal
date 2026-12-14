import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTodayAppointments, fetchUpcomingAppointments } from '../../store/slices/appointmentSlice';
import { fetchDoctorByUserId } from '../../store/slices/doctorSlice';
import { analyticsAPI } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';
import { format } from 'date-fns';

const DoctorDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { todayAppointments, loading } = useSelector((s) => s.appointments);
  const { myProfile } = useSelector((s) => s.doctors);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    dispatch(fetchTodayAppointments());
    dispatch(fetchUpcomingAppointments());
    if (user?._id) dispatch(fetchDoctorByUserId(user._id));
    analyticsAPI.getDoctor().then((r) => setAnalytics(r.data.data)).catch(() => {});
  }, [dispatch, user]);

  const isPending  = myProfile?.approvalStatus === 'pending';
  const isRejected = myProfile?.approvalStatus === 'rejected';

  return (
    <div className="space-y-6 page-wrapper">

      {/* ── Hero Header ── */}
      <div className="relative rounded-2xl overflow-hidden p-6 sm:p-8"
        style={{ background:'linear-gradient(135deg,#065f46 0%,#0d9488 50%,#0c4a6e 100%)' }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-30%] right-0 w-56 h-56 rounded-full animate-pulse-soft"
            style={{ background:'rgba(16,185,129,0.2)', filter:'blur(50px)' }} />
          <div className="absolute bottom-[-20%] left-[30%] w-40 h-40 rounded-full animate-pulse-soft"
            style={{ background:'rgba(6,182,212,0.15)', filter:'blur(40px)', animationDelay:'2s' }} />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">👨‍⚕️</span>
              <p className="text-sm font-semibold text-emerald-200">Doctor Portal</p>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome, Dr. {user?.firstName}!
            </h1>
            <p className="text-xs mt-1 font-medium text-emerald-300">
              {format(new Date(),'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <Link to="/doctor/profile" className="btn-secondary w-fit text-sm shrink-0"
            style={{ background:'rgba(255,255,255,0.12)', borderColor:'rgba(255,255,255,0.25)', color:'white', backdropFilter:'blur(10px)' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Profile
          </Link>
        </div>
      </div>

      {/* ── Approval banners ── */}
      {isPending && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 animate-fade-up">
          <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-amber-800 text-sm">Profile Pending Approval</p>
            <p className="text-xs text-amber-700 mt-0.5">Your profile is under review. You'll be notified once approved.</p>
          </div>
        </div>
      )}
      {isRejected && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-rose-800 text-sm">Profile Rejected</p>
            <p className="text-xs text-rose-700 mt-0.5">Reason: {myProfile?.rejectionReason || 'Not specified'}. Please update your profile.</p>
          </div>
        </div>
      )}

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Patients" value={todayAppointments.length} color="cyan"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
        <StatCard title="Total Appointments" value={analytics?.overview?.totalAppointments || 0} color="green"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
        <StatCard title="Avg Rating" value={`${myProfile?.averageRating?.toFixed(1)||'0.0'} ⭐`}
          subtitle={`${myProfile?.totalReviews||0} reviews`} color="yellow"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>} />
        <StatCard title="Pending" value={analytics?.overview?.pendingAppointments || 0} color="red"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Today's Schedule ── */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Today's Schedule</h2>
              <p className="text-xs text-slate-400 mt-0.5">{todayAppointments.length} appointment{todayAppointments.length !== 1 ? 's' : ''} today</p>
            </div>
            <Link to="/doctor/appointments"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition-all duration-150">
              All Appointments
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          {loading ? <LoadingSpinner /> : todayAppointments.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-slate-600 font-semibold text-sm">No appointments today</p>
              <p className="text-slate-400 text-xs mt-1">Enjoy your free day!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayAppointments.map((appt) => (
                <Link key={appt._id} to={`/doctor/appointments/${appt._id}`}
                  className="flex items-center gap-4 p-4 bg-slate-50 hover:bg-emerald-50 rounded-xl border border-transparent hover:border-emerald-100 transition-all duration-150 group">
                  <div className="text-center w-14 flex-shrink-0 px-2 py-1.5 bg-white rounded-xl border border-slate-100">
                    <p className="text-emerald-700 font-black text-[11px]">{appt.timeSlot}</p>
                  </div>
                  <div className="w-px h-8 bg-slate-200 flex-shrink-0" />
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-xs flex-shrink-0"
                    style={{ background:'linear-gradient(135deg,#059669,#10b981)', boxShadow:'0 4px 10px rgba(5,150,105,0.3)' }}>
                    {appt.patient?.firstName?.[0]}{appt.patient?.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm">{appt.patient?.firstName} {appt.patient?.lastName}</p>
                    <p className="text-xs text-slate-500">{appt.reason || 'No reason specified'}</p>
                  </div>
                  <StatusBadge status={appt.status} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ── Right Column ── */}
        <div className="space-y-4">
          {myProfile && (
            <div className="card">
              <h2 className="section-title mb-4">My Profile</h2>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0"
                  style={{ boxShadow: '0 4px 16px rgba(8,145,178,0.3)', border: '2px solid rgba(8,145,178,0.2)' }}>
                  {user?.avatar
                    ? <img src={user.avatar} alt={`${user?.firstName} ${user?.lastName}`} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-white font-black text-xl"
                        style={{ background: 'linear-gradient(135deg,#0891b2,#0d9488)' }}>
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </div>}
                </div>
                <div>
                  <p className="font-black text-slate-900 text-sm">Dr. {user?.firstName} {user?.lastName}</p>
                  <p className="text-xs font-semibold text-cyan-600 mt-0.5">{myProfile.specialization}</p>
                </div>
              </div>
              <div className="space-y-0">
                {[
                  { label:'Status',     val:<StatusBadge status={myProfile.approvalStatus} /> },
                  { label:'Experience', val:<span className="font-bold text-slate-800 text-sm">{myProfile.experience} years</span> },
                  { label:'Fee',        val:<span className="font-bold text-emerald-600 text-sm">${myProfile.consultationFee}</span> },
                ].map(({ label, val }) => (
                  <div key={label} className="flex items-center justify-between py-2.5 border-b border-slate-50">
                    <span className="text-xs text-slate-500">{label}</span>
                    {val}
                  </div>
                ))}
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-xs text-slate-500">Rating</span>
                  <div className="flex items-center gap-1.5">
                    <StarRating rating={myProfile.averageRating} size="sm" />
                    <span className="font-bold text-xs text-slate-800">{myProfile.averageRating?.toFixed(1)}</span>
                  </div>
                </div>
              </div>
              <Link to="/doctor/profile" className="btn-secondary w-full text-center mt-4 text-xs block">Edit Profile</Link>
            </div>
          )}

          <div className="card">
            <h2 className="section-title mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to:'/doctor/appointments',    label:'Manage Appointments', icon:'📅', cls:'hover:bg-emerald-50 hover:border-emerald-200' },
                { to:'/doctor/medical-records', label:'Medical Records',     icon:'📋', cls:'hover:bg-amber-50 hover:border-amber-200'     },
                { to:'/doctor/schedule',        label:'Edit Schedule',       icon:'🗓️', cls:'hover:bg-cyan-50 hover:border-cyan-200'         },
              ].map((a) => (
                <Link key={a.to} to={a.to}
                  className={`flex items-center gap-3 p-3 rounded-xl border border-transparent transition-all duration-150 group ${a.cls}`}>
                  <span className="text-lg">{a.icon}</span>
                  <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">{a.label}</span>
                  <svg className="w-4 h-4 text-slate-300 group-hover:text-slate-500 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
