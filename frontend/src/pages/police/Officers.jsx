import React, { useEffect, useState } from 'react';
import { UserPlus, Shield, CheckCircle, XCircle, Smartphone } from 'lucide-react';
import PoliceLayout from '../../components/PoliceLayout';
import api from '../../services/api';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('ca-ES') : 'Mai';

const Avatar = ({ name, role }) => {
  const initials = name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  return (
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0
      ${role === 'admin' ? 'text-navy-900' : 'text-white'}`}
      style={role === 'admin'
        ? { background: 'linear-gradient(135deg, #FFB800, #F5A623)' }
        : { background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)' }}>
      {initials}
    </div>
  );
};

export default function Officers() {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: '', ok: true });
  const [form, setForm] = useState({ name: '', badgeNumber: '', email: '', password: '', role: 'officer' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const load = () => {
    setLoading(true);
    api.get('/officers').then(({ data }) => setOfficers(data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const toggleActive = async (id, current) => {
    try {
      await api.patch(`/officers/${id}`, { isActive: !current });
      setMsg({ text: !current ? 'Agent activat correctament.' : 'Agent desactivat.', ok: !current });
      load();
    } catch (err) { setMsg({ text: 'Error: ' + (err.response?.data?.error || err.message), ok: false }); }
  };

  const createOfficer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/officers', form);
      setMsg({ text: 'Agent creat correctament.', ok: true });
      setShowForm(false);
      setForm({ name: '', badgeNumber: '', email: '', password: '', role: 'officer' });
      load();
    } catch (err) { setMsg({ text: 'Error: ' + (err.response?.data?.error || err.message), ok: false }); }
  };

  const activeOfficers = officers.filter(o => o.is_active).length;

  return (
    <PoliceLayout>
      <div className="max-w-3xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Gestió d'agents</h1>
            <p className="text-gray-500 text-sm mt-0.5">{activeOfficers} agent{activeOfficers !== 1 ? 's' : ''} actiu{activeOfficers !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-navy-900 shadow-gold hover:shadow-xl transition-all hover:-translate-y-px"
            style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
            <UserPlus size={16} />Nou agent
          </button>
        </div>

        {msg.text && (
          <div className={`px-4 py-3 rounded-xl text-sm font-medium
            ${msg.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {msg.ok ? '✓' : '✗'} {msg.text}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <form onSubmit={createOfficer} className="card space-y-4 animate-fadeIn border-2 border-gold-400/30">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, #0B1426, #152848)' }}>
                <UserPlus size={16} className="text-gold-400" />
              </div>
              <h2 className="font-bold text-navy-900">Nou agent de Policia Local</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Nom complet *</label>
                <input className="input-field" required placeholder="Joan Garcia López"
                  value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Número de placa *</label>
                <input className="input-field font-mono" required placeholder="PL-001"
                  value={form.badgeNumber} onChange={e => set('badgeNumber', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Email institucional *</label>
                <input type="email" className="input-field" required placeholder="agent@policia.marratxi.es"
                  value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Contrasenya inicial *</label>
                <input type="password" className="input-field" required minLength={10} placeholder="Mín. 10 caràcters"
                  value={form.password} onChange={e => set('password', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Rol</label>
                <select className="input-field" value={form.role} onChange={e => set('role', e.target.value)}>
                  <option value="officer">Agent de policia</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1">Crear agent</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel·lar</button>
            </div>
          </form>
        )}

        {/* List */}
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-20 animate-pulse bg-gray-100" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {officers.map(o => (
              <div key={o.id} className={`card flex items-center gap-4 transition-all ${!o.is_active ? 'opacity-50' : ''}`}>
                <Avatar name={o.name} role={o.role} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-navy-900 text-sm">{o.name}</p>
                    {o.role === 'admin' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-navy-900"
                        style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>ADMIN</span>
                    )}
                    {!o.is_active && <span className="text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">Desactivat</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    <span className="font-mono font-medium text-gray-700">{o.badge_number}</span>
                    {' · '}{o.email}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`text-xs flex items-center gap-1 ${o.totp_enabled ? 'text-emerald-600' : 'text-gray-400'}`}>
                      <Smartphone size={11} />
                      {o.totp_enabled ? '2FA actiu' : '2FA inactiu'}
                    </span>
                    <span className="text-xs text-gray-400">Últim accés: {formatDate(o.last_login_at)}</span>
                  </div>
                </div>
                <button onClick={() => toggleActive(o.id, o.is_active)}
                  className={`p-2.5 rounded-xl transition-all ${o.is_active
                    ? 'text-gray-300 hover:text-red-500 hover:bg-red-50'
                    : 'text-gray-300 hover:text-emerald-600 hover:bg-emerald-50'}`}
                  title={o.is_active ? 'Desactivar agent' : 'Activar agent'}>
                  {o.is_active ? <XCircle size={20} /> : <CheckCircle size={20} />}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </PoliceLayout>
  );
}
