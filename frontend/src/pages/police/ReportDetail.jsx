import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Car, User, Camera, FileText, Save, ExternalLink, Lock } from 'lucide-react';
import PoliceLayout from '../../components/PoliceLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const formatDate = (d) => d ? new Date(d).toLocaleString('ca-ES') : '—';

const SectionCard = ({ icon: Icon, title, color = '#1D4ED8', children, extra }) => (
  <div className="card overflow-hidden">
    <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg" style={{ background: `${color}18` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <h2 className="font-semibold text-sm text-gray-800">{title}</h2>
      </div>
      {extra}
    </div>
    {children}
  </div>
);

const Field = ({ label, value, mono = false }) => value ? (
  <div>
    <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wide mb-0.5">{label}</p>
    <p className={`text-sm text-gray-800 ${mono ? 'font-mono font-bold text-navy-900 text-base' : ''}`}>{value}</p>
  </div>
) : null;

const STATUS_OPTIONS = [
  { value: 'pending',   label: '🟡 Pendent' },
  { value: 'reviewing', label: '🔵 En revisió' },
  { value: 'resolved',  label: '🟢 Resolt' },
  { value: 'closed',    label: '⚫ Tancat' },
  { value: 'invalid',   label: '🔴 Invàlid' },
];

export default function ReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', ok: true });
  const [form, setForm] = useState({ status: '', officerNotes: '', resolutionNotes: '' });

  useEffect(() => {
    api.get(`/reports/${id}`).then(({ data }) => {
      setReport(data);
      setForm({ status: data.status, officerNotes: data.officer_notes || '', resolutionNotes: data.resolution_notes || '' });
    }).catch(() => navigate('/policia')).finally(() => setLoading(false));
  }, [id]);

  const save = async () => {
    setSaving(true); setMsg({ text: '', ok: true });
    try {
      const { data } = await api.patch(`/reports/${id}`, form);
      setReport(data);
      setMsg({ text: 'Canvis guardats correctament.', ok: true });
    } catch (err) {
      setMsg({ text: 'Error en guardar: ' + (err.response?.data?.error || err.message), ok: false });
    } finally { setSaving(false); }
  };

  if (loading) return (
    <PoliceLayout>
      <div className="max-w-2xl">
        <div className="card text-center py-14">
          <div className="w-10 h-10 border-2 border-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Carregant denúncia...</p>
        </div>
      </div>
    </PoliceLayout>
  );

  const mapsUrl = report.latitude && report.longitude
    ? `https://www.google.com/maps?q=${report.latitude},${report.longitude}`
    : report.address ? `https://www.google.com/maps/search/${encodeURIComponent(report.address + ', Marratxí')}` : null;

  return (
    <PoliceLayout>
      <div className="max-w-2xl space-y-5 animate-fadeIn">
        {/* Breadcrumb + header */}
        <div>
          <Link to="/policia" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-navy-800 transition-colors mb-3">
            <ArrowLeft size={13} />Panel principal
          </Link>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold text-navy-900 font-mono">{report.tracking_code}</h1>
                <StatusBadge status={report.status} />
              </div>
              <p className="text-xs text-gray-400 mt-1">Rebuda el {formatDate(report.created_at)}</p>
            </div>
          </div>
        </div>

        {/* Vehicle */}
        <SectionCard icon={Car} title="Dades del vehicle" color="#1D4ED8">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Matrícula" value={report.license_plate} mono />
            <Field label="Descripció" value={report.vehicle_description} />
          </div>
          {!report.license_plate && !report.vehicle_description && (
            <p className="text-sm text-gray-400 italic">No s'han introduït dades del vehicle.</p>
          )}
        </SectionCard>

        {/* Ubicació */}
        <SectionCard icon={MapPin} title="Ubicació" color="#059669"
          extra={mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors">
              <ExternalLink size={12} />Obrir mapes
            </a>
          )}>
          <div className="space-y-3">
            <Field label="Descripció" value={report.location_description} />
            <Field label="Adreça" value={report.address} />
            {report.latitude && <Field label="Coordenades GPS" value={`${report.latitude}, ${report.longitude}`} />}
          </div>
        </SectionCard>

        {/* Fotos */}
        {report.photo_urls?.length > 0 && (
          <SectionCard icon={Camera} title={`Fotos (${report.photo_urls.length})`} color="#7C3AED">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {report.photo_urls.map((url, i) => (
                <a key={i} href={`/uploads/${url}`} target="_blank" rel="noopener noreferrer"
                  className="relative group block">
                  <img src={`/uploads/${url}`} className="w-full aspect-square object-cover rounded-xl" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                    <ExternalLink size={20} className="text-white" />
                  </div>
                </a>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Denunciant */}
        {(report.reporter_name || report.reporter_phone || report.reporter_email) && (
          <SectionCard icon={Lock} title="Dades del denunciant" color="#DC2626"
            extra={<span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Confidencial</span>}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom" value={report.reporter_name} />
              <Field label="Telèfon" value={report.reporter_phone} />
              <Field label="Email" value={report.reporter_email} />
            </div>
          </SectionCard>
        )}

        {/* Gestió policial */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
            <div className="p-1.5 bg-navy-900/8 rounded-lg">
              <FileText size={16} className="text-navy-900" />
            </div>
            <h2 className="font-semibold text-sm text-gray-800">Gestió policial</h2>
            {report.assigned_officer_name && (
              <span className="ml-auto text-xs text-blue-600 font-medium">→ {report.assigned_officer_name}</span>
            )}
          </div>

          {msg.text && (
            <div className={`px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2
              ${msg.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {msg.ok ? '✓' : '✗'} {msg.text}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Estat de la denúncia</label>
            <select className="input-field font-medium"
              value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Notes internes dels agents
              <span className="text-gray-400 font-normal normal-case ml-1">(no visibles al ciutadà)</span>
            </label>
            <textarea className="input-field resize-none" rows={3}
              placeholder="Notes per a ús exclusiu dels agents..."
              value={form.officerNotes} onChange={e => setForm(f => ({ ...f, officerNotes: e.target.value }))} maxLength={5000} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Resolució
              <span className="text-gray-400 font-normal normal-case ml-1">(visible al ciutadà)</span>
            </label>
            <textarea className="input-field resize-none" rows={3}
              placeholder="Descripció de la resolució o accions preses..."
              value={form.resolutionNotes} onChange={e => setForm(f => ({ ...f, resolutionNotes: e.target.value }))} maxLength={2000} />
          </div>

          <button onClick={save} disabled={saving}
            className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50 transition-all hover:-translate-y-px hover:shadow-md"
            style={{ background: 'linear-gradient(135deg, #0B1426, #152848)' }}>
            <Save size={16} />
            {saving ? 'Guardant...' : 'Guardar canvis'}
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center">Darrera actualització: {formatDate(report.updated_at)}</p>
      </div>
    </PoliceLayout>
  );
}
