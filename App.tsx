
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ClinicProvider } from './context/ClinicContext.tsx';
import Layout from './components/Layout/Layout.tsx';
import LoginPage from './components/Auth/LoginPage.tsx';
import ScheduleView from './components/Schedule/ScheduleView.tsx';
import WeekDetailedView from './components/Schedule/WeekDetailedView.tsx';
import ReportsView from './components/Reports/ReportsView.tsx';
import SettingsView from './components/Settings/SettingsView.tsx';
import { UserRole } from './types.ts';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: UserRole[] }> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-cheer-yellow/10">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cheer-orange"></div>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ClinicProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <ScheduleView />
              </ProtectedRoute>
            } />

            <Route path="/week" element={
              <ProtectedRoute>
                <WeekDetailedView />
              </ProtectedRoute>
            } />

            <Route path="/reports" element={
              <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.STAFF]}>
                <ReportsView />
              </ProtectedRoute>
            } />

            <Route path="/settings" element={
              <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                <SettingsView />
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ClinicProvider>
    </AuthProvider>
  );
};

export default App;
