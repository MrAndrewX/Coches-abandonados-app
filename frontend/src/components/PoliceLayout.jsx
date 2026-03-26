import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Shield, LogOut, Menu, X, Smartphone } from 'lucide-react';

const LOGO = 'https://www.marratxi.es/wp-content/uploads/2020/07/policia-e1556524351719-244x300-1.jpg';

export default function PoliceLayout({ children }) {
  const { officer, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/policia/login');
  };

  const navLinks = [
    { to: '/policia', label: 'Panel principal', icon: LayoutDashboard },
    { to: '/policia/2fa', label: 'Seguretat 2FA', icon: Smartphone },
    ...(isAdmin ? [
      { to: '/policia/agentes', label: 'Gestió agents', icon: Users },
      { to: '/policia/auditoria', label: 'Registre auditoria', icon: Shield },
    ] : []),
  ];

  const isActive = (to) => location.pathname === to;
  const initials = officer?.name?.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase() || '?';

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#F0F4F8' }}>

      {/* ── HEADER MOBILE ─────────────────────────────── */}
      <header className="lg:hidden sticky top-0 z-50 shadow-navy"
        style={{ background: 'linear-gradient(135deg, #0B1426 0%, #0F1E3A 100%)' }}>
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <img src={LOGO} alt="" className="w-8 h-8 rounded-full object-cover border border-gold-400/40" />
            <div>
              <p className="text-white font-bold text-sm leading-tight">Policia Local</p>
              <p className="text-blue-300 text-xs">Ajuntament de Marratxí</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-navy-900"
              style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
              {initials}
            </div>
            <button onClick={handleLogout}
              className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/70 hover:text-white">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMenuOpen(false)} />
            <div className="fixed top-0 left-0 bottom-0 w-72 z-50 shadow-2xl animate-slideUp"
              style={{ background: 'linear-gradient(160deg, #0B1426, #0F1E3A)' }}>
              {/* Drawer header */}
              <div className="flex items-center gap-3 p-5 border-b border-white/10">
                <img src={LOGO} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-gold-400/50" />
                <div>
                  <p className="text-white font-bold text-sm">Policia Local</p>
                  <p className="text-gold-400 text-xs">Ajuntament de Marratxí</p>
                </div>
                <button onClick={() => setMenuOpen(false)} className="ml-auto text-white/50 hover:text-white p-1">
                  <X size={18} />
                </button>
              </div>
              {/* Officer info */}
              <div className="px-5 py-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-navy-900"
                    style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
                    {initials}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{officer?.name}</p>
                    <p className="text-blue-300 text-xs">{officer?.badgeNumber} · {officer?.role === 'admin' ? 'Administrador' : 'Agent'}</p>
                  </div>
                </div>
              </div>
              {/* Nav */}
              <nav className="p-3 space-y-1">
                {navLinks.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                    className={isActive(to) ? 'nav-link-active' : 'nav-link'}>
                    <Icon size={18} />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="absolute bottom-8 left-0 right-0 px-5">
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-2 text-red-400 hover:text-red-300 text-sm py-2 px-3 rounded-xl hover:bg-red-500/10 transition-colors">
                  <LogOut size={16} />Tancar sessió
                </button>
              </div>
            </div>
          </>
        )}
      </header>

      <div className="flex flex-1">
        {/* ── SIDEBAR DESKTOP ────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-64 sticky top-0 h-screen overflow-y-auto flex-shrink-0 shadow-xl"
          style={{ background: 'linear-gradient(160deg, #0B1426 0%, #0F1E3A 100%)' }}>

          {/* Sidebar header */}
          <div className="flex items-center gap-3 p-6 border-b border-white/10">
            <img src={LOGO} alt="Policia Local Marratxí"
              className="w-14 h-auto object-cover rounded-xl border-2 border-gold-400/40 flex-shrink-0"
              style={{ filter: 'drop-shadow(0 2px 8px rgba(245,166,35,0.3))' }} />
            <div>
              <p className="text-white font-bold text-sm leading-tight">Policia Local</p>
              <p className="text-gold-400 text-xs">Ajuntament de Marratxí</p>
            </div>
          </div>

          {/* Officer card */}
          <div className="mx-3 mt-4 mb-2 rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-navy-900 flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{officer?.name}</p>
                <p className="text-blue-300 text-xs">{officer?.badgeNumber}</p>
              </div>
            </div>
            {officer?.role === 'admin' && (
              <div className="mt-2 text-center">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-navy-900"
                  style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
                  ADMINISTRADOR
                </span>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 px-2 py-3 space-y-0.5">
            <p className="text-blue-300/40 text-[10px] font-semibold uppercase tracking-widest px-4 mb-2">Menú principal</p>
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className={isActive(to) ? 'nav-link-active' : 'nav-link'}>
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-white/10">
            <button onClick={handleLogout}
              className="w-full flex items-center gap-2 text-blue-300/60 hover:text-red-400 text-sm py-2 px-3 rounded-xl hover:bg-red-500/10 transition-all duration-150">
              <LogOut size={16} />Tancar sessió
            </button>
          </div>
        </aside>

        {/* ── MAIN CONTENT ───────────────────────────── */}
        <main className="flex-1 min-w-0">
          {/* Top bar desktop */}
          <div className="hidden lg:block bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-30 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">Policia Local Marratxí · Sistema de gestió de vehicles abandonats</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                Sessió activa
              </div>
            </div>
          </div>

          <div className="p-4 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
