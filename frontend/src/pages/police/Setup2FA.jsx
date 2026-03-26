import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Smartphone, ArrowLeft, Shield, Copy, CheckCircle, Lock, Wifi } from 'lucide-react';
import PoliceLayout from '../../components/PoliceLayout';
import api from '../../services/api';

const STEP_LABELS = ['Preparació', 'Escaneja QR', 'Verifica'];

export default function Setup2FA() {
  const [step, setStep] = useState('init');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const startSetup = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/auth/2fa/setup');
      setQrCode(data.qrCode); setSecret(data.secret); setStep('scan');
    } catch (err) { setError(err.response?.data?.error || 'Error al iniciar la configuració.'); }
    finally { setLoading(false); }
  };

  const verifyCode = async () => {
    setLoading(true); setError('');
    try {
      await api.post('/auth/2fa/verify', { totpCode: code });
      setStep('done');
    } catch (err) { setError(err.response?.data?.error || 'Codi incorrecte.'); setCode(''); }
    finally { setLoading(false); }
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const stepN = step === 'init' ? 1 : step === 'scan' ? 2 : step === 'verify' ? 3 : 4;

  return (
    <PoliceLayout>
      <div className="max-w-lg space-y-5">
        <div className="flex items-center gap-3">
          <Link to="/policia" className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-bold text-navy-900 text-lg">Autenticació en dos passos</h1>
            <p className="text-gray-500 text-xs">Protecció addicional per al teu compte</p>
          </div>
        </div>

        {/* Progress */}
        {step !== 'done' && (
          <div className="card">
            <div className="flex items-center">
              {STEP_LABELS.map((label, i) => {
                const n = i + 1;
                const done = stepN > n;
                const active = stepN === n;
                return (
                  <React.Fragment key={n}>
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                        ${done ? 'text-white' : active ? 'text-white' : 'bg-gray-100 text-gray-400'}`}
                        style={done ? { background: 'linear-gradient(135deg, #FFB800, #F5A623)', color: '#0B1426' }
                          : active ? { background: 'linear-gradient(135deg, #0B1426, #152848)' } : {}}>
                        {done ? '✓' : n}
                      </div>
                      <span className={`text-xs font-medium ${active ? 'text-navy-900' : done ? 'text-gold-600' : 'text-gray-400'}`}>
                        {label}
                      </span>
                    </div>
                    {i < STEP_LABELS.length - 1 && (
                      <div className={`flex-1 h-px mx-3 ${done ? 'bg-gold-400' : 'bg-gray-200'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        {/* INIT */}
        {step === 'init' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl" style={{ background: 'linear-gradient(135deg, #0B1426, #152848)' }}>
                  <Shield size={22} className="text-gold-400" />
                </div>
                <div>
                  <h2 className="font-bold text-navy-900">Per què activar el 2FA?</h2>
                  <p className="text-xs text-gray-500">Seguretat essencial per a agents de policia</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { icon: Lock, text: "Protegeix el teu compte si la contrasenya és compromesa" },
                  { icon: Shield, text: "Compliment amb les polítiques de seguretat de l'organisme" },
                  { icon: Wifi, text: "Funciona sense internet — el codi es genera al teu dispositiu" },
                ].map(({ icon: Icon, text }, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="p-1.5 rounded-lg flex-shrink-0" style={{ background: 'rgba(245,166,35,0.15)' }}>
                      <Icon size={14} className="text-gold-600" />
                    </div>
                    <p className="text-sm text-gray-700">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ borderLeft: '3px solid #F59E0B', background: '#FFFBEB' }}>
              <p className="text-sm text-amber-800">
                <strong>Necessitaràs</strong> instal·lar Google Authenticator, Authy o qualsevol app autenticadora TOTP al teu telèfon mòbil.
              </p>
            </div>

            <button onClick={startSetup} disabled={loading} className="btn-primary">
              <Smartphone size={18} />
              {loading ? 'Preparant...' : 'Configurar autenticació en dos passos'}
            </button>
          </div>
        )}

        {/* SCAN */}
        {step === 'scan' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card text-center">
              <p className="font-bold text-navy-900 mb-1">Escaneja el codi QR</p>
              <p className="text-sm text-gray-500 mb-5">Obre l'app autenticadora al teu telèfon i escaneja:</p>
              <div className="inline-block p-3 rounded-2xl border-2 border-gold-400/30 mb-4"
                style={{ background: 'linear-gradient(135deg, rgba(245,166,35,0.05), rgba(245,166,35,0.1))' }}>
                <img src={qrCode} alt="QR Code 2FA" className="w-44 h-44 rounded-xl" />
              </div>
              <p className="text-xs text-gray-500 mb-2">O introdueix el codi manualment:</p>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-left">
                <code className="text-xs font-mono text-gray-700 flex-1 break-all select-all">{secret}</code>
                <button onClick={copySecret}
                  className="flex-shrink-0 p-1.5 rounded-lg transition-all hover:bg-gray-200"
                  title="Copiar codi">
                  {copied ? <CheckCircle size={16} className="text-emerald-500" /> : <Copy size={16} className="text-gray-400" />}
                </button>
              </div>
              {copied && <p className="text-xs text-emerald-600 mt-1">Codi copiat!</p>}
            </div>
            <button onClick={() => setStep('verify')} className="btn-primary">
              Ja he escanejat el codi →
            </button>
          </div>
        )}

        {/* VERIFY */}
        {step === 'verify' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card">
              <p className="font-bold text-navy-900 mb-1">Verifica el codi</p>
              <p className="text-sm text-gray-500 mb-5">Introdueix el codi de 6 dígits que apareix ara a la teva app:</p>
              <input type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
                autoFocus autoComplete="one-time-code"
                className="input-field text-center text-4xl font-mono tracking-[0.6em] py-4"
                placeholder="000000"
                value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />
              {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            </div>
            <button onClick={verifyCode} disabled={loading || code.length !== 6} className="btn-primary">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Verificant...</>
              ) : 'Activar autenticació en dos passos'}
            </button>
            <button onClick={() => setStep('scan')} className="btn-secondary">← Tornar enrere</button>
          </div>
        )}

        {/* DONE */}
        {step === 'done' && (
          <div className="card text-center py-10 animate-fadeIn">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={44} className="text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-navy-900 mb-2">2FA activat!</h2>
            <p className="text-gray-500 text-sm mb-6">
              El teu compte ara té una capa extra de seguretat.
              A partir d'ara, cada inici de sessió requerirà el codi de la teva app autenticadora.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6 text-left">
              <p className="text-xs text-amber-800"><strong>Important:</strong> No desinstal·lis l'app autenticadora. Si perds l'accés, contacta amb un administrador del sistema.</p>
            </div>
            <Link to="/policia" className="btn-primary block">← Tornar al panel principal</Link>
          </div>
        )}
      </div>
    </PoliceLayout>
  );
}
