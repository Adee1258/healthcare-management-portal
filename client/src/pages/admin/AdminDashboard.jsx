import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsAPI } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { format } from 'date-fns';

const COLORS = ['#6366f1','#0d9488','#d97706','#e11d48','#7c3aed','#0891b2'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl px-4 py-3 text-sm"
      style={{ boxShadow:'0 8px 24px rgba(0,0,0,0.12)' }}>
      <p className="font-bold text-slate-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="font-bold" style={{ color: p.color || '#6366f1' }}>
          {p.value} {p.name}
        </p>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    analyticsAPI.getAdmin({ period: 30 })
      .then((r) => setAnalytics(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const ov     = analytics?.overview || {};
  const charts = analytics?.charts   || {};

  return (
    <div className="space-y-6 page-wrapper">

      {/* ── Hero Header ── */}
      <div className="relative rounded-2xl overflow-hidden p-6 sm:p-8"
        style={{ background:'linear-gradient(135deg,#1e1b4b 0%,#4c1d95 50%,#1e3a5f 100%)' }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-30%] right-[-5%] w-64 h-64 rounded-full animate-pulse-soft"
            style={{ background:'rgba(124,58,237,0.25)', filter:'blur(50px)' }} />
          <div className="absolute bottom-[-20%] left-[20%] w-48 h-48 rounded-full animate-pulse-soft"
            style={{ background:'rgba(99,102,241,0.2)', filter:'blur(40px)', animationDelay:'1.5s' }} />
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage:'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)', backgroundSize:'40px 40px' }} />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">🛡️</span>
              <p className="text-sm font-semibold text-violet-200">Admin Portal</p>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Dashboard Overview</h1>
            <p className="text-xs mt-1 font-medium text-violet-300">
              {format(new Date(),'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {ov.pendingDoctors > 0 && (
              <Link to="/admin/doctors" className="btn-danger text-sm gap-2">
                <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse-soft" />
                {ov.pendingDoctors} Pending
              </Link>
            )}
            <Link to="/admin/analytics"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
              style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.25)', backdropFilter:'blur(10px)' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.22)'}
              onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.15)'}>
              Full Analytics
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={ov.totalUsers||0} color="blue"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>} />
        <StatCard title="Active Doctors" value={ov.totalDoctors||0} color="cyan"
          subtitle={`${ov.pendingDoctors||0} pending`}
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>} />
        <StatCard title="Patients" value={ov.totalPatients||0} color="green"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>} />
        <StatCard title="Appointments" value={ov.totalAppointments||0} color="purple"
          subtitle={`${ov.completionRate||0}% complete`}
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>} />
      </div>

      {/* ── Charts Row 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Area Chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Appointments Trend</h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 30 days</p>
            </div>
            <span className="badge-purple text-[10px]">Live Data</span>
          </div>
          {charts.appointmentsByDay?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={charts.appointmentsByDay} margin={{ top:5, right:10, left:-25, bottom:5 }}>
                <defs>
                  <linearGradient id="gradIndigo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="_id" tick={{ fontSize:10, fill:'#94a3b8' }}
                  tickFormatter={(v) => { try { return format(new Date(v),'MMM d'); } catch { return v; } }}
                  axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize:10, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" name="appointments"
                  stroke="#6366f1" strokeWidth={2.5} fill="url(#gradIndigo)"
                  dot={false} activeDot={{ r:5, fill:'#6366f1', strokeWidth:0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No data for this period</div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card">
          <h2 className="section-title mb-4">Status Distribution</h2>
          {charts.appointmentsByStatus?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={charts.appointmentsByStatus} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3} strokeWidth={0}>
                    {charts.appointmentsByStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {charts.appointmentsByStatus.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: COLORS[i%COLORS.length] }} />
                      <span className="capitalize text-slate-600 font-medium">{s.name}</span>
                    </div>
                    <span className="font-bold text-slate-800">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No data</div>}
        </div>
      </div>

      {/* ── Charts Row 2 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Top Doctors */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Top Doctors</h2>
            <Link to="/admin/doctors"
              className="text-xs font-semibold text-indigo-600 hover:text-violet-600 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-violet-50 transition-all duration-150">
              View all
            </Link>
          </div>
          {analytics?.topDoctors?.length > 0 ? (
            <div className="space-y-2.5">
              {analytics.topDoctors.map((doc, i) => (
                <div key={doc._id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-default">
                  {/* Rank */}
                  <div className="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                    style={{
                      background: i===0 ? 'linear-gradient(135deg,#d97706,#f59e0b)'
                                : i===1 ? 'linear-gradient(135deg,#475569,#64748b)'
                                : i===2 ? 'linear-gradient(135deg,#92400e,#b45309)'
                                : 'linear-gradient(135deg,#e2e8f0,#cbd5e1)',
                      color: i < 3 ? 'white' : '#64748b',
                      boxShadow: i===0 ? '0 4px 10px rgba(217,119,6,0.4)' : 'none',
                    }}>
                    {i+1}
                  </div>
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-xs flex-shrink-0"
                    style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow:'0 4px 10px rgba(79,70,229,0.3)' }}>
                    {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">Dr. {doc.user?.firstName} {doc.user?.lastName}</p>
                    <p className="text-xs text-slate-500">{doc.specialization}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-black text-amber-600">⭐ {doc.averageRating?.toFixed(1)}</p>
                    <p className="text-[10px] text-slate-400">{doc.totalAppointments} appts</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-400 text-sm text-center py-8">No data available</p>}
        </div>

        {/* Specialization Bar */}
        <div className="card">
          <h2 className="section-title mb-4">Doctors by Specialization</h2>
          {charts.specializationStats?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={charts.specializationStats} layout="vertical" margin={{ left:0, right:30, top:5, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize:10, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize:9, fill:'#64748b' }} width={95} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="doctors" radius={[0,6,6,0]}>
                  {charts.specializationStats.map((_, i) => (
                    <Cell key={i} fill={COLORS[i%COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No data</div>}
        </div>
      </div>

      {/* ── Recent Appointments Table ── */}
      {analytics?.recentAppointments?.length > 0 && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Recent Appointments</h2>
            <Link to="/admin/appointments"
              className="text-xs font-semibold text-indigo-600 hover:text-violet-600 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-violet-50 transition-all duration-150">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto -mx-6 -mb-6">
            <table className="w-full data-table">
              <thead>
                <tr>
                  {['Patient','Doctor','Date','Time','Type','Status'].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {analytics.recentAppointments.map((appt) => (
                  <tr key={appt._id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-[10px] flex-shrink-0"
                          style={{ background:'linear-gradient(135deg,#059669,#10b981)' }}>
                          {appt.patient?.firstName?.[0]}{appt.patient?.lastName?.[0]}
                        </div>
                        <span className="font-semibold text-slate-800">{appt.patient?.firstName} {appt.patient?.lastName}</span>
                      </div>
                    </td>
                    <td>Dr. {appt.doctor?.firstName} {appt.doctor?.lastName}</td>
                    <td className="text-slate-500">{format(new Date(appt.date),'MMM d, yyyy')}</td>
                    <td className="font-semibold text-slate-800">{appt.timeSlot}</td>
                    <td><StatusBadge status={appt.type} /></td>
                    <td><StatusBadge status={appt.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
