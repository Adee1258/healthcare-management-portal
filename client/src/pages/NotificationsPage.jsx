import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification, clearNotifications } from '../store/slices/notificationSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { useState } from 'react';
import { format } from 'date-fns';

const typeIcons = {
  appointment_booked: '📅',
  appointment_confirmed: '✅',
  appointment_cancelled: '❌',
  appointment_completed: '🎉',
  appointment_reminder: '⏰',
  doctor_approved: '✅',
  doctor_rejected: '❌',
  new_review: '⭐',
  medical_record_added: '📋',
  system: '🔔',
  message: '💬',
};

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { notifications, pagination, loading, unreadCount } = useSelector((s) => s.notifications);
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);

  useEffect(() => {
    dispatch(fetchNotifications({ page, limit: 15, unreadOnly: unreadOnly ? 'true' : undefined }));
  }, [page, unreadOnly, dispatch]);

  const handleMarkRead = (id) => dispatch(markNotificationRead(id));
  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsRead());
    dispatch(fetchNotifications({ page: 1, limit: 15 }));
  };
  const handleDelete = (id) => dispatch(deleteNotification(id));
  const handleClear = () => {
    dispatch(clearNotifications());
    dispatch(fetchNotifications({ page: 1, limit: 15 }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="btn-secondary text-sm">Mark All Read</button>
          )}
          <button onClick={handleClear} className="btn-danger text-sm">Clear Read</button>
        </div>
      </div>

      <div className="flex gap-2">
        {[false, true].map((v) => (
          <button key={String(v)} onClick={() => { setUnreadOnly(v); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${unreadOnly === v ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {v ? 'Unread Only' : 'All'}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : notifications.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">🔔</span>
          </div>
          <p className="text-gray-600 font-medium">No notifications</p>
          <p className="text-gray-400 text-sm mt-1">
            {unreadOnly ? 'No unread notifications' : "You're all caught up!"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`card transition-all ${!notif.isRead ? 'bg-blue-50 border-blue-100' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${!notif.isRead ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  {typeIcons[notif.type] || '🔔'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-sm font-semibold ${!notif.isRead ? 'text-blue-900' : 'text-gray-900'}`}>
                        {notif.title}
                        {!notif.isRead && <span className="ml-2 w-2 h-2 bg-blue-600 rounded-full inline-block" />}
                      </p>
                      <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{notif.message}</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      {!notif.isRead && (
                        <button onClick={() => handleMarkRead(notif._id)} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded-lg hover:bg-blue-100" title="Mark as read">
                          ✓
                        </button>
                      )}
                      <button onClick={() => handleDelete(notif._id)} className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50" title="Delete">
                        ✕
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <p className="text-xs text-gray-400">{format(new Date(notif.createdAt), 'MMM d, yyyy h:mm a')}</p>
                    <span className={`badge text-xs ${notif.priority === 'high' ? 'badge-red' : notif.priority === 'low' ? 'badge-gray' : 'badge-blue'}`}>
                      {notif.priority}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
    </div>
  );
};

export default NotificationsPage;
