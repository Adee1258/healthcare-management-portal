import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, changePassword } from '../../store/slices/authSlice';
import { userAPI, authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const PatientProfile = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [activeTab, setActiveTab] = useState('personal');
  const [basicForm, setBasicForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [healthForm, setHealthForm] = useState({
    dateOfBirth: '', gender: '', bloodGroup: '', height: '', weight: '',
    address: { street: '', city: '', state: '', zipCode: '', country: 'USA' },
    emergencyContact: { name: '', relationship: '', phone: '' },
    chronicConditions: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [healthLoading, setHealthLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setBasicForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '' });
    }
    loadHealthProfile();
  }, [user]);

  const loadHealthProfile = async () => {
    try {
      const res = await userAPI.getPatientProfile();
      const p = res.data.data;
      setHealthForm({
        dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '',
        gender: p.gender || '',
        bloodGroup: p.bloodGroup || '',
        height: p.height || '',
        weight: p.weight || '',
        address: p.address || { street: '', city: '', state: '', zipCode: '', country: 'USA' },
        emergencyContact: p.emergencyContact || { name: '', relationship: '', phone: '' },
        chronicConditions: p.chronicConditions?.join(', ') || '',
      });
    } catch {}
  };

  const handleBasicSave = async (e) => {
    e.preventDefault();
    dispatch(updateProfile(basicForm));
  };

  const handleHealthSave = async (e) => {
    e.preventDefault();
    setHealthLoading(true);
    try {
      await userAPI.updatePatientProfile({
        ...healthForm,
        chronicConditions: healthForm.chronicConditions.split(',').map((s) => s.trim()).filter(Boolean),
      });
      toast.success('Health profile updated');
    } catch {
      toast.error('Failed to update');
    }
    setHealthLoading(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to change password');
    }
    setPwLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="text-gray-500 mt-1">Manage your personal and health information</p>
      </div>

      {/* Profile header */}
      <div className="card flex items-center gap-5">
        <div className="w-20 h-20 bg-blue-700 rounded-2xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user?.firstName} {user?.lastName}</h2>
          <p className="text-gray-500">{user?.email}</p>
          <span className="badge badge-blue mt-1">Patient</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1">
          {['personal', 'health', 'security'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${
                activeTab === tab ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'personal' && (
        <form onSubmit={handleBasicSave} className="card space-y-4">
          <h2 className="section-title">Personal Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input value={basicForm.firstName} onChange={(e) => setBasicForm((p) => ({ ...p, firstName: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input value={basicForm.lastName} onChange={(e) => setBasicForm((p) => ({ ...p, lastName: e.target.value }))} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input value={user?.email} disabled className="input-field bg-gray-50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input value={basicForm.phone} onChange={(e) => setBasicForm((p) => ({ ...p, phone: e.target.value }))} className="input-field" placeholder="555-0100" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {activeTab === 'health' && (
        <form onSubmit={handleHealthSave} className="card space-y-4">
          <h2 className="section-title">Health Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input type="date" value={healthForm.dateOfBirth} onChange={(e) => setHealthForm((p) => ({ ...p, dateOfBirth: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select value={healthForm.gender} onChange={(e) => setHealthForm((p) => ({ ...p, gender: e.target.value }))} className="input-field">
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select value={healthForm.bloodGroup} onChange={(e) => setHealthForm((p) => ({ ...p, bloodGroup: e.target.value }))} className="input-field">
                <option value="">Select</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
              <input type="number" value={healthForm.height} onChange={(e) => setHealthForm((p) => ({ ...p, height: e.target.value }))} className="input-field" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
              <input type="number" value={healthForm.weight} onChange={(e) => setHealthForm((p) => ({ ...p, weight: e.target.value }))} className="input-field" min="0" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Chronic Conditions (comma-separated)</label>
            <input value={healthForm.chronicConditions} onChange={(e) => setHealthForm((p) => ({ ...p, chronicConditions: e.target.value }))} className="input-field" placeholder="e.g., Hypertension, Diabetes" />
          </div>

          <h3 className="font-semibold text-gray-800 pt-2">Emergency Contact</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input value={healthForm.emergencyContact.name} onChange={(e) => setHealthForm((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, name: e.target.value } }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Relationship</label>
              <input value={healthForm.emergencyContact.relationship} onChange={(e) => setHealthForm((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, relationship: e.target.value } }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input value={healthForm.emergencyContact.phone} onChange={(e) => setHealthForm((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, phone: e.target.value } }))} className="input-field" />
            </div>
          </div>

          <button type="submit" disabled={healthLoading} className="btn-primary">
            {healthLoading ? 'Saving...' : 'Save Health Profile'}
          </button>
        </form>
      )}

      {activeTab === 'security' && (
        <form onSubmit={handlePasswordChange} className="card space-y-4">
          <h2 className="section-title">Change Password</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input type="password" value={pwForm.newPassword} onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))} className="input-field" minLength={6} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input type="password" value={pwForm.confirm} onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))} className="input-field" required />
          </div>
          <button type="submit" disabled={pwLoading} className="btn-primary">
            {pwLoading ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default PatientProfile;
