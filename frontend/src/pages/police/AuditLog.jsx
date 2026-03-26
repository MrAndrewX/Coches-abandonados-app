import React, { useEffect, useState } from 'react';
import { Shield, ChevronDown, Activity } from 'lucide-react';
import PoliceLayout from '../../components/PoliceLayout';
import api from '../../services/api';

const formatDate = (d) => new Date(d).toLocaleString('ca-ES', {
  day: '2-digit', month: '2-digit', year: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit'
});

const ACTIONS = {
  'auth.login_success':  { label: 'Inici de sessió',        style: { background: 'rgba(16,185,129,0.12)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)' } },
  'auth.login_failed':   { label: 'Intent fallit',          style: { background: 'rgba(239,68,68,0.12)', color: '#DC2626', border: '1px solid rgba(239,68,68,0.25)' } },
  'auth.logout':         { label: 'Tancament sessió',        style: { background: 'rgba(107,114,128,0.1)', color: '#6B7280', border: '1px solid rgba(107,114,128,0.2)' } },
  'auth.2fa_enabled':    { label: '2FA activat',            style: { background: 'rgba(29,78,216,0.1)', color: '#1D4ED8', border: '1px solid rgba(29,78,216,0.2)' } },
  'auth.2fa_disabled':   { label: '2FA desactivat',         style: { background: 'rgba(245,166,35,0.12)', color: '#D97706', border: '1px solid rgba(245,166,35,0.25)' } },
  'auth.password_changed':{ label: 'Canvi de contrasenya',  style: { background: 'rgba(124,58,237,0.1)', color: '#7C3AED', border: '1px solid rgba(124,58,237,0.2)' } },
  'auth.totp_failed':    { label: '2FA fallit',             style: { background: 'rgba(239,68,68,0.12)', color: '#DC2626', border: '1px solid rgba(239,68,68,0.25)' } },
  'report.create':       { label: 'Nova denúncia',          style: { background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.2)' } },
  'report.update':       { label: 'Actualització',          style: { background: 'rgba(29,78,216,0.1)', color: '#1D4ED8', border: '1px solid rgba(29,78,216,0.2)' } },
  'officer.create':      { label: 'Nou agent',              style: { background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.2)' } },
  'officer.update':      { label: 'Modificació agent',      style: { background: 'rgba(245,166,35,0.12)', color: '#D97706', border: '1px solid rgba(245,166,35,0.25)' } },
  'gdpr.anonymize_batch':{ label: 'Anonimització GDPR',     style: { background: 'rgba(107,114,128,0.1)', color: '#6B7280', border: '1px solid rgba(107,114,128,0.2)' } },
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get('/officers/audit', { params: { page, limit: 50 } })
      .then(({ data }) => setLogs(data))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <PoliceLayout>
      <div className="max-w-3xl space-y-5">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg, #0B1426, #152848)' }}>
              <Shield size={20} className="text-gold-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy-900">Registre d'auditoria</h1>
              <p className="text-xs text-gray-500">Registre immutable · Art. 5.2 RGPD (responsabilitat proactiva)</p>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="card flex items-center gap-4">
          <Activity size={16} className="text-gray-400" />
          <p className="text-sm text-gray-600 flex-1">
            Mostrant els darrers <strong>{logs.length}</strong> registres · Pàgina <strong>{page}</strong>
          </p>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <p className="text-xs text-gray-500">Temps real</p>
        </div>

        {/* Logs */}
        {loading ? (
          <div className="space-y-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card h-12 animate-pulse bg-gray-50" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="card text-center py-10 text-gray-500">
            <Shield size={32} className="text-gray-200 mx-auto mb-3" />
            <p>No s'han trobat registres.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((log, idx) => {
              const info = ACTIONS[log.action] || { label: log.action, style: { background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb' } };
              const isOpen = expanded === log.id;
              const hasDetails = log.details && Object.keys(log.details).length > 0;
              return (
                <div key={log.id}
                  className={`rounded-xl overflow-hidden border border-gray-100 transition-all duration-150
                    ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}`}>
                  <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                    onClick={() => hasDetails && setExpanded(isOpen ? null : log.id)}>
                    {/* Badge */}
                    <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold flex-shrink-0 whitespace-nowrap"
                      style={info.style}>
                      {info.label}
                    </span>

                    {/* Officer */}
                    <span className="text-xs text-gray-700 flex-1 truncate font-medium">
                      {log.officer_name
                        ? <><span className="text-navy-800">{log.officer_name}</span> <span className="text-gray-400">({log.badge_number})</span></>
                        : <span className="text-gray-400">Sistema / Ciutadà</span>}
                    </span>

                    {/* Date */}
                    <span className="text-xs text-gray-400 flex-shrink-0 font-mono">{formatDate(log.created_at)}</span>

                    {/* Expand */}
                    {hasDetails && (
                      <ChevronDown size={14} className={`text-gray-400 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {isOpen && hasDetails && (
                    <div className="px-4 pb-3 animate-fadeIn">
                      <div className="bg-navy-900/4 rounded-xl p-3 border border-navy-900/8">
                        <pre className="text-xs text-gray-600 whitespace-pre-wrap break-all font-mono">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-center gap-3 pb-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-4 py-2 text-sm border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 font-medium transition-colors">
            ← Anterior
          </button>
          <span className="text-sm text-gray-600 px-2">Pàgina <strong>{page}</strong></span>
          <button onClick={() => setPage(p => p + 1)} disabled={logs.length < 50}
            className="px-4 py-2 text-sm border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 font-medium transition-colors">
            Següent →
          </button>
        </div>
      </div>
    </PoliceLayout>
  );
}
