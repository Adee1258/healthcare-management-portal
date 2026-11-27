import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctorByUserId, updateDoctorProfile } from '../../store/slices/doctorSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const defaultSlot = (day) => ({ day, startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: false });

const DoctorSchedule = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { myProfile, loading } = useSelector((s) => s.doctors);
  const [schedule, setSchedule] = useState(DAYS.map(defaultSlot));

  useEffect(() => {
    if (user?._id) dispatch(fetchDoctorByUserId(user._id));
  }, [user, dispatch]);

  useEffect(() => {
    if (myProfile?.availability?.length) {
      setSchedule(DAYS.map((day) => {
        const existing = myProfile.availability.find((a) => a.day === day);
        return existing || defaultSlot(day);
      }));
    }
  }, [myProfile]);

  const toggleDay = (i) => {
    const s = [...schedule];
    s[i] = { ...s[i], isAvailable: !s[i].isAvailable };
    setSchedule(s);
  };

  const updateSlot = (i, field, value) => {
    const s = [...schedule];
    s[i] = { ...s[i], [field]: value };
    setSchedule(s);
  };

  const handleSave = async () => {
    if (!myProfile?._id) return;
    await dispatch(updateDoctorProfile({ id: myProfile._id, data: { availability: schedule } }));
  };

  if (loading && !myProfile) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">My Schedule</h1>
        <p className="text-gray-500 mt-1">Set your weekly availability for patient appointments</p>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Weekly Availability</h2>
          <button onClick={handleSave} disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? 'Saving...' : 'Save Schedule'}
          </button>
        </div>

        <div className="space-y-3">
          {schedule.map((slot, i) => (
            <div key={slot.day} className={`border-2 rounded-xl p-4 transition-all ${slot.isAvailable ? 'border-blue-200 bg-blue-50' : 'border-gray-100 bg-gray-50'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 w-36">
                  <button
                    type="button"
                    onClick={() => toggleDay(i)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${slot.isAvailable ? 'bg-blue-700' : 'bg-gray-300'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${slot.isAvailable ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </button>
                  <span className="font-semibold text-gray-800 text-sm">{slot.day}</span>
                </div>

                {slot.isAvailable ? (
                  <div className="flex flex-wrap items-center gap-3 flex-1">
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">From</label>
                      <input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) => updateSlot(i, 'startTime', e.target.value)}
                        className="input-field w-28 py-1.5 text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">To</label>
                      <input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) => updateSlot(i, 'endTime', e.target.value)}
                        className="input-field w-28 py-1.5 text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">Slot (min)</label>
                      <select
                        value={slot.slotDuration}
                        onChange={(e) => updateSlot(i, 'slotDuration', Number(e.target.value))}
                        className="input-field w-20 py-1.5 text-sm"
                      >
                        {[15, 20, 30, 45, 60].map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    {/* Slot preview */}
                    <div className="text-xs text-blue-600 bg-white px-2 py-1 rounded-lg border border-blue-200">
                      {calculateSlotCount(slot.startTime, slot.endTime, slot.slotDuration)} slots/day
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-gray-400">Not available</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-xl text-sm text-blue-700">
          <p className="font-medium mb-1">Schedule Tips</p>
          <ul className="space-y-0.5 text-blue-600">
            <li>• Slot duration is the time allocated per patient</li>
            <li>• Patients can only book within your available hours</li>
            <li>• Changes take effect immediately for new bookings</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

function calculateSlotCount(start, end, duration) {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const totalMins = (eh * 60 + em) - (sh * 60 + sm);
  return Math.max(0, Math.floor(totalMins / duration));
}

export default DoctorSchedule;
