import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('medikiosk_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('medikiosk_token') || null;
    } catch (e) {
      return null;
    }
  });

  const [authError, setAuthError] = useState(null);

  const loginStaff = async ({ username, password }) => {
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed');
      }

      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('medikiosk_user', JSON.stringify(data.user));
      localStorage.setItem('medikiosk_token', data.token);
      return data.user;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const loginPatient = async ({ abhaId, name }) => {
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'patient', abhaId, name })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Patient login failed');
      }

      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('medikiosk_user', JSON.stringify(data.user));
      localStorage.setItem('medikiosk_token', data.token);
      return data.user;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});
      }
    } finally {
      setUser(null);
      setToken(null);
      setAuthError(null);
      localStorage.removeItem('medikiosk_user');
      localStorage.removeItem('medikiosk_token');
    }
  };

  const isDoctor = user?.role === 'doctor';
  const isNurse = user?.role === 'nurse';
  const isPatient = user?.role === 'patient';
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isDoctor,
        isNurse,
        isPatient,
        authError,
        setAuthError,
        loginStaff,
        loginPatient,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
