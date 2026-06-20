// ============================================================
// context/AuthContext.js — Global Authentication State
// ============================================================
// WHAT IS CONTEXT?
// Imagine a "whiteboard" visible to ALL components in your app.
// Instead of passing user info from parent → child → grandchild
// (called "prop drilling"), Context lets any component read
// the whiteboard directly.
//
// This context stores: user info, token, login/logout functions
// Any component that needs to know "who is logged in?" just
// reads from this context.
// ============================================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, userAPI } from '../services/api';

// Step 1: Create the whiteboard
const AuthContext = createContext(null);

// Step 2: Create the Provider — wraps the whole app
export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);   // current user object
  const [loading, setLoading] = useState(true);   // initial auth check in progress

  // On app load: check if a token exists in localStorage
  // If yes → fetch profile to verify it's still valid
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      const saved = localStorage.getItem('user');
      if (token && saved) {
        try {
          // Verify token is still valid by calling /profile
          const res = await userAPI.getProfile();
          setUser(res.data.data);
        } catch {
          // Token expired or invalid → clear storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  // LOGIN: call API, save token + user, update state
  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token, user: userData } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData; // return so caller can redirect based on role
  }, []);

  // LOGOUT: clear everything
  const logout = useCallback(async () => {
    try { await authAPI.logout(); } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  // Helper: is the user's role in the allowed list?
  const hasRole = useCallback((...roles) => {
    return user && roles.includes(user.role);
  }, [user]);

  const value = { user, loading, login, logout, hasRole, setUser };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Step 3: Custom hook — easy way to use this context
// Usage in any component: const { user, login, logout } = useAuth();
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export default AuthContext;