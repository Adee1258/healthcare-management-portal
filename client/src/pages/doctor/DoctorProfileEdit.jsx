import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctorByUserId, updateDoctorProfile } from '../../store/slices/doctorSlice';
import { updateProfile } from '../../store/slices/authSlice';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const SPECIALIZATIONS = ['Cardiology','Neurology','Pediatrics','Orthopedics','Dermatology','General Practice','Psychiatry','Oncology','Gynecology','Ophthalmology','ENT','Gastroenterology','Emergency Medicine'];

const DoctorProfileEdit = () => {
  const dispatch = useDispatch();
  const { user, loading: authLoading } = useSelector((s) => s.auth);
  const { myProfile, loading } = useSelector((s) => s.doctors);
  const [activeTab, setActiveTab] = useState('basic');
  const [basicForm, setBasicForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    specialization: '', bio: '', consultationFee: '', experience: '',
    hospital: '', isAcceptingPatients: true,
    address: { city: '', state: '', country: 'USA' },
    languages: '',
  });

  useEffect(() => {
    if (user?._id) dispatch(fetchDoctorByUserId(user._id));
  }, [user, dispatch]);

  useEffect(() => {
    if (user) setBasicForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '' });
    if (myProfile) {
      setProfileForm({
        specialization: myProfile.specialization || '',
        bio: myProfile.bio || '',
        consultationFee: myProfile.consultationFee || '',
        experience: myProfile.experience || '',
        hospital: myProfile.hospital || '',
        isAcceptingPatients: myProfile.isAcceptingPatients !== false,
        address: myProfile.address || { city: '', state: '', country: 'USA' },
        languages: myProfile.languages?.join(', ') || '',
      });
    }
  }, [user, myProfile]);

  const handleBasicSave = (e) => {
    e.preventDefault();
    dispatch(updateProfile(basicForm));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!myProfile?._id) {
      toast.error('Profile not loaded yet, please wait');
      return;
    }
    dispatch(updateDoctorProfile({
      id: myProfile._id,
      data: {
        ...profileForm,
        consultationFee: Number(profileForm.consultationFee),
        experience: Number(profileForm.experience),
        languages: profileForm.languages.split(',').map((l) => l.trim()).filter(Boolean),
      },
    }));
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
    setPwLoading(false);
  };

  if (loading && !myProfile) return <LoadingSpinner text="Loading profile..." />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="text-gray-500 mt-1">Manage your professional information</p>
      </div>

      {/* Profile header */}
      <div className="card flex items-center gap-5">
        <div className="w-20 h-20 bg-blue-700 rounded-2xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Dr. {user?.firstName} {user?.lastName}</h2>
          <p className="text-blue-700">{myProfile?.specialization}</p>
          <p className="text-gray-500 text-sm">{myProfile?.hospital}</p>
          <div className="flex gap-2 mt-2">
            <span className={`badge ${myProfile?.approvalStatus === 'approved' ? 'badge-green' : myProfile?.approvalStatus === 'rejected' ? 'badge-red' : 'badge-yellow'}`}>
              {myProfile?.approvalStatus || 'pending'}
            </span>
            {myProfile?.isAcceptingPatients && <span className="badge badge-blue">Accepting Patients</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1">
          {['basic', 'professional', 'settings'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${activeTab === tab ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'basic' && (
        <form onSubmit={handleBasicSave} className="card space-y-4">
          <h2 className="section-title">Basic Information</h2>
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
            <input value={basicForm.phone} onChange={(e) => setBasicForm((p) => ({ ...p, phone: e.target.value }))} className="input-field" />
          </div>
          <button type="submit" disabled={authLoading} className="btn-primary">{authLoading ? 'Saving...' : 'Save'}</button>
        </form>
      )}

      {activeTab === 'professional' && (
        <form onSubmit={handleProfileSave} className="card space-y-4">
          <h2 className="section-title">Professional Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <select value={profileForm.specialization} onChange={(e) => setProfileForm((p) => ({ ...p, specialization: e.target.value }))} className="input-field">
                {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
              <input type="number" value={profileForm.experience} onChange={(e) => setProfileForm((p) => ({ ...p, experience: e.target.value }))} className="input-field" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee ($)</label>
              <input type="number" value={profileForm.consultationFee} onChange={(e) => setProfileForm((p) => ({ ...p, consultationFee: e.target.value }))} className="input-field" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hospital/Clinic</label>
              <input value={profileForm.hospital} onChange={(e) => setProfileForm((p) => ({ ...p, hospital: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input value={profileForm.address.city} onChange={(e) => setProfileForm((p) => ({ ...p, address: { ...p.address, city: e.target.value } }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input value={profileForm.address.state} onChange={(e) => setProfileForm((p) => ({ ...p, address: { ...p.address, state: e.target.value } }))} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Languages (comma-separated)</label>
            <input value={profileForm.languages} onChange={(e) => setProfileForm((p) => ({ ...p, languages: e.target.value }))} className="input-field" placeholder="English, Spanish" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea value={profileForm.bio} onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))} rows={4} className="input-field resize-none" placeholder="Tell patients about yourself..." />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="accepting" checked={profileForm.isAcceptingPatients}
              onChange={(e) => setProfileForm((p) => ({ ...p, isAcceptingPatients: e.target.checked }))}
              className="w-4 h-4 accent-blue-700" />
            <label htmlFor="accepting" className="text-sm font-medium text-gray-700">Currently accepting new patients</label>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Professional Details'}</button>
        </form>
      )}

      {activeTab === 'settings' && (
        <form onSubmit={handlePasswordChange} className="card space-y-4">
          <h2 className="section-title">Change Password</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input type="password" value={pwForm.currentPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="input-field" required placeholder="••••••••" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input type="password" value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              className="input-field" required minLength={6} placeholder="Min 6 characters" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input type="password" value={pwForm.confirm}
              onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
              className="input-field" required placeholder="Re-enter new password" />
            {pwForm.confirm && pwForm.newPassword !== pwForm.confirm && (
              <p className="text-rose-500 text-xs mt-1">Passwords do not match</p>
            )}
          </div>
          <button type="submit" disabled={pwLoading} className="btn-primary">
            {pwLoading ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default DoctorProfileEdit;
