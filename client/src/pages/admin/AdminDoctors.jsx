import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllDoctorsAdmin, updateDoctorApproval } from '../../store/slices/doctorSlice';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import StarRating from '../../components/common/StarRating';
import { format } from 'date-fns';

const AdminDoctors = () => {
  const dispatch = useDispatch();
  const { adminDoctors, adminPagination, loading } = useSelector((s) => s.doctors);
  const [filters, setFilters] = useState({ status: 'pending', page: 1, limit: 15 });
  const [approvalModal, setApprovalModal] = useState({ open: false, doctor: null, action: '' });
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchAllDoctorsAdmin(params));
  }, [filters, dispatch]);

  const handleApprovalAction = (doctor, action) => {
    setApprovalModal({ open: true, doctor, action });
    setRejectionReason('');
  };

  const handleConfirmApproval = async () => {
    const { doctor, action } = approvalModal;
    await dispatch(updateDoctorApproval({
      id: doctor._id,
      data: { status: action, rejectionReason: action === 'rejected' ? rejectionReason : undefined },
    }));
    setApprovalModal({ open: false, doctor: null, action: '' });
    dispatch(fetchAllDoctorsAdmin({ ...filters }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Doctor Management</h1>
        <p className="text-gray-500 mt-1">Review and approve doctor registrations</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[{ v: 'pending', l: 'Pending Review' }, { v: 'approved', l: 'Approved' }, { v: 'rejected', l: 'Rejected' }, { v: '', l: 'All' }].map(({ v, l }) => (
          <button key={v} onClick={() => setFilters((p) => ({ ...p, status: v, page: 1 }))}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filters.status === v ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : adminDoctors.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600">No doctors found for this filter</p>
        </div>
      ) : (
        <div className="space-y-3">
          {adminDoctors.map((doc) => (
            <div key={doc._id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-12 h-12 bg-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-gray-900">Dr. {doc.user?.firstName} {doc.user?.lastName}</p>
                      <StatusBadge status={doc.approvalStatus} />
                    </div>
                    <p className="text-blue-700 text-sm font-medium">{doc.specialization}</p>
                    <p className="text-gray-500 text-sm">{doc.user?.email} • {doc.user?.phone}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                      <span>License: {doc.licenseNumber}</span>
                      <span>Experience: {doc.experience} yrs</span>
                      <span>Fee: ${doc.consultationFee}</span>
                      {doc.hospital && <span>Hospital: {doc.hospital}</span>}
                      {doc.address?.city && <span>{doc.address.city}, {doc.address.state}</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <StarRating rating={doc.averageRating} size="sm" />
                      <span className="text-xs text-gray-500">({doc.totalReviews} reviews)</span>
                    </div>
                    {doc.bio && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{doc.bio}</p>}
                    <p className="text-xs text-gray-400 mt-1">Registered: {format(new Date(doc.user?.createdAt || doc.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {doc.approvalStatus === 'pending' && (
                    <>
                      <button onClick={() => handleApprovalAction(doc, 'approved')} className="btn-success text-sm">Approve</button>
                      <button onClick={() => handleApprovalAction(doc, 'rejected')} className="btn-danger text-sm">Reject</button>
                    </>
                  )}
                  {doc.approvalStatus === 'approved' && (
                    <button onClick={() => handleApprovalAction(doc, 'rejected')} className="btn-danger text-sm">Revoke</button>
                  )}
                  {doc.approvalStatus === 'rejected' && (
                    <button onClick={() => handleApprovalAction(doc, 'approved')} className="btn-success text-sm">Re-approve</button>
                  )}
                </div>
              </div>

              {doc.approvalStatus === 'rejected' && doc.rejectionReason && (
                <div className="mt-3 p-3 bg-red-50 rounded-lg text-sm text-red-700">
                  Rejection reason: {doc.rejectionReason}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Pagination pagination={adminPagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />

      <Modal
        isOpen={approvalModal.open}
        onClose={() => setApprovalModal({ open: false, doctor: null, action: '' })}
        title={approvalModal.action === 'approved' ? 'Approve Doctor' : 'Reject Doctor'}
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setApprovalModal({ open: false, doctor: null, action: '' })} className="btn-secondary">Cancel</button>
            <button
              onClick={handleConfirmApproval}
              className={approvalModal.action === 'approved' ? 'btn-success' : 'btn-danger'}
            >
              {approvalModal.action === 'approved' ? 'Approve' : 'Reject'}
            </button>
          </div>
        }
      >
        {approvalModal.doctor && (
          <div className="space-y-4">
            <p className="text-gray-600">
              {approvalModal.action === 'approved'
                ? `Approve Dr. ${approvalModal.doctor.user?.firstName} ${approvalModal.doctor.user?.lastName}? They will be notified and can start receiving appointments.`
                : `Reject Dr. ${approvalModal.doctor.user?.firstName} ${approvalModal.doctor.user?.lastName}? They will be notified.`
              }
            </p>
            {approvalModal.action === 'rejected' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rejection Reason</label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Provide a reason for rejection..."
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDoctors;
