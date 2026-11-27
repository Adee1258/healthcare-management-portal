import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointments } from '../../store/slices/appointmentSlice';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { format } from 'date-fns';

const AdminAppointments = () => {
  const dispatch = useDispatch();
  const { appointments, pagination, loading } = useSelector((s) => s.appointments);
  const [filters, setFilters] = useState({ status: '', page: 1, limit: 15 });

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchAppointments(params));
  }, [filters, dispatch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">All Appointments</h1>
        <p className="text-gray-500 mt-1">{pagination?.total || 0} total appointments</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'pending', 'confirmed', 'completed', 'cancelled', 'no-show'].map((s) => (
          <button key={s} onClick={() => setFilters((p) => ({ ...p, status: s, page: 1 }))}
            className={`px-4 py-1.5 rounded-full text-sm font-medium ${filters.status === s ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b">
              {['Patient','Doctor','Date','Time','Type','Status','Fee'].map((h) => (
                <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4">{appt.patient?.firstName} {appt.patient?.lastName}</td>
                  <td className="py-3 px-4">Dr. {appt.doctor?.firstName} {appt.doctor?.lastName}</td>
                  <td className="py-3 px-4">{format(new Date(appt.date), 'MMM d, yyyy')}</td>
                  <td className="py-3 px-4">{appt.timeSlot}</td>
                  <td className="py-3 px-4"><StatusBadge status={appt.type} /></td>
                  <td className="py-3 px-4"><StatusBadge status={appt.status} /></td>
                  <td className="py-3 px-4 font-medium text-gray-900">${appt.fee}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <div className="py-12 text-center text-gray-400">No appointments found</div>}
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />
    </div>
  );
};

export default AdminAppointments;
