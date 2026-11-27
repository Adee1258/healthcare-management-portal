import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAPI } from '../../services/api';
import { toast } from 'react-toastify';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', isActive: '', search: '', page: 1, limit: 15 });
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null });
  const { user: currentUser } = useSelector((s) => s.auth);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
      const res = await userAPI.getAll(params);
      setUsers(res.data.data);
      setPagination(res.data.pagination);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadUsers(); }, [filters]);

  const handleToggleStatus = async (id) => {
    try {
      const res = await userAPI.toggleStatus(id);
      toast.success(res.data.message);
      loadUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      await userAPI.delete(deleteModal.user._id);
      toast.success('User deleted');
      setDeleteModal({ open: false, user: null });
      loadUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const roleColors = { admin: 'bg-purple-100 text-purple-700', doctor: 'bg-blue-100 text-blue-700', patient: 'bg-green-100 text-green-700' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">User Management</h1>
        <p className="text-gray-500 mt-1">{pagination?.total || 0} registered users</p>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
          className="input-field flex-1 min-w-48"
        />
        <select value={filters.role} onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value, page: 1 }))} className="input-field w-36">
          <option value="">All Roles</option>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
          <option value="admin">Admin</option>
        </select>
        <select value={filters.isActive} onChange={(e) => setFilters((p) => ({ ...p, isActive: e.target.value, page: 1 }))} className="input-field w-36">
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : users.length === 0 ? (
        <div className="card text-center py-12"><p className="text-gray-600">No users found</p></div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              {['User','Email','Role','Status','Joined','Actions'].map((h) => (
                <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </div>
                      <span className="font-medium text-gray-900">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`badge ${roleColors[u.role] || 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge ${u.isActive ? 'badge-green' : 'badge-gray'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1.5">
                      {u._id !== currentUser?._id && (
                        <>
                          <button
                            onClick={() => handleToggleStatus(u._id)}
                            className={`text-xs px-2 py-1 rounded-lg font-medium ${u.isActive ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          {u.role !== 'admin' && (
                            <button onClick={() => setDeleteModal({ open: true, user: u })} className="text-xs px-2 py-1 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 font-medium">
                              Delete
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && (
        <div className="flex justify-end">
          <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />
        </div>
      )}

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, user: null })} title="Delete User"
        footer={
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteModal({ open: false, user: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} className="btn-danger">Delete User</button>
          </div>
        }
      >
        <p className="text-gray-600">Delete <strong>{deleteModal.user?.firstName} {deleteModal.user?.lastName}</strong>? This will also remove their associated profile and cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default AdminUsers;
