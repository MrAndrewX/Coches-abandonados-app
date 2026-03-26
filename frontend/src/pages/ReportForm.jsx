import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, MapPin, Car, User, CheckCircle, X, AlertCircle, Locate } from 'lucide-react';
import api from '../services/api';

const LOGO = 'https://www.marratxi.es/wp-content/uploads/2020/07/policia-e1556524351719-244x300-1.jpg';

const STEPS = [
  { n: 1, label: 'Vehicle', icon: Car },
  { n: 2, label: 'Ubicació', icon: MapPin },
  { n: 3, label: 'Fotos', icon: Camera },
  { n: 4, label: 'Confirmar', icon: User },
];

const StepIndicator = ({ step }) => (
  <div className="flex items-center justify-center gap-1 mt-5 mb-1">
    {STEPS.map((s, i) => {
      const done = step > s.n;
      const active = step === s.n;
      return (
        <React.Fragment key={s.n}>
          <div className="flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300
              ${done ? 'bg-gold-500 border-gold-500 text-navy-900' : active ? 'bg-white border-white text-navy-900' : 'bg-white/10 border-white/20 text-white/40'}`}>
              {done ? '✓' : s.n}
            </div>
            <span className={`text-[10px] font-medium transition-colors ${active ? 'text-white' : done ? 'text-gold-400' : 'text-white/30'}`}>
              {s.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`flex-1 h-0.5 mb-4 mx-1 rounded transition-all duration-300 ${done ? 'bg-gold-500' : 'bg-white/10'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default function ReportForm() {
  const fileRef = useRef();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [locating, setLocating] = useState(false);

  const [form, setForm] = useState({
    licensePlate: '', vehicleDescription: '', locationDescription: '',
    latitude: '', longitude: '', address: '',
    reporterName: '', reporterPhone: '', reporterEmail: '', gdprConsent: false,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { set('latitude', pos.coords.latitude.toString()); set('longitude', pos.coords.longitude.toString()); setLocating(false); },
      () => { setLocating(false); setError("No s'ha pogut obtenir la ubicació GPS."); }
    );
  };

  const handlePhotos = (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 5) { setError('Màxim 5 fotos.'); return; }
    setPhotos(p => [...p, ...files]);
  };

  const handleSubmit = async () => {
    if (!form.gdprConsent) { setError("Has d'acceptar la política de privacitat."); return; }
    if (!form.locationDescription.trim()) { setError('La ubicació és obligatòria.'); return; }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      photos.forEach(f => fd.append('photos', f));
      const { data } = await api.post('/reports', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error en enviar la denúncia.');
    } finally { setLoading(false); }
  };

  // ── SUCCESS ──────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4"
        style={{ background: 'linear-gradient(160deg, #0B1426 0%, #152848 100%)' }}>
        <div className="max-w-sm w-full animate-fadeIn">
          <div className="card-glass-strong text-center py-10 px-6">
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={44} className="text-emerald-400" />
            </div>
            <h2 className="text-white text-xl font-bold mb-1">Denúncia enviada!</h2>
            <p className="text-blue-300 text-sm mb-6">La Policia Local de Marratxí la gestionarà el més aviat possible.</p>

            <div className="rounded-xl p-4 mb-6" style={{ background: 'rgba(245,166,35,0.12)', border: '1px solid rgba(245,166,35,0.3)' }}>
              <p className="text-gold-400 text-xs font-semibold mb-1 tracking-wider uppercase">Codi de seguiment</p>
              <p className="text-white text-2xl font-mono font-bold tracking-widest">{success.trackingCode}</p>
            </div>

            <p className="text-blue-300/70 text-xs mb-6">Guarda aquest codi per consultar l'estat de la teva denúncia en qualsevol moment.</p>

            <div className="space-y-3">
              <Link to={`/seguimiento/${success.trackingCode}`}>
                <button className="btn-gold">Consultar estat de la denúncia</button>
              </Link>
              <Link to="/" className="btn-outline-white block">Tornar a l'inici</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── FORM ─────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0B1426 0%, #152848 100%)' }}>
        <div className="max-w-md mx-auto px-4 pt-4 pb-2">
          <div className="flex items-center gap-3 text-white">
            <Link to="/" className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <img src={LOGO} alt="" className="w-8 h-8 rounded-full object-cover border border-gold-400/40" />
            <div>
              <p className="font-bold text-sm leading-tight">Notificar vehicle abandonat</p>
              <p className="text-blue-300 text-xs">Policia Local Marratxí</p>
            </div>
          </div>
          <StepIndicator step={step} />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-4 py-6 space-y-4">
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 animate-fadeIn">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card">
              <div className="section-header">
                <div className="p-1.5 bg-navy-900 rounded-lg"><Car size={15} className="text-white" /></div>
                Dades del vehicle
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                    Matrícula <span className="text-gray-400 font-normal normal-case">(opcional)</span>
                  </label>
                  <input className="input-field font-mono uppercase text-lg tracking-widest"
                    placeholder="p.ex. 1234 ABC"
                    value={form.licensePlate} onChange={e => set('licensePlate', e.target.value)} maxLength={20} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                    Descripció del vehicle
                  </label>
                  <textarea className="input-field resize-none" rows={3}
                    placeholder="Color, marca, model, estat del vehicle..."
                    value={form.vehicleDescription} onChange={e => set('vehicleDescription', e.target.value)} maxLength={1000} />
                </div>
              </div>
            </div>
            <button onClick={() => { setError(''); setStep(2); }} className="btn-primary">
              Continuar <ArrowLeft size={16} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card">
              <div className="section-header">
                <div className="p-1.5 bg-navy-900 rounded-lg"><MapPin size={15} className="text-white" /></div>
                Ubicació del vehicle
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                    On és el vehicle? <span className="text-red-500">*</span>
                  </label>
                  <textarea className="input-field resize-none" rows={3}
                    placeholder="p.ex. Carrer de Pòrtol, 12, davant del supermercat..."
                    value={form.locationDescription} onChange={e => set('locationDescription', e.target.value)} maxLength={500} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Adreça (opcional)</label>
                  <input className="input-field" placeholder="Carrer i número"
                    value={form.address} onChange={e => set('address', e.target.value)} />
                </div>
                <button onClick={getLocation} disabled={locating}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200
                    ${form.latitude ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'border-navy-900/20 text-navy-900 hover:bg-navy-900/5'}`}>
                  <Locate size={16} />
                  {locating ? 'Obtenint GPS...' : form.latitude ? '✓ Ubicació GPS capturada' : 'Usar la meva ubicació GPS'}
                </button>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">Enrere</button>
              <button onClick={() => {
                if (!form.locationDescription.trim()) { setError('La ubicació és obligatòria.'); return; }
                setError(''); setStep(3);
              }} className="btn-primary flex-1">Continuar</button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card">
              <div className="section-header">
                <div className="p-1.5 bg-navy-900 rounded-lg"><Camera size={15} className="text-white" /></div>
                Fotos del vehicle
                <span className="ml-auto text-gray-400 font-normal text-xs">{photos.length}/5</span>
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple capture="environment"
                className="hidden" onChange={handlePhotos} />

              {photos.length < 5 && (
                <button onClick={() => fileRef.current.click()}
                  className="w-full border-2 border-dashed border-gray-200 rounded-xl py-10 hover:border-navy-900/30 hover:bg-navy-900/2 transition-all duration-200 flex flex-col items-center gap-3 group">
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 group-hover:bg-navy-900/8 flex items-center justify-center transition-colors">
                    <Camera size={28} className="text-gray-400 group-hover:text-navy-700 transition-colors" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-600 group-hover:text-navy-800 transition-colors">Afegir fotos</p>
                    <p className="text-xs text-gray-400 mt-0.5">Toca per fer una foto o seleccionar</p>
                  </div>
                </button>
              )}

              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {photos.map((f, i) => (
                    <div key={i} className="relative aspect-square group">
                      <img src={URL.createObjectURL(f)} className="w-full h-full object-cover rounded-xl" />
                      <button onClick={() => setPhotos(p => p.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-90 hover:opacity-100 hover:bg-red-600 transition-all">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {photos.length === 0 && (
                <p className="text-center text-xs text-gray-400 mt-3">Les fotos ajuden als agents a identificar el vehicle. Opcional però recomanat.</p>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-secondary flex-1">Enrere</button>
              <button onClick={() => { setError(''); setStep(4); }} className="btn-primary flex-1">Continuar</button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="card">
              <div className="section-header">
                <div className="p-1.5 bg-navy-900 rounded-lg"><User size={15} className="text-white" /></div>
                Dades de contacte
                <span className="ml-auto text-gray-400 font-normal text-xs">Voluntàries</span>
              </div>
              <p className="text-xs text-gray-500 mb-4 bg-gray-50 rounded-xl p-3">
                Pots deixar-les en blanc. Només s'utilitzen si cal contactar-te per a més informació sobre la denúncia.
              </p>
              <div className="space-y-3">
                <input className="input-field" placeholder="Nom i cognoms (voluntari)"
                  value={form.reporterName} onChange={e => set('reporterName', e.target.value)} maxLength={100} />
                <input className="input-field" type="tel" placeholder="Telèfon (voluntari)"
                  value={form.reporterPhone} onChange={e => set('reporterPhone', e.target.value)} maxLength={20} />
                <input className="input-field" type="email" placeholder="Email (voluntari)"
                  value={form.reporterEmail} onChange={e => set('reporterEmail', e.target.value)} />
              </div>
            </div>

            {/* GDPR */}
            <div className="card" style={{ borderLeft: '3px solid #1D4ED8' }}>
              <label className="flex gap-3 cursor-pointer">
                <div className="flex-shrink-0 mt-0.5">
                  <input type="checkbox" className="w-5 h-5 rounded accent-navy-900 cursor-pointer"
                    checked={form.gdprConsent} onChange={e => set('gdprConsent', e.target.checked)} />
                </div>
                <span className="text-xs text-gray-600 leading-relaxed">
                  He llegit i accepto la{' '}
                  <Link to="/politica-privacitat" className="text-blue-700 font-semibold hover:underline" target="_blank">política de privacitat</Link>.
                  Les meves dades seran tractades per l'Ajuntament de Marratxí per gestionar
                  la denúncia (art. 6.1.e RGPD). Les dades de contacte voluntàries s'eliminaran passats 5 anys.
                </span>
              </label>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="btn-secondary flex-1">Enrere</button>
              <button onClick={handleSubmit} disabled={loading || !form.gdprConsent} className="btn-primary flex-1">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Enviant...</>
                ) : 'Enviar denúncia'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
