import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

import Login          from './pages/Login';
import Register       from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';  // ✅ from its own file
import ResetPassword  from './pages/ResetPassword';        // ✅ from its own file
import Dashboard      from './pages/Dashboard';
import Profile        from './pages/Profile';
import UserManagement from './pages/UserManagement';
import Students       from './pages/Students';
import Roles          from './pages/Roles';
import Unauthorized   from './pages/Unauthorized';

import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* PUBLIC ROUTES */}
          <Route path="/login"           element={<Login />} />
          <Route path="/register"        element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password"  element={<ResetPassword />} />
          <Route path="/unauthorized"    element={<Unauthorized />} />

          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* PROTECTED: all logged-in users */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED: Admin + Manager */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED: Admin only */}
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED: Admin + Instructor */}
          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={['admin', 'instructor']}>
                <Students />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED: Admin only */}
          <Route
            path="/roles"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Roles />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;