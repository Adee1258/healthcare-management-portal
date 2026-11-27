import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../store/slices/authSlice';

const SPECIALIZATIONS = [
  'Cardiology','Neurology','Pediatrics','Orthopedics','Dermatology',
  'General Practice','Psychiatry','Oncology','Gynecology','Ophthalmology',
  'ENT','Gastroenterology','Endocrinology','Nephrology','Pulmonology',
  'Rheumatology','Urology','Radiology','Anesthesiology','Emergency Medicine',
];

const perks = [
  { icon: '🩺', text: 'Access 50+ specialist doctors'  },
  { icon: '⚡', text: 'Book appointments instantly'    },
  { icon: '🔒', text: 'Secure medical records'         },
  { icon: '📧', text: 'Smart email & in-app reminders' },
];

const Register = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const { loading } = useSelector((s) => s.auth);
  const fileInputRef = useRef(null);

  const [step, setStep]           = useState(1);
  const [showPw, setShowPw]       = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [errors, setErrors]       = useState({});
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);

  const [formData, setFormData] = useState({
    firstName:'', lastName:'', email:'', password:'', confirmPassword:'', phone:'',
    role:'patient',
    specialization:'', licenseNumber:'', experience:'', consultationFee:'',
    dateOfBirth:'', gender:'',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, profilePic: 'Image must be under 5MB' }));
      return;
    }
    if (!file.type.startsWith('image/')) {
      setErrors((p) => ({ ...p, profilePic: 'Please select a valid image file' }));
      return;
    }
    setProfilePic(file);
    setErrors((p) => ({ ...p, profilePic: '' }));
    const reader = new FileReader();
    reader.onloadend = () => setProfilePicPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeProfilePic = () => {
    setProfilePic(null);
    setProfilePicPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validateStep1 = () => {
    const errs = {};
    if (!formData.firstName.trim()) errs.firstName = 'Required';
    if (!formData.lastName.trim())  errs.lastName  = 'Required';
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Valid email required';
    if (!formData.phone.trim()) errs.phone = 'Phone number is required';
    if (!formData.password || formData.password.length < 6) errs.password = 'Min 6 characters';
    if (!formData.confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => { if (validateStep1()) setStep(2); };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      role: formData.role,
    };

    // Attach profile pic as base64 avatar string
    if (profilePicPreview) {
      payload.avatar = profilePicPreview;
    }

    if (formData.role === 'doctor') {
      if (!formData.specialization || !formData.licenseNumber || !formData.experience || !formData.consultationFee) {
        setErrors({ specialization: 'All doctor fields required' }); return;
      }
      payload.specialization = formData.specialization;
      payload.licenseNumber = formData.licenseNumber;
      payload.experience = formData.experience;
      payload.consultationFee = formData.consultationFee;
    } else {
      if (formData.dateOfBirth) payload.dateOfBirth = formData.dateOfBirth;
      if (formData.gender) payload.gender = formData.gender;
    }

    const result = await dispatch(register(payload));
    if (result.meta.requestStatus === 'fulfilled') {
      navigate(result.payload.user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden">

      {/* ════════ LEFT PANEL ════════ */}
      <div className="hidden lg:flex lg:w-2/5 relative flex-col p-12 justify-between overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0c1a35 100%)' }}>

        {/* orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-15%] w-80 h-80 rounded-full animate-pulse-soft"
            style={{ background: 'rgba(6,182,212,0.15)', filter: 'blur(60px)' }} />
          <div className="absolute bottom-[-10%] left-[-10%] w-72 h-72 rounded-full animate-pulse-soft"
            style={{ background: 'rgba(124,58,237,0.18)', filter: 'blur(55px)', animationDelay: '2s' }} />
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)', backgroundSize: '44px 44px' }} />
        </div>

        <div className="relative z-10 animate-fade-up">
          <Link to="/login" className="inline-flex items-center gap-2 mb-10 text-slate-400 hover:text-white transition-colors text-sm font-medium group">
            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Login
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)', boxShadow: '0 0 28px rgba(99,102,241,0.5)' }}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-black text-lg tracking-tight leading-none">Healthcare</p>
              <p className="text-indigo-300 text-[10px] font-bold tracking-[0.18em] uppercase mt-0.5">Portal</p>
            </div>
          </div>

          <h1 className="text-5xl font-black leading-[1.1] tracking-tight mb-4">
            <span className="text-white">Join the</span><br />
            <span style={{ background:'linear-gradient(135deg,#a5b4fc 0%,#c084fc 50%,#67e8f9 100%)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
              Future of
            </span><br />
            <span className="text-white">Healthcare</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed mt-4 max-w-xs">
            Create your account and start managing your health with cutting-edge tools.
          </p>
        </div>

        <div className="relative z-10 space-y-2.5 animate-fade-up" style={{ animationDelay:'0.15s' }}>
          {perks.map((p) => (
            <div key={p.text}
              className="flex items-center gap-3 p-3.5 rounded-xl"
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', backdropFilter:'blur(8px)' }}>
              <span className="text-xl w-8 flex-shrink-0">{p.icon}</span>
              <span className="text-sm text-slate-300 font-medium">{p.text}</span>
              <svg className="w-4 h-4 text-indigo-400 ml-auto flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          ))}
        </div>

        {/* Deco */}
        <div className="absolute bottom-20 right-0 w-28 h-28 rounded-full border border-cyan-500/15 animate-float-slow pointer-events-none" />
        <div className="absolute top-1/3 right-8 w-3 h-3 rounded-full bg-indigo-400/40 animate-pulse-soft pointer-events-none" />
      </div>

      {/* ════════ RIGHT FORM PANEL ════════ */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto bg-white relative">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full pointer-events-none"
          style={{ background:'radial-gradient(circle,rgba(99,102,241,0.05) 0%,transparent 70%)', transform:'translate(30%,-30%)' }} />

        <div className="w-full max-w-[440px] relative z-10 animate-scale-in">

          {/* Mobile back */}
          <Link to="/login" className="lg:hidden inline-flex items-center gap-2 mb-6 text-slate-500 hover:text-indigo-600 transition-colors text-sm font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Login
          </Link>

          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create Account</h2>
            <p className="text-slate-500 mt-1 text-sm">Step {step} of 2</p>
          </div>

          {/* Progress */}
          <div className="flex gap-2 mb-6">
            {[1,2].map((s) => (
              <div key={s} className="flex-1 h-1.5 rounded-full overflow-hidden bg-slate-100">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: s <= step ? '100%' : '0%',
                    background: 'linear-gradient(90deg, #4f46e5, #7c3aed)',
                    boxShadow: s <= step ? '0 0 8px rgba(99,102,241,0.5)' : 'none',
                  }} />
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="space-y-4 animate-fade-up">

                {/* ── Profile Picture Upload ── */}
                <div>
                  <label className="label">Profile Picture <span className="text-slate-400 font-normal">(optional)</span></label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePicChange}
                    className="hidden"
                    id="profilePicInput"
                  />

                  {!profilePicPreview ? (
                    <label htmlFor="profilePicInput"
                      className="flex flex-col items-center justify-center gap-2 w-full py-6 rounded-2xl cursor-pointer transition-all duration-200 hover:scale-[1.01] hover:border-indigo-400"
                      style={{
                        background: 'linear-gradient(135deg,#f8f9ff,#faf5ff)',
                        border: '2px dashed #c7d2fe',
                      }}>
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg,#ede9fe,#e0e7ff)' }}>
                        <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-indigo-600">Click to upload photo</p>
                        <p className="text-xs text-slate-400 mt-0.5">JPG, PNG or GIF · Max 5MB</p>
                      </div>
                    </label>
                  ) : (
                    <div className="flex items-center gap-4 p-3 rounded-2xl"
                      style={{ background: 'linear-gradient(135deg,#f0f4ff,#faf5ff)', border: '1.5px solid #c7d2fe' }}>
                      <img src={profilePicPreview} alt="Profile preview"
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                        style={{ boxShadow: '0 4px 12px rgba(99,102,241,0.2)', border: '2px solid rgba(99,102,241,0.25)' }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-700 truncate">{profilePic?.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {profilePic
                            ? (profilePic.size / 1024 < 1024
                                ? `${(profilePic.size / 1024).toFixed(1)} KB`
                                : `${(profilePic.size / (1024 * 1024)).toFixed(1)} MB`)
                            : ''}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <label htmlFor="profilePicInput"
                            className="text-xs font-semibold text-indigo-600 cursor-pointer hover:text-indigo-700 transition-colors">
                            Change
                          </label>
                          <span className="text-slate-300 text-xs">·</span>
                          <button type="button" onClick={removeProfilePic}
                            className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors">
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg,#dcfce7,#d1fae5)' }}>
                        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                  )}

                  {errors.profilePic && <p className="text-rose-500 text-xs mt-1">{errors.profilePic}</p>}
                </div>

                {/* ── Role selector ── */}
                <div>
                  <label className="label">I am a</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { role:'patient', icon:'👤', desc:'Book & manage appointments'  },
                      { role:'doctor',  icon:'👨‍⚕️', desc:'Manage your medical practice' },
                    ].map(({ role, icon, desc }) => (
                      <button key={role} type="button"
                        onClick={() => setFormData((p) => ({ ...p, role }))}
                        className="relative p-4 rounded-xl text-left transition-all duration-200 group overflow-hidden"
                        style={{
                          background: formData.role === role ? 'linear-gradient(135deg,#f0f4ff,#faf5ff)' : 'white',
                          border: `2px solid ${formData.role === role ? '#6366f1' : '#e2e8f0'}`,
                          boxShadow: formData.role === role ? '0 4px 16px rgba(99,102,241,0.2)' : '0 1px 4px rgba(0,0,0,0.04)',
                        }}>
                        {formData.role === role && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                        <div className="text-2xl mb-2">{icon}</div>
                        <p className="font-bold text-slate-900 text-sm capitalize">{role}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-tight">{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* ── Name ── */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">First Name</label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="input-field" placeholder="John" />
                    {errors.firstName && <p className="text-rose-500 text-xs mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="input-field" placeholder="Doe" />
                    {errors.lastName && <p className="text-rose-500 text-xs mt-1">{errors.lastName}</p>}
                  </div>
                </div>

                {/* ── Email ── */}
                <div>
                  <label className="label">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" placeholder="you@example.com" />
                  {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email}</p>}
                </div>

                {/* ── Phone ── */}
                <div>
                  <label className="label">Phone Number</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input-field" placeholder="+1 555 000 0000" />
                  {errors.phone && <p className="text-rose-500 text-xs mt-1">{errors.phone}</p>}
                </div>

                {/* ── Password ── */}
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} name="password" value={formData.password}
                      onChange={handleChange} className="input-field pr-10" placeholder="Min 6 characters" />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d={showPw
                            ? 'M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
                            : 'M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'} />
                      </svg>
                    </button>
                  </div>
                  {errors.password && <p className="text-rose-500 text-xs mt-1">{errors.password}</p>}
                </div>

                {/* ── Confirm Password ── */}
                <div>
                  <label className="label">Confirm Password</label>
                  <div className="relative">
                    <input type={showConfirmPw ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword}
                      onChange={handleChange} className="input-field pr-10" placeholder="Re-enter your password" />
                    <button type="button" onClick={() => setShowConfirmPw(!showConfirmPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d={showConfirmPw
                            ? 'M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
                            : 'M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'} />
                      </svg>
                    </button>
                    {/* Match indicator */}
                    {formData.confirmPassword && (
                      <div className="absolute right-9 top-1/2 -translate-y-1/2">
                        {formData.password === formData.confirmPassword ? (
                          <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                      </div>
                    )}
                  </div>
                  {errors.confirmPassword && <p className="text-rose-500 text-xs mt-1">{errors.confirmPassword}</p>}
                </div>

                <button type="button" onClick={handleNext} className="w-full btn-primary py-3 mt-1">
                  Continue
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fade-up">
                {formData.role === 'doctor' ? (
                  <>
                    <div>
                      <label className="label">Specialization</label>
                      <select name="specialization" value={formData.specialization} onChange={handleChange} className="input-field">
                        <option value="">Select specialization</option>
                        {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label">License Number</label>
                        <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange}
                          className="input-field" placeholder="MD-XXXX-001" />
                      </div>
                      <div>
                        <label className="label">Years Experience</label>
                        <input type="number" name="experience" value={formData.experience} onChange={handleChange}
                          className="input-field" min="0" placeholder="5" />
                      </div>
                    </div>
                    <div>
                      <label className="label">Consultation Fee ($)</label>
                      <input type="number" name="consultationFee" value={formData.consultationFee} onChange={handleChange}
                        className="input-field" min="0" placeholder="150" />
                    </div>
                    {errors.specialization && <p className="text-rose-500 text-xs">{errors.specialization}</p>}
                    <div className="p-3.5 rounded-xl flex items-start gap-2.5 text-sm text-amber-700"
                      style={{ background:'#fffbeb', border:'1px solid #fde68a' }}>
                      <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Profile will be reviewed by an admin before you can receive appointments.
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label">Date of Birth</label>
                        <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className="input-field" />
                      </div>
                      <div>
                        <label className="label">Gender</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer_not_to_say">Prefer not to say</option>
                        </select>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl flex items-start gap-2.5 text-sm text-emerald-700"
                      style={{ background:'#ecfdf5', border:'1px solid #a7f3d0' }}>
                      <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      You can complete your medical profile from your dashboard after registration.
                    </div>
                  </>
                )}

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 btn-secondary py-3">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
                    </svg>
                    Back
                  </button>
                  <button type="submit" disabled={loading} className="flex-[2] btn-primary py-3">
                    {loading
                      ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating...</>
                      : <>🚀 Create Account</>}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-semibold hover:text-violet-600 transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
