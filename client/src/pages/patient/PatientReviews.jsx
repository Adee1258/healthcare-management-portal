import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { reviewAPI } from '../../services/api';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const PatientReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewAPI.getMyReviews();
      setReviews(res.data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadReviews(); }, []);

  const handleDelete = async () => {
    try {
      await reviewAPI.delete(deleteModal.id);
      toast.success('Review deleted');
      setDeleteModal({ open: false, id: null });
      loadReviews();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">My Reviews</h1>
        <p className="text-gray-500 mt-1">{reviews.length} reviews submitted</p>
      </div>

      {loading ? <LoadingSpinner /> : reviews.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <p className="text-gray-600 font-medium">No reviews yet</p>
          <p className="text-gray-400 text-sm mt-1">Complete an appointment to leave a review</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-blue-700 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                    {review.doctor?.firstName?.[0]}{review.doctor?.lastName?.[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">Dr. {review.doctor?.firstName} {review.doctor?.lastName}</p>
                    <p className="text-blue-700 text-sm">{review.doctorProfile?.specialization}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <StarRating rating={review.rating} size="sm" />
                      <span className="text-sm font-bold text-gray-700">{review.rating}/5</span>
                    </div>
                    {review.comment && (
                      <p className="text-gray-600 text-sm mt-2 leading-relaxed">{review.comment}</p>
                    )}
                    {review.appointment && (
                      <p className="text-xs text-gray-400 mt-2">
                        Visit on {format(new Date(review.appointment.date), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-xs text-gray-400">{format(new Date(review.createdAt), 'MMM d, yyyy')}</span>
                  <button
                    onClick={() => setDeleteModal({ open: true, id: review._id })}
                    className="text-red-500 hover:text-red-700 text-xs font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Category ratings */}
              {review.categories && Object.values(review.categories).some(Boolean) && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500 mb-2">Detailed Ratings</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(review.categories || {}).filter(([, v]) => v).map(([key, val]) => (
                      <div key={key} className="text-center">
                        <p className="text-xs text-gray-500 capitalize mb-1">{key.replace('_', ' ')}</p>
                        <StarRating rating={val} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, id: null })} title="Delete Review"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteModal({ open: false, id: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} className="btn-danger">Delete Review</button>
          </div>
        }
      >
        <p className="text-gray-600">Are you sure you want to delete this review? This cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default PatientReviews;
