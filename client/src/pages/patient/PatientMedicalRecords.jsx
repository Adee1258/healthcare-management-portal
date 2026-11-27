import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMedicalRecords, fetchRecordById, clearCurrentRecord } from '../../store/slices/medicalRecordSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';

const recordTypeColors = {
  consultation: 'bg-blue-100 text-blue-800',
  lab_result: 'bg-green-100 text-green-800',
  prescription: 'bg-purple-100 text-purple-800',
  imaging: 'bg-yellow-100 text-yellow-800',
  surgery: 'bg-red-100 text-red-800',
  vaccination: 'bg-teal-100 text-teal-800',
  other: 'bg-gray-100 text-gray-700',
};

const PatientMedicalRecords = () => {
  const dispatch = useDispatch();
  const { records, pagination, loading, currentRecord } = useSelector((s) => s.medicalRecords);
  const [filters, setFilters] = useState({ recordType: '', page: 1, limit: 10 });
  const [detailModal, setDetailModal] = useState(false);

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchMedicalRecords(params));
  }, [filters, dispatch]);

  const handleViewRecord = (id) => {
    dispatch(clearCurrentRecord());
    setDetailModal(true);
    dispatch(fetchRecordById(id));
  };

  const typeColor = (type) => recordTypeColors[type] || 'bg-gray-100 text-gray-700';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Medical Records</h1>
        <p className="text-gray-500 mt-1">{pagination?.total || 0} records on file</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['', 'consultation', 'lab_result', 'prescription', 'imaging', 'vaccination'].map((type) => (
          <button
            key={type}
            onClick={() => setFilters((p) => ({ ...p, recordType: type, page: 1 }))}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filters.recordType === type ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {type === '' ? 'All' : type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : records.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-600 font-medium">No medical records found</p>
          <p className="text-gray-400 text-sm mt-1">Your medical records will appear here after appointments</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => (
            <div key={rec._id} className="card hover:shadow-card-hover transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">{rec.title}</p>
                    <p className="text-sm text-gray-500">Dr. {rec.doctor?.firstName} {rec.doctor?.lastName} • {rec.doctorProfile?.specialization}</p>
                    {rec.diagnosis && (
                      <p className="text-xs text-gray-600 mt-1 truncate">Diagnosis: {Array.isArray(rec.diagnosis) ? rec.diagnosis.join(', ') : rec.diagnosis}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColor(rec.recordType)}`}>
                      {rec.recordType?.replace('_', ' ')}
                    </span>
                    <p className="text-xs text-gray-400 mt-1">{format(new Date(rec.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                  <button
                    onClick={() => handleViewRecord(rec._id)}
                    className="btn-secondary text-sm py-1.5"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />

      {/* Detail Modal */}
      <Modal isOpen={detailModal} onClose={() => setDetailModal(false)} title="Medical Record Details" size="lg">
        {currentRecord ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-gray-900">{currentRecord.title}</h3>
              <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColor(currentRecord.recordType)}`}>
                {currentRecord.recordType?.replace('_', ' ')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Doctor</p>
                <p className="font-semibold">Dr. {currentRecord.doctor?.firstName} {currentRecord.doctor?.lastName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Date</p>
                <p className="font-semibold">{format(new Date(currentRecord.createdAt), 'MMMM d, yyyy')}</p>
              </div>
            </div>

            {currentRecord.description && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{currentRecord.description}</p>
              </div>
            )}

            {currentRecord.diagnosis?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Diagnosis</p>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(currentRecord.diagnosis) ? currentRecord.diagnosis : [currentRecord.diagnosis]).map((d, i) => (
                    <span key={i} className="badge badge-blue">{d}</span>
                  ))}
                </div>
              </div>
            )}

            {currentRecord.medications?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Medications</p>
                <div className="space-y-2">
                  {currentRecord.medications.map((med, i) => (
                    <div key={i} className="bg-green-50 rounded-lg p-3 text-sm">
                      <p className="font-semibold text-gray-900">{med.name} - {med.dosage}</p>
                      <p className="text-gray-600">{med.frequency} • {med.duration}</p>
                      {med.instructions && <p className="text-gray-500 text-xs mt-0.5">{med.instructions}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentRecord.vitalSigns && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Vital Signs</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Blood Pressure', value: currentRecord.vitalSigns.bloodPressure, unit: 'mmHg' },
                    { label: 'Heart Rate', value: currentRecord.vitalSigns.heartRate, unit: 'bpm' },
                    { label: 'Temperature', value: currentRecord.vitalSigns.temperature, unit: '°F' },
                    { label: 'Weight', value: currentRecord.vitalSigns.weight, unit: 'kg' },
                    { label: 'O2 Saturation', value: currentRecord.vitalSigns.oxygenSaturation, unit: '%' },
                  ].filter((v) => v.value).map(({ label, value, unit }) => (
                    <div key={label} className="bg-blue-50 rounded-lg p-2 text-center">
                      <p className="text-xs text-gray-500">{label}</p>
                      <p className="font-bold text-blue-700">{value} <span className="text-xs font-normal">{unit}</span></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentRecord.treatment && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Treatment Plan</p>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{currentRecord.treatment}</p>
              </div>
            )}
          </div>
        ) : <LoadingSpinner />}
      </Modal>
    </div>
  );
};

export default PatientMedicalRecords;
