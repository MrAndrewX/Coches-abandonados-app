import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Clock, CheckCircle, AlertCircle, Search, ChevronRight, TrendingUp, CalendarDays } from 'lucide-react';
import PoliceLayout from '../../components/PoliceLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const StatCard = ({ label, value, icon: Icon, gradient, textColor = 'text-white' }) => (
  <div className="stat-card" style={{ background: gradient }}>
    <div className="absolute top-3 right-3 opacity-20">
      <Icon size={36} />
    </div>
    <p className={`text-3xl font-bold mb-1 ${textColor}`}>{value ?? '—'}</p>
    <p className={`text-xs font-medium opacity-80 ${textColor}`}>{label}</p>
  </div>
);

const formatDate = (d) => new Date(d).toLocaleDateString('ca-ES', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

const FILTER_OPTIONS = [
  { value: '', label: 'Tots' },
  { value: 'pending', label: 'Pendents' },
  { value: 'reviewing', label: 'En revisió' },
  { value: 'resolved', label: 'Resolts' },
  { value: 'closed', label: 'Tancats' },
  { value: 'invalid', label: 'Invàlids' },
];

export default function Dashboard() {
  const { officer } = useAuth();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reportsRes, statsRes] = await Promise.all([
        api.get('/reports', { params: { status: statusFilter || undefined, search: search || undefined, page, limit: 15 } }),
        api.get('/reports/stats'),
      ]);
      setReports(reportsRes.data.reports);
      setTotalPages(reportsRes.data.pages);
      setTotal(reportsRes.data.total);
      setStats(statsRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [statusFilter, page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); loadData(); };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bon dia' : hour < 19 ? 'Bona tarda' : 'Bona nit';

  return (
    <PoliceLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">{greeting}, {officer?.name?.split(' ')[0]} 👋</h1>
            <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-1.5">
              <CalendarDays size={14} />
              {new Date().toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Stats grid */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Pendents" value={stats.pending} icon={Clock}
              gradient="linear-gradient(135deg, #D97706, #F59E0B)" />
            <StatCard label="En revisió" value={stats.reviewing} icon={AlertCircle}
              gradient="linear-gradient(135deg, #1D4ED8, #3B82F6)" />
            <StatCard label="Resoltes" value={stats.resolved} icon={CheckCircle}
              gradient="linear-gradient(135deg, #059669, #10B981)" />
            <StatCard label="Total" value={stats.total} icon={TrendingUp}
              gradient="linear-gradient(135deg, #0B1426, #152848)" />
          </div>
        )}

        {/* Search + filters */}
        <div className="card space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input className="input-field pl-10 py-3 text-sm" placeholder="Buscar matrícula, ubicació, codi MAR-..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button type="submit"
              className="px-5 rounded-xl text-sm font-semibold text-white transition-all hover:-translate-y-px hover:shadow-md"
              style={{ background: 'linear-gradient(135deg, #0B1426, #152848)' }}>
              Cercar
            </button>
          </form>

          <div className="flex gap-1.5 flex-wrap">
            {FILTER_OPTIONS.map(({ value, label }) => (
              <button key={value} onClick={() => { setStatusFilter(value); setPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150
                  ${statusFilter === value
                    ? 'text-white border-transparent shadow-navy'
                    : 'text-gray-600 border-gray-200 hover:border-gray-400 bg-white'}`}
                style={statusFilter === value ? { background: 'linear-gradient(135deg, #0B1426, #152848)' } : {}}>
                {label}
              </button>
            ))}
          </div>

          {total > 0 && (
            <p className="text-xs text-gray-400">{total} denúncia{total !== 1 ? 'es' : ''} trobada{total !== 1 ? 'es' : ''}</p>
          )}
        </div>

        {/* List */}
        <div className="space-y-2">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card h-20 animate-pulse" style={{ background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)', backgroundSize: '200% 100%' }} />
            ))
          ) : reports.length === 0 ? (
            <div className="card text-center py-14">
              <Car size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No s'han trobat denúncies</p>
              <p className="text-gray-400 text-xs mt-1">Prova a canviar el filtre o la cerca</p>
            </div>
          ) : reports.map(r => (
            <Link key={r.id} to={`/policia/denuncia/${r.id}`} className="card-hover block">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <StatusBadge status={r.status} />
                    {r.license_plate && (
                      <span className="font-mono text-xs bg-navy-900/8 text-navy-800 px-2 py-0.5 rounded-lg font-bold">
                        {r.license_plate}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 ml-auto font-mono">{r.tracking_code}</span>
                  </div>
                  <p className="text-sm text-gray-700 truncate font-medium">{r.location_description}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                    <span>{formatDate(r.created_at)}</span>
                    {r.assigned_officer_name && (
                      <span className="text-blue-600 font-medium">→ {r.assigned_officer_name}</span>
                    )}
                    {r.photo_urls?.length > 0 && (
                      <span className="text-gray-400">📷 {r.photo_urls.length}</span>
                    )}
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 text-sm border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 font-medium transition-colors">
              ← Anterior
            </button>
            <span className="text-sm text-gray-600 px-3">
              Pàgina <strong>{page}</strong> de <strong>{totalPages}</strong>
            </span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 text-sm border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 font-medium transition-colors">
              Següent →
            </button>
          </div>
        )}
      </div>
    </PoliceLayout>
  );
}
