import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatCard from '../../components/common/StatCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
} from 'recharts';
import { format } from 'date-fns';

const COLORS = ['#1d4ed8', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#db2777'];

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await analyticsAPI.getAdmin({ period });
        setAnalytics(res.data.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, [period]);

  if (loading) return <LoadingSpinner text="Loading analytics..." />;

  const ov = analytics?.overview || {};
  const charts = analytics?.charts || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-gray-500 mt-1">Healthcare portal performance metrics</p>
        </div>
        <div className="flex gap-2">
          {[{ v: '7', l: '7 Days' }, { v: '30', l: '30 Days' }, { v: '90', l: '90 Days' }].map(({ v, l }) => (
            <button key={v} onClick={() => setPeriod(v)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${period === v ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={ov.totalUsers || 0} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} color="blue" />
        <StatCard title="Appointments" value={ov.totalAppointments || 0} subtitle={`${ov.completionRate}% complete`} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} color="green" />
        <StatCard title="Avg Rating" value={`${ov.avgRating || 0} ⭐`} subtitle={`${ov.totalReviews} reviews`} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>} color="yellow" />
        <StatCard title="Pending Doctors" value={ov.pendingDoctors || 0} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointments over time */}
        <div className="card">
          <h2 className="section-title mb-4">Appointments Over Time</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={charts.appointmentsByDay || []} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} tickFormatter={(v) => { try { return format(new Date(v), 'MMM d'); } catch { return v; } }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip labelFormatter={(l) => { try { return format(new Date(l), 'MMMM d, yyyy'); } catch { return l; } }} />
              <Area type="monotone" dataKey="count" stroke="#1d4ed8" fill="#eff6ff" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Appointment type distribution */}
        <div className="card">
          <h2 className="section-title mb-4">Appointment Types</h2>
          {charts.appointmentsByType?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={charts.appointmentsByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {charts.appointmentsByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 justify-center mt-2">
                {charts.appointmentsByType.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-1.5 text-xs">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="capitalize">{s.name}: <strong>{s.value}</strong></span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No data</div>}
        </div>

        {/* Specialization breakdown */}
        <div className="card">
          <h2 className="section-title mb-4">Doctors by Specialization</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={charts.specializationStats || []} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={100} />
              <Tooltip />
              <Bar dataKey="value" fill="#1d4ed8" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status breakdown */}
        <div className="card">
          <h2 className="section-title mb-4">Appointment Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={charts.appointmentsByStatus || []} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {(charts.appointmentsByStatus || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Doctors table */}
      {analytics?.topDoctors?.length > 0 && (
        <div className="card">
          <h2 className="section-title mb-4">Top Performing Doctors</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-100">
                {['#','Doctor','Specialization','Rating','Reviews','Appointments','Fee'].map((h) => (
                  <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {analytics.topDoctors.map((doc, i) => (
                  <tr key={doc._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2.5 px-3">
                      <div className="w-6 h-6 bg-blue-700 text-white rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</div>
                    </td>
                    <td className="py-2.5 px-3 font-medium">Dr. {doc.user?.firstName} {doc.user?.lastName}</td>
                    <td className="py-2.5 px-3 text-gray-600">{doc.specialization}</td>
                    <td className="py-2.5 px-3 font-semibold text-yellow-600">⭐ {doc.averageRating?.toFixed(1)}</td>
                    <td className="py-2.5 px-3">{doc.totalReviews}</td>
                    <td className="py-2.5 px-3">{doc.totalAppointments}</td>
                    <td className="py-2.5 px-3 font-medium">${doc.consultationFee}</td>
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

export default AdminAnalytics;
