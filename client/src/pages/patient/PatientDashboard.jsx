import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUpcomingAppointments, fetchAppointments } from '../../store/slices/appointmentSlice';
import { fetchMedicalRecords } from '../../store/slices/medicalRecordSlice';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format } from 'date-fns';

const quickActions = [
  { to:'/patient/doctors',         label:'Find a Doctor',   desc:'Search specialists',  icon:'🔍', hover:'hover:bg-indigo-50 hover:border-indigo-200', iconBg:'bg-indigo-50 text-indigo-600' },
  { to:'/patient/appointments',    label:'Appointments',    desc:'View all bookings',   icon:'📅', hover:'hover:bg-emerald-50 hover:border-emerald-200',iconBg:'bg-emerald-50 text-emerald-600'},
  { to:'/patient/medical-records', label:'Medical Records', desc:'View health history', icon:'📋', hover:'hover:bg-amber-50 hover:border-amber-200',   iconBg:'bg-amber-50 text-amber-600'   },
  { to:'/patient/reviews',         label:'My Reviews',      desc:'Rate your doctors',   icon:'⭐', hover:'hover:bg-rose-50 hover:border-rose-200',      iconBg:'bg-rose-50 text-rose-600'     },
  { to:'/patient/profile',         label:'My Profile',      desc:'Update your info',    icon:'👤', hover:'hover:bg-violet-50 hover:border-violet-200',  iconBg:'bg-violet-50 text-violet-600' },
];

const Icon = ({ d }) => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
  </svg>
);

const PatientDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { upcomingAppointments, appointments, loading } = useSelector((s) => s.appointments);
  const { records } = useSelector((s) => s.medicalRecords);

  useEffect(() => {
    dispatch(fetchUpcomingAppointments());
    dispatch(fetchAppointments({ limit: 10 }));
    dispatch(fetchMedicalRecords({ limit: 5 }));
  }, [dispatch]);

  const completed = appointments.filter((a) => a.status === 'completed').length;
  const upcoming  = appointments.filter((a) => ['pending','confirmed'].includes(a.status)).length;
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const greetIcon = hour < 12 ? '🌤️' : hour < 17 ? '☀️' : '🌙';

  return (
    <div className="space-y-6 page-wrapper">

      {/* ── Hero Header ── */}
      <div className="relative rounded-2xl overflow-hidden p-6 sm:p-8"
        style={{ background:'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a5f 100%)' }}>
        {/* Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-30%] right-[-5%] w-64 h-64 rounded-full animate-pulse-soft"
            style={{ background:'rgba(99,102,241,0.2)', filter:'blur(50px)' }} />
          <div className="absolute bottom-[-20%] left-[20%] w-48 h-48 rounded-full animate-pulse-soft"
            style={{ background:'rgba(6,182,212,0.15)', filter:'blur(40px)', animationDelay:'1.5s' }} />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">{greetIcon}</span>
              <p className="text-sm font-semibold text-indigo-200">{greeting}</p>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {user?.firstName} {user?.lastName}
            </h1>
            <p className="text-xs mt-1 font-medium text-indigo-300">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <Link to="/patient/doctors" className="btn-primary w-fit shrink-0 text-sm"
            style={{ background:'rgba(255,255,255,0.15)', backdropFilter:'blur(10px)', border:'1px solid rgba(255,255,255,0.25)', boxShadow:'none' }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.22)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.15)'}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Book Appointment
          </Link>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Visits" value={appointments.length} color="blue"
          icon={<Icon d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />} />
        <StatCard title="Upcoming" value={upcoming} color="cyan"
          icon={<Icon d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />} />
        <StatCard title="Completed" value={completed} color="green"
          icon={<Icon d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />} />
        <StatCard title="Records" value={records.length} color="purple"
          icon={<Icon d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Upcoming Appointments ── */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Upcoming Appointments</h2>
              <p className="text-xs text-slate-400 mt-0.5">{upcoming} scheduled</p>
            </div>
            <Link to="/patient/appointments"
              className="text-xs font-semibold text-indigo-600 hover:text-violet-600 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-violet-50 transition-all duration-150">
              View all
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loading ? <LoadingSpinner /> : upcomingAppointments.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-slate-700 font-semibold text-sm">No upcoming appointments</p>
              <p className="text-slate-400 text-xs mt-1">Book your first appointment today</p>
              <Link to="/patient/doctors" className="btn-primary mt-4 text-xs inline-flex">Find a Doctor</Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingAppointments.map((appt) => (
                <Link key={appt._id} to={`/patient/appointments/${appt._id}`}
                  className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all duration-150 group">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0"
                    style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow:'0 4px 12px rgba(99,102,241,0.35)' }}>
                    {appt.doctor?.firstName?.[0]}{appt.doctor?.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm">Dr. {appt.doctor?.firstName} {appt.doctor?.lastName}</p>
                    <p className="text-xs text-slate-500">{appt.doctorProfile?.specialization}</p>
                    <p className="text-xs text-indigo-600 font-semibold mt-0.5">
                      {format(new Date(appt.date),'MMM d, yyyy')} · {appt.timeSlot}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <StatusBadge status={appt.status} />
                    <StatusBadge status={appt.type} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ── Quick Actions ── */}
        <div className="card">
          <h2 className="section-title mb-4">Quick Actions</h2>
          <div className="space-y-1.5">
            {quickActions.map((a) => (
              <Link key={a.to} to={a.to}
                className={`flex items-center gap-3 p-3 rounded-xl border border-transparent transition-all duration-150 group ${a.hover}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${a.iconBg}`}>
                  {a.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{a.label}</p>
                  <p className="text-xs text-slate-400">{a.desc}</p>
                </div>
                <svg className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors flex-shrink-0"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent Medical Records ── */}
      {records.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Recent Medical Records</h2>
            <Link to="/patient/medical-records"
              className="text-xs font-semibold text-indigo-600 hover:text-violet-600 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-violet-50 transition-all duration-150">
              View all
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {records.slice(0,3).map((rec) => (
              <div key={rec._id}
                className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all duration-150 cursor-default">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="badge-blue capitalize text-[10px]">{rec.recordType?.replace('_',' ')}</span>
                  <span className="text-[10px] text-slate-400">{format(new Date(rec.createdAt),'MMM d')}</span>
                </div>
                <p className="font-semibold text-sm text-slate-900 truncate">{rec.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">Dr. {rec.doctor?.firstName} {rec.doctor?.lastName}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
