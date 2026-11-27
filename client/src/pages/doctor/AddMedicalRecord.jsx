import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createMedicalRecord } from '../../store/slices/medicalRecordSlice';
import { appointmentAPI } from '../../services/api';

const AddMedicalRecord = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { loading } = useSelector((s) => s.medicalRecords);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    patientId: '', appointmentId: '', recordType: 'consultation',
    title: '', description: '', diagnosis: '', symptoms: '', treatment: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
    vitalSigns: { bloodPressure: '', heartRate: '', temperature: '', weight: '', oxygenSaturation: '' },
    followUpInstructions: '', nextVisitDate: '',
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const res = await appointmentAPI.getAll({ status: 'completed', limit: 100 });
      const unique = {};
      res.data.data?.forEach((a) => {
        if (a.patient?._id && !unique[a.patient._id]) {
          unique[a.patient._id] = { id: a.patient._id, name: `${a.patient.firstName} ${a.patient.lastName}`, apptId: a._id };
        }
      });
      setPatients(Object.values(unique));
    } catch {}
  };

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleVitalChange = (e) => setForm((p) => ({ ...p, vitalSigns: { ...p.vitalSigns, [e.target.name]: e.target.value } }));
  const handleMedChange = (i, e) => {
    const meds = [...form.medications];
    meds[i] = { ...meds[i], [e.target.name]: e.target.value };
    setForm((p) => ({ ...p, medications: meds }));
  };
  const addMed = () => setForm((p) => ({ ...p, medications: [...p.medications, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }] }));
  const removeMed = (i) => setForm((p) => ({ ...p, medications: p.medications.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      patientId: form.patientId,
      appointmentId: form.appointmentId || undefined,
      recordType: form.recordType,
      title: form.title,
      description: form.description,
      diagnosis: form.diagnosis ? form.diagnosis.split(',').map((s) => s.trim()).filter(Boolean) : [],
      symptoms: form.symptoms ? form.symptoms.split(',').map((s) => s.trim()).filter(Boolean) : [],
      treatment: form.treatment,
      medications: form.medications.filter((m) => m.name),
      vitalSigns: Object.keys(form.vitalSigns).some((k) => form.vitalSigns[k]) ? form.vitalSigns : undefined,
      followUpInstructions: form.followUpInstructions,
      nextVisitDate: form.nextVisitDate || undefined,
    };
    const result = await dispatch(createMedicalRecord(payload));
    if (result.meta.requestStatus === 'fulfilled') {
      navigate('/doctor/medical-records');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="page-title">Add Medical Record</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="card space-y-4">
          <h2 className="section-title">Basic Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
              <select name="patientId" value={form.patientId}
                onChange={(e) => {
                  const selected = patients.find((p) => p.id === e.target.value);
                  setForm((prev) => ({ ...prev, patientId: e.target.value, appointmentId: selected?.apptId || '' }));
                }}
                required className="input-field">
                <option value="">Select patient</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Record Type</label>
              <select name="recordType" value={form.recordType} onChange={handleChange} className="input-field">
                {['consultation', 'lab_result', 'prescription', 'imaging', 'surgery', 'vaccination', 'other'].map((t) => (
                  <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input name="title" value={form.title} onChange={handleChange} required className="input-field" placeholder="e.g., Annual Physical Examination" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input-field resize-none" placeholder="Detailed notes..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis (comma-separated)</label>
              <input name="diagnosis" value={form.diagnosis} onChange={handleChange} className="input-field" placeholder="e.g., Hypertension, Fatigue" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms (comma-separated)</label>
              <input name="symptoms" value={form.symptoms} onChange={handleChange} className="input-field" placeholder="e.g., headache, dizziness" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Plan</label>
            <textarea name="treatment" value={form.treatment} onChange={handleChange} rows={2} className="input-field resize-none" placeholder="Treatment plan and recommendations..." />
          </div>
        </div>

        {/* Vital Signs */}
        <div className="card space-y-4">
          <h2 className="section-title">Vital Signs</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { name: 'bloodPressure', label: 'Blood Pressure', placeholder: '120/80' },
              { name: 'heartRate', label: 'Heart Rate (bpm)', placeholder: '72' },
              { name: 'temperature', label: 'Temperature (°F)', placeholder: '98.6' },
              { name: 'weight', label: 'Weight (kg)', placeholder: '70' },
              { name: 'oxygenSaturation', label: 'O2 Saturation (%)', placeholder: '98' },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                <input name={f.name} value={form.vitalSigns[f.name]} onChange={handleVitalChange} className="input-field" placeholder={f.placeholder} />
              </div>
            ))}
          </div>
        </div>

        {/* Medications */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Medications</h2>
            <button type="button" onClick={addMed} className="btn-secondary text-sm py-1.5">+ Add</button>
          </div>
          {form.medications.map((med, i) => (
            <div key={i} className="border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Medication {i + 1}</span>
                {i > 0 && <button type="button" onClick={() => removeMed(i)} className="text-red-500 text-xs">Remove</button>}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><label className="block text-xs text-gray-500 mb-1">Name</label><input name="name" value={med.name} onChange={(e) => handleMedChange(i, e)} className="input-field" /></div>
                <div><label className="block text-xs text-gray-500 mb-1">Dosage</label><input name="dosage" value={med.dosage} onChange={(e) => handleMedChange(i, e)} className="input-field" placeholder="10mg" /></div>
                <div><label className="block text-xs text-gray-500 mb-1">Frequency</label><input name="frequency" value={med.frequency} onChange={(e) => handleMedChange(i, e)} className="input-field" placeholder="Once daily" /></div>
                <div><label className="block text-xs text-gray-500 mb-1">Duration</label><input name="duration" value={med.duration} onChange={(e) => handleMedChange(i, e)} className="input-field" placeholder="30 days" /></div>
              </div>
              <div><label className="block text-xs text-gray-500 mb-1">Instructions</label><input name="instructions" value={med.instructions} onChange={(e) => handleMedChange(i, e)} className="input-field" placeholder="Take with food" /></div>
            </div>
          ))}
        </div>

        {/* Follow-up */}
        <div className="card space-y-4">
          <h2 className="section-title">Follow-up</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Next Visit Date</label>
              <input type="date" name="nextVisitDate" value={form.nextVisitDate} onChange={handleChange} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Instructions</label>
            <textarea name="followUpInstructions" value={form.followUpInstructions} onChange={handleChange} rows={3} className="input-field resize-none" />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 btn-secondary py-3">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 btn-primary py-3">
            {loading ? 'Creating...' : 'Create Record'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicalRecord;
