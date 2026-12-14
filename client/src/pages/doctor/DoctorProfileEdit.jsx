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
  const [basicForm, setBasicForm] = useState({ firstName: '', lastName: '', phone: '', avatar: '', avatarPreview: '' });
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
    if (user) setBasicForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '', avatar: '', avatarPreview: '' });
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
    const payload = { firstName: basicForm.firstName, lastName: basicForm.lastName, phone: basicForm.phone };
    if (basicForm.avatar) payload.avatar = basicForm.avatar;
    dispatch(updateProfile(payload));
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
        <div className="relative w-20 h-20 flex-shrink-0">
          <div className="w-20 h-20 rounded-2xl overflow-hidden"
            style={{ boxShadow: '0 4px 16px rgba(8,145,178,0.25)', border: '2px solid rgba(8,145,178,0.15)' }}>
            {user?.avatar
              ? <img src={user.avatar} alt={`${user?.firstName} ${user?.lastName}`} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-blue-700 flex items-center justify-center text-white font-bold text-2xl">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>}
          </div>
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

          {/* Avatar upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 border-2 border-slate-200">
                {basicForm.avatarPreview || user?.avatar
                  ? <img src={basicForm.avatarPreview || user.avatar} alt="avatar" className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-blue-700 flex items-center justify-center text-white font-bold text-xl">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>}
              </div>
              <div>
                <label htmlFor="avatarInput"
                  className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Change Photo
                </label>
                <input id="avatarInput" type="file" accept="image/*" className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
                    const reader = new FileReader();
                    reader.onloadend = () => setBasicForm((p) => ({ ...p, avatar: reader.result, avatarPreview: reader.result }));
                    reader.readAsDataURL(file);
                  }} />
                <p className="text-xs text-slate-400 mt-1">JPG, PNG · Max 5MB</p>
              </div>
            </div>
          </div>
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
