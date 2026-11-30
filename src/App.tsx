import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import WarehouseMapPage from './pages/WarehouseMapPage';
import ShuttlePage from './pages/ShuttlePage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <WarehouseMapPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/shuttle"
            element={
              <ProtectedRoute>
                <Layout>
                  <ShuttlePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['admin', 'auditor']}>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['admin']}>
                  <Layout>
                    <UsersPage />
                  </Layout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
