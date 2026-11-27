import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMedicalRecords, deleteMedicalRecord } from '../../store/slices/medicalRecordSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';

const DoctorMedicalRecords = () => {
  const dispatch = useDispatch();
  const { records, pagination, loading } = useSelector((s) => s.medicalRecords);
  const [filters, setFilters] = useState({ page: 1, limit: 10, recordType: '' });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchMedicalRecords(params));
  }, [filters, dispatch]);

  const handleDelete = async () => {
    await dispatch(deleteMedicalRecord(deleteModal.id));
    setDeleteModal({ open: false, id: null });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Medical Records</h1>
          <p className="text-gray-500 mt-1">{pagination?.total || 0} records created</p>
        </div>
        <Link to="/doctor/medical-records/add" className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Record
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'consultation', 'lab_result', 'prescription', 'imaging'].map((type) => (
          <button key={type} onClick={() => setFilters((p) => ({ ...p, recordType: type, page: 1 }))}
            className={`px-4 py-1.5 rounded-full text-sm font-medium ${filters.recordType === type ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {type === '' ? 'All' : type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : records.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-600">No medical records found</p>
          <Link to="/doctor/medical-records/add" className="btn-primary mt-4 inline-block">Create First Record</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => (
            <div key={rec._id} className="card">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{rec.title}</p>
                    <p className="text-sm text-gray-500">{rec.patient?.firstName} {rec.patient?.lastName}</p>
                    <p className="text-xs text-gray-400">{format(new Date(rec.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                </div>
                <span className="badge badge-blue text-xs capitalize">{rec.recordType?.replace('_', ' ')}</span>
                <div className="flex gap-2">
                  <button onClick={() => setDeleteModal({ open: true, id: rec._id })} className="btn-danger text-xs py-1.5">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, id: null })} title="Delete Record"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteModal({ open: false, id: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} className="btn-danger">Delete</button>
          </div>
        }
      >
        <p className="text-gray-600">Are you sure you want to delete this medical record? This cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default DoctorMedicalRecords;
