import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointmentById, cancelAppointment, updateAppointment } from '../../store/slices/appointmentSlice';
import { reviewAPI } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';

const AppointmentDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentAppointment, loading } = useSelector((s) => s.appointments);
  const { user } = useSelector((s) => s.auth);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [notesForm, setNotesForm] = useState({ doctorNotes: '', diagnosis: '', prescription: '' });
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    dispatch(fetchAppointmentById(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (currentAppointment) {
      setNotesForm({
        doctorNotes: currentAppointment.doctorNotes || '',
        diagnosis: currentAppointment.diagnosis || '',
        prescription: currentAppointment.prescription || '',
      });
    }
  }, [currentAppointment]);

  const handleCancel = async () => {
    await dispatch(cancelAppointment({ id, reason: cancelReason }));
    setCancelModal(false);
  };

  const handleUpdateStatus = async (status) => {
    await dispatch(updateAppointment({ id, data: { status } }));
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    await dispatch(updateAppointment({ id, data: notesForm }));
    setSavingNotes(false);
  };

  const handleSubmitReview = async () => {
    if (!reviewForm.rating) return;
    setReviewSubmitting(true);
    try {
      await reviewAPI.create({
        doctorId: currentAppointment.doctorProfile?._id,
        appointmentId: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setHasReviewed(true);
      setReviewModal(false);
      dispatch(fetchAppointmentById(id));
    } catch (e) {
      console.error(e);
    }
    setReviewSubmitting(false);
  };

  if (loading || !currentAppointment) return <LoadingSpinner text="Loading appointment..." />;

  const appt = currentAppointment;
  const isDoctor = user?.role === 'doctor';
  const isPatient = user?.role === 'patient';
  const canCancel = ['pending', 'confirmed'].includes(appt.status);
  const canReview = isPatient && appt.status === 'completed' && !hasReviewed;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h1 className="page-title">Appointment Details</h1>
          <p className="text-gray-500 text-sm">#{appt._id?.slice(-8).toUpperCase()}</p>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`rounded-xl p-4 flex items-center justify-between ${
        appt.status === 'completed' ? 'bg-green-50 border border-green-200' :
        appt.status === 'cancelled' ? 'bg-red-50 border border-red-200' :
        appt.status === 'confirmed' ? 'bg-blue-50 border border-blue-200' :
        'bg-yellow-50 border border-yellow-200'
      }`}>
        <div className="flex items-center gap-3">
          <StatusBadge status={appt.status} />
          <span className="text-sm font-medium text-gray-700">
            {appt.status === 'completed' ? 'This appointment has been completed' :
             appt.status === 'cancelled' ? `Cancelled${appt.cancellationReason ? `: ${appt.cancellationReason}` : ''}` :
             appt.status === 'confirmed' ? 'Your appointment is confirmed' :
             'Awaiting confirmation from doctor'}
          </span>
        </div>
        <StatusBadge status={appt.type} />
      </div>

      {/* Main details */}
      <div className="card">
        <h2 className="section-title mb-4">Appointment Information</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: isDoctor ? 'Patient' : 'Doctor',
              value: isDoctor
                ? `${appt.patient?.firstName} ${appt.patient?.lastName}`
                : `Dr. ${appt.doctor?.firstName} ${appt.doctor?.lastName}` },
            { label: 'Specialty', value: appt.doctorProfile?.specialization },
            { label: 'Date', value: format(new Date(appt.date), 'EEEE, MMMM d, yyyy') },
            { label: 'Time', value: appt.timeSlot },
            { label: 'Type', value: appt.type },
            { label: 'Fee', value: `$${appt.fee}` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">{label}</p>
              <p className="font-semibold text-gray-900 text-sm mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        {appt.reason && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-600 font-medium mb-1">Reason for Visit</p>
            <p className="text-sm text-gray-800">{appt.reason}</p>
          </div>
        )}

        {appt.symptoms?.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-2">Symptoms</p>
            <div className="flex flex-wrap gap-2">
              {appt.symptoms.map((s) => <span key={s} className="badge badge-blue">{s}</span>)}
            </div>
          </div>
        )}
      </div>

      {/* Doctor Notes (visible to all, editable by doctor) */}
      {(appt.doctorNotes || appt.diagnosis || isDoctor) && (
        <div className="card">
          <h2 className="section-title mb-4">Medical Notes</h2>
          {isDoctor && appt.status !== 'cancelled' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                <input
                  type="text"
                  value={notesForm.diagnosis}
                  onChange={(e) => setNotesForm((p) => ({ ...p, diagnosis: e.target.value }))}
                  className="input-field"
                  placeholder="Enter diagnosis..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor Notes</label>
                <textarea
                  value={notesForm.doctorNotes}
                  onChange={(e) => setNotesForm((p) => ({ ...p, doctorNotes: e.target.value }))}
                  rows={4}
                  className="input-field resize-none"
                  placeholder="Add clinical notes..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prescription</label>
                <textarea
                  value={notesForm.prescription}
                  onChange={(e) => setNotesForm((p) => ({ ...p, prescription: e.target.value }))}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Prescribed medications and instructions..."
                />
              </div>
              <button onClick={handleSaveNotes} disabled={savingNotes} className="btn-primary">
                {savingNotes ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {appt.diagnosis && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Diagnosis</p>
                  <p className="text-sm font-medium text-gray-900 mt-0.5">{appt.diagnosis}</p>
                </div>
              )}
              {appt.doctorNotes && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Notes</p>
                  <p className="text-sm text-gray-800 mt-0.5">{appt.doctorNotes}</p>
                </div>
              )}
              {appt.prescription && (
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-xs text-green-600">Prescription</p>
                  <p className="text-sm text-gray-800 mt-0.5">{appt.prescription}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {isDoctor && appt.status === 'pending' && (
          <button onClick={() => handleUpdateStatus('confirmed')} className="btn-success">Confirm Appointment</button>
        )}
        {isDoctor && appt.status === 'confirmed' && (
          <button onClick={() => handleUpdateStatus('completed')} className="btn-success">Mark as Completed</button>
        )}
        {canCancel && (
          <button onClick={() => setCancelModal(true)} className="btn-danger">Cancel Appointment</button>
        )}
        {canReview && (
          <button onClick={() => setReviewModal(true)} className="btn-primary">Leave a Review</button>
        )}
      </div>

      {/* Cancel Modal */}
      <Modal isOpen={cancelModal} onClose={() => setCancelModal(false)} title="Cancel Appointment"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setCancelModal(false)} className="btn-secondary">Keep It</button>
            <button onClick={handleCancel} className="btn-danger">Cancel Appointment</button>
          </div>
        }
      >
        <p className="text-gray-600 mb-4">Are you sure you want to cancel this appointment?</p>
        <textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} rows={3} className="input-field resize-none" placeholder="Reason (optional)..." />
      </Modal>

      {/* Review Modal */}
      <Modal isOpen={reviewModal} onClose={() => setReviewModal(false)} title="Leave a Review"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setReviewModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSubmitReview} disabled={!reviewForm.rating || reviewSubmitting} className="btn-primary">
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Rating</p>
            <StarRating rating={reviewForm.rating} size="lg" interactive onRate={(r) => setReviewForm((p) => ({ ...p, rating: r }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
              rows={4}
              className="input-field resize-none"
              placeholder="Share your experience with this doctor..."
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AppointmentDetail;
