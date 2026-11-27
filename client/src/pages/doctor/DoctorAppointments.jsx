import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointments, updateAppointment } from '../../store/slices/appointmentSlice';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';

const DoctorAppointments = () => {
  const dispatch = useDispatch();
  const { appointments, pagination, loading } = useSelector((s) => s.appointments);
  const [filters, setFilters] = useState({ status: '', page: 1, limit: 10 });
  const [cancelModal, setCancelModal] = useState({ open: false, id: null });
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchAppointments(params));
  }, [filters, dispatch]);

  const handleStatusChange = async (id, status) => {
    await dispatch(updateAppointment({ id, data: { status } }));
    dispatch(fetchAppointments({ ...filters }));
  };

  const handleCancelConfirm = async () => {
    await dispatch(updateAppointment({ id: cancelModal.id, data: { status: 'cancelled', cancellationReason: cancelReason } }));
    dispatch(fetchAppointments({ ...filters }));
    setCancelModal({ open: false, id: null });
    setCancelReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Appointments</h1>
        <p className="text-gray-500 mt-1">{pagination?.total || 0} total appointments</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'pending', 'confirmed', 'completed', 'cancelled', 'no-show'].map((s) => (
          <button key={s} onClick={() => setFilters((p) => ({ ...p, status: s, page: 1 }))}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filters.status === s ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : appointments.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-600">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div key={appt._id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                    {appt.patient?.firstName?.[0]}{appt.patient?.lastName?.[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{appt.patient?.firstName} {appt.patient?.lastName}</p>
                    <p className="text-xs text-gray-500">{appt.patient?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="font-semibold">{format(new Date(appt.date), 'MMM d, yyyy')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Time</p>
                    <p className="font-semibold">{appt.timeSlot}</p>
                  </div>
                  <StatusBadge status={appt.type} />
                  <StatusBadge status={appt.status} />
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Link to={`/doctor/appointments/${appt._id}`} className="btn-secondary text-xs py-1.5">View</Link>
                  {appt.status === 'pending' && (
                    <button onClick={() => handleStatusChange(appt._id, 'confirmed')} className="btn-success text-xs py-1.5">Confirm</button>
                  )}
                  {appt.status === 'confirmed' && (
                    <button onClick={() => handleStatusChange(appt._id, 'completed')} className="btn-success text-xs py-1.5">Complete</button>
                  )}
                  {['pending', 'confirmed'].includes(appt.status) && (
                    <button onClick={() => { setCancelModal({ open: true, id: appt._id }); setCancelReason(''); }} className="btn-danger text-xs py-1.5">Cancel</button>
                  )}
                </div>
              </div>
              {appt.reason && (
                <p className="text-xs text-gray-500 mt-2 pl-2 border-l-2 border-blue-200">{appt.reason}</p>
              )}
            </div>
          ))}
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />

      <Modal
        isOpen={cancelModal.open}
        onClose={() => setCancelModal({ open: false, id: null })}
        title="Cancel Appointment"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setCancelModal({ open: false, id: null })} className="btn-secondary">Keep It</button>
            <button onClick={handleCancelConfirm} className="btn-danger">Yes, Cancel</button>
          </div>
        }
      >
        <p className="text-gray-600 mb-4">Are you sure you want to cancel this appointment?</p>
        <textarea
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          rows={3}
          className="input-field resize-none"
          placeholder="Reason for cancellation (optional)..."
        />
      </Modal>
    </div>
  );
};

export default DoctorAppointments;
