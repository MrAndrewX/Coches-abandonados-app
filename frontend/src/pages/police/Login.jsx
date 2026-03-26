import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Smartphone, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LOGO = 'https://www.marratxi.es/wp-content/uploads/2020/07/policia-e1556524351719-244x300-1.jpg';

const InputDark = ({ label, ...props }) => (
  <div>
    <label className="block text-xs font-semibold text-blue-200/70 mb-1.5 uppercase tracking-wide">{label}</label>
    <input className="input-dark w-full" {...props} />
  </div>
);

export default function PoliceLogin() {
  const { officer, login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('credentials');
  const [form, setForm] = useState({ email: '', password: '', totpCode: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (officer) navigate('/policia', { replace: true }); }, [officer]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleCredentials = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const result = await login(form.email, form.password);
      if (result.requireTotp) { setStep('totp'); }
      else { navigate('/policia', { replace: true }); }
    } catch (err) {
      setError(err.response?.data?.error || "Error d'autenticació. Verifica les teves credencials.");
    } finally { setLoading(false); }
  };

  const handleTotp = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await login(form.email, form.password, form.totpCode);
      navigate('/policia', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Codi 2FA incorrecte o expirat.');
      setForm(f => ({ ...f, totpCode: '' }));
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #060d1a 0%, #0B1426 40%, #0F1E3A 100%)' }}>

      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #F5A623, transparent)' }} />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, #1D4ED8, transparent)' }} />
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="relative w-full max-w-sm animate-fadeIn">
        {/* Logo & branding */}
        <div className="text-center mb-8">
          <div className="relative inline-block mb-5">
            <div className="absolute inset-0 rounded-full blur-3xl opacity-40"
              style={{ background: 'radial-gradient(circle, #F5A623 0%, transparent 70%)' }} />
            <img src={LOGO} alt="Policia Local Marratxí"
              className="relative w-28 h-auto rounded-full object-cover border-4 border-gold-400/50"
              style={{ filter: 'drop-shadow(0 0 32px rgba(245,166,35,0.5))' }} />
          </div>
          <p className="text-gold-400 text-[11px] font-bold tracking-[0.25em] uppercase mb-1">Ajuntament de Marratxí</p>
          <h1 className="text-white text-2xl font-bold text-shadow mb-1">Policia Local</h1>
          <p className="text-blue-300/70 text-xs">Sistema de gestió de vehicles abandonats</p>
        </div>

        {/* Card */}
        <div className="card-glass-strong">
          {step === 'credentials' ? (
            <>
              <h2 className="text-white font-bold text-lg mb-0.5">Accés restringit</h2>
              <p className="text-blue-200/60 text-xs mb-5">Exclusiu per a personal autoritzat de la Policia Local.</p>

              {error && (
                <div className="flex items-start gap-2.5 bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2.5 text-sm text-red-300 mb-4">
                  <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              <form onSubmit={handleCredentials} className="space-y-4">
                <InputDark label="Email institucional" type="email" required autoComplete="username"
                  placeholder="agent@policia.marratxi.es"
                  value={form.email} onChange={e => set('email', e.target.value)} />

                <div>
                  <label className="block text-xs font-semibold text-blue-200/70 mb-1.5 uppercase tracking-wide">Contrasenya</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} required autoComplete="current-password"
                      className="input-dark w-full pr-12" placeholder="••••••••••••"
                      value={form.password} onChange={e => set('password', e.target.value)} />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-3 text-white/40 hover:text-white/70 transition-colors">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-navy-900 flex items-center justify-center gap-2 disabled:opacity-50 transition-all duration-200 shadow-gold hover:shadow-xl hover:-translate-y-px"
                  style={{ background: 'linear-gradient(135deg, #FFB800 0%, #F5A623 50%, #E09410 100%)' }}>
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" /> Verificant...</>
                  ) : 'Iniciar sessió'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2 rounded-xl" style={{ background: 'rgba(245,166,35,0.15)', border: '1px solid rgba(245,166,35,0.3)' }}>
                  <Smartphone size={18} className="text-gold-400" />
                </div>
                <h2 className="text-white font-bold">Verificació 2FA</h2>
              </div>
              <p className="text-blue-200/60 text-xs mb-5">
                Introdueix el codi de 6 dígits de la teva app autenticadora (Google Authenticator, Authy...).
              </p>

              {error && (
                <div className="flex items-start gap-2.5 bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2.5 text-sm text-red-300 mb-4">
                  <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              <form onSubmit={handleTotp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-blue-200/70 mb-1.5 uppercase tracking-wide">Codi de verificació</label>
                  <input type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required
                    autoFocus autoComplete="one-time-code"
                    className="input-dark w-full text-center text-4xl font-mono tracking-[0.5em] py-4"
                    placeholder="000000"
                    value={form.totpCode} onChange={e => set('totpCode', e.target.value.replace(/\D/g, ''))} />
                </div>
                <button type="submit" disabled={loading || form.totpCode.length !== 6}
                  className="w-full py-3.5 rounded-xl font-bold text-navy-900 flex items-center justify-center gap-2 disabled:opacity-50 transition-all duration-200 shadow-gold"
                  style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" /> Verificant...</>
                  ) : 'Verificar i entrar'}
                </button>
                <button type="button" onClick={() => { setStep('credentials'); setError(''); }}
                  className="w-full text-sm text-blue-300/60 hover:text-blue-200 text-center py-1 transition-colors">
                  ← Tornar a les credencials
                </button>
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-blue-400/50 text-xs mt-6 leading-relaxed">
          Accés no autoritzat és constitutiu d'infracció penal.<br />
          Totes les accions queden registrades.
        </p>
        <div className="text-center mt-3">
          <Link to="/" className="text-blue-400/50 text-xs hover:text-blue-300/70 transition-colors">
            ← Portal ciutadà
          </Link>
        </div>
      </div>
    </div>
  );
}
