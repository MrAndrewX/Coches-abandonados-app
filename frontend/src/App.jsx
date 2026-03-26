import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Home from './pages/Home';
import ReportForm from './pages/ReportForm';
import TrackReport from './pages/TrackReport';
import PoliceLogin from './pages/police/Login';
import PoliceDashboard from './pages/police/Dashboard';
import ReportDetail from './pages/police/ReportDetail';
import Setup2FA from './pages/police/Setup2FA';
import Officers from './pages/police/Officers';
import AuditLog from './pages/police/AuditLog';
import PoliticaPrivacitat from './pages/PoliticaPrivacitat';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { officer } = useAuth();
  if (!officer) return <Navigate to="/policia/login" replace />;
  if (adminOnly && officer.role !== 'admin') return <Navigate to="/policia" replace />;
  return children;
};

const AppRoutes = () => (
  <Routes>
    {/* Rutas públicas - ciudadanos */}
    <Route path="/" element={<Home />} />
    <Route path="/denuncia" element={<ReportForm />} />
    <Route path="/seguimiento" element={<TrackReport />} />
    <Route path="/seguimiento/:code" element={<TrackReport />} />
    <Route path="/politica-privacitat" element={<PoliticaPrivacitat />} />

    {/* Rutas policiales */}
    <Route path="/policia/login" element={<PoliceLogin />} />
    <Route path="/policia" element={<ProtectedRoute><PoliceDashboard /></ProtectedRoute>} />
    <Route path="/policia/denuncia/:id" element={<ProtectedRoute><ReportDetail /></ProtectedRoute>} />
    <Route path="/policia/2fa" element={<ProtectedRoute><Setup2FA /></ProtectedRoute>} />
    <Route path="/policia/agentes" element={<ProtectedRoute adminOnly><Officers /></ProtectedRoute>} />
    <Route path="/policia/auditoria" element={<ProtectedRoute adminOnly><AuditLog /></ProtectedRoute>} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
