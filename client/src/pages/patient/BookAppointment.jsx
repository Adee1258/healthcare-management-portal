import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctorById, fetchDoctorSlots } from '../../store/slices/doctorSlice';
import { bookAppointment } from '../../store/slices/appointmentSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format, addDays } from 'date-fns';

const BookAppointment = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentDoctor, loading: docLoading, slots, slotsLoading } = useSelector((s) => s.doctors);
  const { bookingLoading } = useSelector((s) => s.appointments);

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [form, setForm] = useState({ type: 'in-person', reason: '', symptoms: '' });
  const [step, setStep] = useState(1);

  // Generate next 14 days
  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i + 1);
    return format(d, 'yyyy-MM-dd');
  });

  useEffect(() => { dispatch(fetchDoctorById(id)); }, [id, dispatch]);

  useEffect(() => {
    if (selectedDate) {
      setSelectedSlot('');
      dispatch(fetchDoctorSlots({ id, date: selectedDate }));
    }
  }, [selectedDate, id, dispatch]);

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) return;
    const result = await dispatch(bookAppointment({
      doctorId: id,
      date: selectedDate,
      timeSlot: selectedSlot,
      type: form.type,
      reason: form.reason,
      symptoms: form.symptoms ? form.symptoms.split(',').map((s) => s.trim()).filter(Boolean) : [],
    }));
    if (result.meta.requestStatus === 'fulfilled') {
      navigate('/patient/appointments');
    }
  };

  if (docLoading && !currentDoctor) return <LoadingSpinner text="Loading..." />;

  const doc = currentDoctor;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">Book Appointment</h1>
        <p className="text-gray-500 mt-1">Schedule a consultation with Dr. {doc?.user?.firstName} {doc?.user?.lastName}</p>
      </div>

      {/* Doctor summary */}
      {doc && (
        <div className="card flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
            {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900">Dr. {doc.user?.firstName} {doc.user?.lastName}</p>
            <p className="text-blue-700 text-sm">{doc.specialization}</p>
            <p className="text-gray-500 text-sm">{doc.hospital}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Consultation Fee</p>
            <p className="font-bold text-blue-700 text-lg">${doc.consultationFee}</p>
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="flex gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className={`flex-1 flex items-center gap-2`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${step >= s ? 'bg-blue-700 text-white' : 'bg-gray-200 text-gray-500'}`}>{s}</div>
            <div className={`flex-1 h-1 rounded-full ${s < 3 ? (step > s ? 'bg-blue-700' : 'bg-gray-200') : 'hidden'}`} />
          </div>
        ))}
      </div>
      <div className="flex text-xs text-gray-500 gap-0">
        {['Pick Date & Time', 'Appointment Details', 'Confirm'].map((l, i) => (
          <span key={l} className="flex-1 text-center font-medium" style={{ color: step >= i + 1 ? '#1d4ed8' : undefined }}>{l}</span>
        ))}
      </div>

      {/* Step 1: Date & Slot */}
      {step === 1 && (
        <div className="card space-y-4">
          <h2 className="section-title">Select Date</h2>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {availableDates.map((date) => {
              const d = new Date(date);
              const dayName = format(d, 'EEE');
              const dayNum = format(d, 'd');
              const month = format(d, 'MMM');
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`p-2 rounded-xl text-center transition-all border ${
                    selectedDate === date
                      ? 'bg-blue-700 text-white border-blue-700 shadow-md'
                      : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'
                  }`}
                >
                  <p className="text-xs font-medium">{dayName}</p>
                  <p className="text-lg font-bold">{dayNum}</p>
                  <p className="text-xs">{month}</p>
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div>
              <h2 className="section-title mt-4 mb-3">Select Time Slot</h2>
              {slotsLoading ? (
                <LoadingSpinner size="sm" text="Loading slots..." />
              ) : slots && slots.available ? (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {slots.slots?.map(({ time, isBooked }) => (
                    <button
                      key={time}
                      onClick={() => !isBooked && setSelectedSlot(time)}
                      disabled={isBooked}
                      className={`py-2 px-1 rounded-lg text-sm font-medium transition-all border ${
                        isBooked
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                          : selectedSlot === time
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-700'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm">
                  Doctor is not available on the selected day. Please choose another date.
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setStep(2)}
            disabled={!selectedDate || !selectedSlot}
            className="w-full btn-primary py-3 mt-2"
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <div className="card space-y-4">
          <h2 className="section-title">Appointment Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Type</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'in-person', label: 'In-Person', icon: '🏥' },
                { value: 'video', label: 'Video Call', icon: '📹' },
                { value: 'phone', label: 'Phone', icon: '📞' },
              ].map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, type: t.value }))}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    form.type === t.value ? 'border-blue-700 bg-blue-50' : 'border-gray-200 hover:border-blue-200'
                  }`}
                >
                  <div className="text-2xl mb-1">{t.icon}</div>
                  <p className="text-sm font-medium text-gray-800">{t.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Visit</label>
            <textarea
              value={form.reason}
              onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="Briefly describe why you're booking this appointment..."
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms (optional, comma-separated)</label>
            <input
              type="text"
              value={form.symptoms}
              onChange={(e) => setForm((p) => ({ ...p, symptoms: e.target.value }))}
              placeholder="e.g., headache, fever, fatigue"
              className="input-field"
            />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 btn-secondary py-3">Back</button>
            <button onClick={() => setStep(3)} className="flex-1 btn-primary py-3">Review</button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="card space-y-4">
          <h2 className="section-title">Confirm Appointment</h2>

          <div className="bg-blue-50 rounded-xl p-5 space-y-3">
            {[
              { label: 'Doctor', value: `Dr. ${doc?.user?.firstName} ${doc?.user?.lastName}` },
              { label: 'Specialty', value: doc?.specialization },
              { label: 'Date', value: format(new Date(selectedDate), 'EEEE, MMMM d, yyyy') },
              { label: 'Time', value: selectedSlot },
              { label: 'Type', value: form.type.charAt(0).toUpperCase() + form.type.slice(1) },
              { label: 'Fee', value: `$${doc?.consultationFee}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{label}</span>
                <span className="text-sm font-semibold text-gray-900">{value}</span>
              </div>
            ))}
            {form.reason && (
              <div className="pt-2 border-t border-blue-200">
                <p className="text-sm text-gray-600 mb-1">Reason</p>
                <p className="text-sm text-gray-800">{form.reason}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 btn-secondary py-3">Back</button>
            <button
              onClick={handleBook}
              disabled={bookingLoading}
              className="flex-1 btn-primary py-3 flex items-center justify-center gap-2"
            >
              {bookingLoading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Booking...</>
              ) : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
