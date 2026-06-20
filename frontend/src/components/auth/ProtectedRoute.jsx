// ============================================================
// components/auth/ProtectedRoute.jsx — Route Guard
// ============================================================
// WHAT IS A PROTECTED ROUTE?
// It's a "gatekeeper" for React pages. Before rendering a page,
// it checks: "Are you logged in? Do you have the right role?"
//
// Example analogy:
//   - Not logged in → redirect to /login (security door)
//   - Logged in but wrong role → redirect to /unauthorized (wrong floor)
//   - Logged in + correct role → show the page ✅
//
// HOW REACT ROUTER WORKS:
//   <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
//   This wraps Dashboard inside our guard component.
// ============================================================

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation(); // remember where they were trying to go

  // While checking auth status → show spinner
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  // Not logged in → redirect to login, remember intended page
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but role not allowed → show unauthorized page
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // ✅ All checks pass → render the actual page
  return children;
};

export default ProtectedRoute;