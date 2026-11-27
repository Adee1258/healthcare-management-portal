import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from './store/slices/authSlice';
import { fetchUnreadCount } from './store/slices/notificationSlice';

// Layouts
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Patient Pages
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorSearch from './pages/patient/DoctorSearch';
import DoctorProfile from './pages/patient/DoctorProfile';
import BookAppointment from './pages/patient/BookAppointment';
import PatientAppointments from './pages/patient/PatientAppointments';
import AppointmentDetail from './pages/patient/AppointmentDetail';
import PatientMedicalRecords from './pages/patient/PatientMedicalRecords';
import PatientReviews from './pages/patient/PatientReviews';
import PatientProfile from './pages/patient/PatientProfile';

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorMedicalRecords from './pages/doctor/DoctorMedicalRecords';
import DoctorProfileEdit from './pages/doctor/DoctorProfileEdit';
import DoctorSchedule from './pages/doctor/DoctorSchedule';
import AddMedicalRecord from './pages/doctor/AddMedicalRecord';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminProfile from './pages/admin/AdminProfile';

// Common
import NotificationsPage from './pages/NotificationsPage';
import NotFound from './pages/NotFound';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getMe());
      dispatch(fetchUnreadCount());
    }
  }, [isAuthenticated, dispatch]);

  // Poll unread count
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      dispatch(fetchUnreadCount());
    }, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated, dispatch]);

  const getDefaultRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin': return '/admin/dashboard';
      case 'doctor': return '/doctor/dashboard';
      case 'patient': return '/patient/dashboard';
      default: return '/login';
    }
  };

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={getDefaultRoute()} />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to={getDefaultRoute()} />} />

      {/* Patient Routes */}
      <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
        <Route element={<MainLayout />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/doctors" element={<DoctorSearch />} />
          <Route path="/patient/doctors/:id" element={<DoctorProfile />} />
          <Route path="/patient/doctors/:id/book" element={<BookAppointment />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/appointments/:id" element={<AppointmentDetail />} />
          <Route path="/patient/medical-records" element={<PatientMedicalRecords />} />
          <Route path="/patient/reviews" element={<PatientReviews />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
        </Route>
      </Route>

      {/* Doctor Routes */}
      <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
        <Route element={<MainLayout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/appointments/:id" element={<AppointmentDetail />} />
          <Route path="/doctor/medical-records" element={<DoctorMedicalRecords />} />
          <Route path="/doctor/medical-records/add" element={<AddMedicalRecord />} />
          <Route path="/doctor/profile" element={<DoctorProfileEdit />} />
          <Route path="/doctor/schedule" element={<DoctorSchedule />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<MainLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/notifications" element={<AdminNotifications />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
        </Route>
      </Route>

      {/* Shared Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']} />}>
        <Route element={<MainLayout />}>
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      {/* Redirects */}
      <Route path="/" element={<Navigate to={isAuthenticated ? getDefaultRoute() : '/login'} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
