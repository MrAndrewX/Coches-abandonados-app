import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search, CheckCircle, AlertCircle, Clock, XCircle, MinusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

const LOGO = 'https://www.marratxi.es/wp-content/uploads/2020/07/policia-e1556524351719-244x300-1.jpg';
const formatDate = (d) => d ? new Date(d).toLocaleDateString('ca-ES', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';

const TIMELINE = [
  { key: 'pending',   label: 'Rebuda',     icon: Clock },
  { key: 'reviewing', label: 'En revisió', icon: Search },
  { key: 'resolved',  label: 'Resolta',    icon: CheckCircle },
];

const STATUS_INFO = {
  pending:   { text: "La denúncia ha estat rebuda i està pendent d'assignació.", icon: Clock, color: 'text-amber-600' },
  reviewing: { text: "Els agents de la Policia Local estan revisant la denúncia.", icon: Search, color: 'text-blue-600' },
  resolved:  { text: "La denúncia ha estat resolta satisfactòriament.", icon: CheckCircle, color: 'text-emerald-600' },
  closed:    { text: "L'expedient ha estat tancat administrativament.", icon: MinusCircle, color: 'text-gray-500' },
  invalid:   { text: "La denúncia ha estat marcada com a invàlida o duplicada.", icon: XCircle, color: 'text-red-500' },
};

export default function TrackReport() {
  const { code: paramCode } = useParams();
  const [code, setCode] = useState(paramCode || '');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async (c) => {
    const q = (c || code).toUpperCase().trim();
    if (!q) { setError('Introdueix el codi de seguiment.'); return; }
    setLoading(true); setError(''); setReport(null);
    try {
      const { data } = await api.get(`/reports/track/${q}`);
      setReport(data);
    } catch (err) {
      setError(err.response?.status === 404 ? "Codi no trobat. Comprova que l'has introduït correctament." : 'Error de connexió.');
    } finally { setLoading(false); }
  };

  useEffect(() => { if (paramCode) search(paramCode); }, [paramCode]);

  const statusOrder = ['pending', 'reviewing', 'resolved'];
  const currentIdx = statusOrder.indexOf(report?.status);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0B1426 0%, #152848 100%)' }}>
        <div className="max-w-md mx-auto px-4 py-5">
          <div className="flex items-center gap-3 text-white mb-6">
            <Link to="/" className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <img src={LOGO} alt="" className="w-8 h-8 rounded-full object-cover border border-gold-400/40" />
            <div>
              <p className="font-bold text-sm">Consultar denúncia</p>
              <p className="text-blue-300 text-xs">Policia Local Marratxí</p>
            </div>
          </div>

          {/* Search box embedded in header */}
          <div className="card-glass rounded-2xl p-3 flex gap-2">
            <input
              className="input-dark flex-1 py-2.5"
              placeholder="MAR-XXXXXXX"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && search()}
            />
            <button onClick={() => search()} disabled={loading}
              className="px-4 rounded-xl font-semibold text-navy-900 text-sm disabled:opacity-50 flex items-center gap-2 transition-all"
              style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
              <Search size={16} />
              {loading ? '...' : 'Cercar'}
            </button>
          </div>
          <p className="text-blue-300/60 text-xs text-center mt-2 mb-3">
            El codi té el format MAR-XXXXXXX i el trobaràs al correu de confirmació.
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-4">
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 animate-fadeIn">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {loading && (
          <div className="card text-center py-10">
            <div className="w-10 h-10 border-2 border-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Cercant la denúncia...</p>
          </div>
        )}

        {report && (
          <div className="space-y-4 animate-fadeIn">
            {/* Status card */}
            <div className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Codi de seguiment</p>
                  <p className="font-mono font-bold text-navy-900 text-lg tracking-wider">{report.tracking_code}</p>
                </div>
                <StatusBadge status={report.status} />
              </div>

              {/* Timeline */}
              {['pending','reviewing','resolved'].includes(report.status) && (
                <div className="flex items-center gap-1 mb-4">
                  {TIMELINE.map((t, i) => {
                    const done = currentIdx > i;
                    const active = currentIdx === i;
                    return (
                      <React.Fragment key={t.key}>
                        <div className="flex flex-col items-center gap-1">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center
                            ${done ? 'bg-emerald-500' : active ? 'bg-navy-900' : 'bg-gray-200'}`}>
                            <t.icon size={13} className={done || active ? 'text-white' : 'text-gray-400'} />
                          </div>
                          <span className={`text-[9px] font-medium ${active ? 'text-navy-900' : done ? 'text-emerald-600' : 'text-gray-400'}`}>
                            {t.label}
                          </span>
                        </div>
                        {i < TIMELINE.length - 1 && (
                          <div className={`flex-1 h-0.5 mb-3.5 ${done ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              {/* Status description */}
              {STATUS_INFO[report.status] && (() => {
                const info = STATUS_INFO[report.status];
                const StatusIcon = info.icon;
                return (
                  <div className="flex items-start gap-2.5 bg-gray-50 rounded-xl p-3">
                    <StatusIcon size={16} className={`flex-shrink-0 mt-0.5 ${info.color}`} />
                    <p className="text-sm text-gray-700">{info.text}</p>
                  </div>
                );
              })()}
            </div>

            {/* Details */}
            <div className="card space-y-3">
              {report.location_description && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5 font-medium uppercase tracking-wide">Ubicació</p>
                  <p className="text-sm text-gray-800">{report.location_description}</p>
                </div>
              )}
              {report.license_plate && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5 font-medium uppercase tracking-wide">Matrícula</p>
                  <p className="font-mono font-bold text-navy-900 text-base">{report.license_plate}</p>
                </div>
              )}
              {report.resolution_notes && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <p className="text-xs font-semibold text-emerald-700 mb-1">Resolució de la Policia Local</p>
                  <p className="text-sm text-emerald-800">{report.resolution_notes}</p>
                </div>
              )}
              <div className="flex gap-4 pt-2 border-t border-gray-100 text-xs text-gray-500">
                <div><span className="font-medium">Presentada:</span> {formatDate(report.created_at)}</div>
                {report.resolved_at && <div><span className="font-medium">Resolta:</span> {formatDate(report.resolved_at)}</div>}
              </div>
            </div>

            <div className="card bg-blue-50 border border-blue-100">
              <p className="text-xs text-blue-700 text-center">
                Consultes addicionals: <strong>971 60 00 11</strong> (indica el teu codi de seguiment)
              </p>
            </div>
          </div>
        )}

        <Link to="/" className="btn-secondary mt-2">← Tornar a l'inici</Link>
      </div>
    </div>
  );
}
