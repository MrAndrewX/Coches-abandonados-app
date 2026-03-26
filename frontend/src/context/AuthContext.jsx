import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [officer, setOfficer] = useState(() => {
    try { return JSON.parse(localStorage.getItem('officer')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password, totpCode) => {
    const { data } = await api.post('/auth/login', { email, password, totpCode });
    if (data.requireTotp) return { requireTotp: true };
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('officer', JSON.stringify(data.officer));
    setOfficer(data.officer);
    return { success: true };
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await api.post('/auth/logout', { refreshToken });
    } catch { /* siempre limpiar */ }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('officer');
    setOfficer(null);
  };

  const isAdmin = officer?.role === 'admin';

  return (
    <AuthContext.Provider value={{ officer, login, logout, isAdmin, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
