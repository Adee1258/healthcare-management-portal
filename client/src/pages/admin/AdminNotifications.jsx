import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { broadcastNotification } from '../../store/slices/notificationSlice';

const AdminNotifications = () => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ title: '', message: '', targetRole: '', priority: 'normal' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await dispatch(broadcastNotification(form));
    if (result.meta.requestStatus === 'fulfilled') {
      setSent(true);
      setForm({ title: '', message: '', targetRole: '', priority: 'normal' });
      setTimeout(() => setSent(false), 3000);
    }
    setLoading(false);
  };

  const templates = [
    { title: 'System Maintenance', message: 'The system will undergo maintenance on Saturday from 2-4 AM UTC. Services may be temporarily unavailable.', targetRole: '' },
    { title: 'New Feature Available', message: 'We have launched a new feature to improve your experience. Log in to explore what\'s new!', targetRole: '' },
    { title: 'Reminder for Doctors', message: 'Please ensure your availability schedule is up-to-date so patients can book appointments accurately.', targetRole: 'doctor' },
    { title: 'Health Reminder for Patients', message: 'Regular checkups are important for your health. Schedule your next appointment today!', targetRole: 'patient' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">Broadcast Notifications</h1>
        <p className="text-gray-500 mt-1">Send announcements to all users or specific roles</p>
      </div>

      {sent && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-800 font-medium">
          ✅ Notification broadcast successfully!
        </div>
      )}

      {/* Templates */}
      <div className="card">
        <h2 className="section-title mb-4">Quick Templates</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {templates.map((t) => (
            <button
              key={t.title}
              onClick={() => setForm((p) => ({ ...p, title: t.title, message: t.message, targetRole: t.targetRole }))}
              className="text-left p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all"
            >
              <p className="font-semibold text-sm text-gray-900">{t.title}</p>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{t.message}</p>
              {t.targetRole && <span className="badge badge-blue mt-2 text-xs capitalize">{t.targetRole}s only</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Compose */}
      <form onSubmit={handleSend} className="card space-y-4">
        <h2 className="section-title">Compose Notification</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
            <select value={form.targetRole} onChange={(e) => setForm((p) => ({ ...p, targetRole: e.target.value }))} className="input-field">
              <option value="">All Users</option>
              <option value="patient">Patients Only</option>
              <option value="doctor">Doctors Only</option>
              <option value="admin">Admins Only</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))} className="input-field">
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            required
            className="input-field"
            placeholder="Notification title..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
          <textarea
            value={form.message}
            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            required
            maxLength={1000}
            rows={5}
            className="input-field resize-none"
            placeholder="Write your notification message here..."
          />
          <p className="text-xs text-gray-400 mt-1">{form.message.length}/1000 characters</p>
        </div>

        {/* Preview */}
        {(form.title || form.message) && (
          <div className="border border-blue-200 rounded-xl p-4 bg-blue-50">
            <p className="text-xs font-semibold text-blue-600 mb-2 uppercase tracking-wider">Preview</p>
            <div className="bg-white rounded-lg p-3 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">{form.title || 'Notification Title'}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{form.message || 'Your message here...'}</p>
                  <p className="text-xs text-gray-400 mt-1">Just now • {form.targetRole || 'All users'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <button type="submit" disabled={loading || !form.title || !form.message} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending...</>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Broadcast Notification
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default AdminNotifications;
