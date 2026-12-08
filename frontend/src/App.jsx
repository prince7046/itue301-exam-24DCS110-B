import React, { Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

// Lazy-load DoctorPanel so its bundle chunk loads only when visiting /doctor
const DoctorPanel = React.lazy(() => import('./pages/DoctorPanel'));

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <main className="main-container">
                  <BookAppointmentPage />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute>
                <main className="main-container">
                  <MyAppointmentsPage />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <main className="main-container">
                  <Suspense
                    fallback={
                      <div className="surface-card loading-box">
                        <div className="spinner" />
                        <p>Loading doctor tools...</p>
                      </div>
                    }
                  >
                    <DoctorPanel />
                  </Suspense>
                </main>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </MotionConfig>
  );
};

export default App;
