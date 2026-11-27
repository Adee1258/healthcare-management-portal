import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointments, cancelAppointment } from '../../store/slices/appointmentSlice';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';

const PatientAppointments = () => {
  const dispatch = useDispatch();
  const { appointments, pagination, loading } = useSelector((s) => s.appointments);
  const [filters, setFilters] = useState({ status: '', page: 1, limit: 10, sortBy: 'date', order: 'desc' });
  const [cancelModal, setCancelModal] = useState({ open: false, id: null, reason: '' });

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchAppointments(params));
  }, [filters, dispatch]);

  const handleCancel = async () => {
    if (!cancelModal.id) return;
    await dispatch(cancelAppointment({ id: cancelModal.id, reason: cancelModal.reason }));
    setCancelModal({ open: false, id: null, reason: '' });
    dispatch(fetchAppointments({ ...filters }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="text-gray-500 mt-1">{pagination?.total || 0} total appointments</p>
        </div>
        <Link to="/patient/doctors" className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Book New
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilters((p) => ({ ...p, status: s, page: 1 }))}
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
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-gray-600 font-medium">No appointments found</p>
          <Link to="/patient/doctors" className="btn-primary mt-4 inline-block">Book Your First Appointment</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div key={appt._id} className="card hover:shadow-card-hover transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Doctor info */}
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-12 h-12 bg-blue-700 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                    {appt.doctor?.firstName?.[0]}{appt.doctor?.lastName?.[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">Dr. {appt.doctor?.firstName} {appt.doctor?.lastName}</p>
                    <p className="text-sm text-blue-700">{appt.doctorProfile?.specialization}</p>
                    <p className="text-xs text-gray-500">{appt.doctorProfile?.hospital}</p>
                  </div>
                </div>

                {/* Date/time */}
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="font-semibold text-gray-900 text-sm">{format(new Date(appt.date), 'MMM d, yyyy')}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Time</p>
                    <p className="font-semibold text-gray-900 text-sm">{appt.timeSlot}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Fee</p>
                    <p className="font-semibold text-gray-900 text-sm">${appt.fee}</p>
                  </div>
                </div>

                {/* Status & actions */}
                <div className="flex flex-col sm:items-end gap-2">
                  <div className="flex gap-1.5">
                    <StatusBadge status={appt.status} />
                    <StatusBadge status={appt.type} />
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/patient/appointments/${appt._id}`} className="btn-secondary text-xs py-1.5">
                      View
                    </Link>
                    {['pending', 'confirmed'].includes(appt.status) && (
                      <button
                        onClick={() => setCancelModal({ open: true, id: appt._id, reason: '' })}
                        className="btn-danger text-xs py-1.5"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />

      {/* Cancel modal */}
      <Modal
        isOpen={cancelModal.open}
        onClose={() => setCancelModal({ open: false, id: null, reason: '' })}
        title="Cancel Appointment"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setCancelModal({ open: false, id: null, reason: '' })} className="btn-secondary">Keep It</button>
            <button onClick={handleCancel} className="btn-danger">Cancel Appointment</button>
          </div>
        }
      >
        <p className="text-gray-600 mb-4">Are you sure you want to cancel this appointment?</p>
        <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
        <textarea
          value={cancelModal.reason}
          onChange={(e) => setCancelModal((p) => ({ ...p, reason: e.target.value }))}
          rows={3}
          className="input-field resize-none"
          placeholder="Let the doctor know why you're cancelling..."
        />
      </Modal>
    </div>
  );
};

export default PatientAppointments;
