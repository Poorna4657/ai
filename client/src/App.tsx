import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { OfflineSyncBanner } from './components/common/OfflineSyncBanner';
import { QuickRoleSwitcher } from './components/common/QuickRoleSwitcher';
import { LandingPage } from './components/landing/LandingPage';
import { PatientDashboard } from './components/patient/PatientDashboard';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { HospitalDashboard } from './components/hospital/HospitalDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './components/auth/AuthPages';

// Role-Based Router Wrapper Component
const RoleDashboardRouter: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-[#1565C0] text-sm font-semibold">
        Loading MediSetu AI session...
      </div>
    );
  }

  if (!user) {
    // Default to Patient Dashboard for demonstration if guest accesses /dashboard directly
    return <PatientDashboard />;
  }

  switch (user.role) {
    case 'DOCTOR':
      return <DoctorDashboard />;
    case 'HOSPITAL_STAFF':
      return <HospitalDashboard />;
    case 'ADMIN':
      return <AdminDashboard />;
    default:
      return <PatientDashboard />;
  }
};

export const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#172B4D] font-sans flex flex-col selection:bg-[#1565C0] selection:text-white">
      <OfflineSyncBanner />
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<RoleDashboardRouter />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Floating Demo Role Switcher */}
      <QuickRoleSwitcher />
    </div>
  );
};

export default App;
