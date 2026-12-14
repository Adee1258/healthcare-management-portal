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

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorMedicalRecords from './pages/doctor/DoctorMedicalRecords';
import DoctorProfileEdit from './pages/doctor/DoctorProfileEdit';
import DoctorSchedule from './pages/doctor/DoctorSchedule';
import AddMedicalRecord from './pages/doctor/AddMedicalRecord';
import AppointmentDetail from './pages/patient/AppointmentDetail';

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
    if (user.role === 'doctor') return '/doctor/dashboard';
    return '/login';
  };

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={getDefaultRoute()} />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to={getDefaultRoute()} />} />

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

      {/* Shared Routes */}
      <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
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
