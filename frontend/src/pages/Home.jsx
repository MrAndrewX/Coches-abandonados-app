import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Search, Phone, AlertTriangle, ChevronRight, MapPin } from 'lucide-react';

const LOGO = 'https://www.marratxi.es/wp-content/uploads/2020/07/policia-e1556524351719-244x300-1.jpg';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(160deg, #0B1426 0%, #0F1E3A 55%, #152848 100%)' }}>
      {/* Police pattern overlay */}
      <div className="absolute inset-0 police-pattern pointer-events-none" />

      {/* Hero section */}
      <div className="relative flex flex-col items-center justify-center pt-14 pb-10 px-4 text-center">
        {/* Logo */}
        <div className="animate-fadeIn mb-6">
          <div className="relative inline-block">
            <div className="absolute inset-0 rounded-full blur-2xl opacity-30" style={{ background: 'radial-gradient(circle, #F5A623, transparent)' }} />
            <img
              src={LOGO}
              alt="Policia Local Marratxí"
              className="relative w-24 h-auto drop-shadow-2xl rounded-full border-4 border-gold-400/40"
              style={{ filter: 'drop-shadow(0 0 24px rgba(245,166,35,0.4))' }}
            />
          </div>
        </div>

        <div className="animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <p className="text-gold-400 text-xs font-semibold tracking-[0.2em] uppercase mb-2">Ajuntament de Marratxí</p>
          <h1 className="text-white text-3xl font-bold mb-1 text-shadow">Policia Local</h1>
          <p className="text-blue-300/80 text-sm">Servei de vehicles abandonats</p>
        </div>

        {/* Decorative line */}
        <div className="flex items-center gap-3 mt-6 mb-2 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="w-12 h-px bg-gold-400/40" />
          <div className="w-1.5 h-1.5 rounded-full bg-gold-400/60" />
          <div className="w-12 h-px bg-gold-400/40" />
        </div>
      </div>

      {/* Main card — slides up */}
      <div className="relative flex-1 animate-slideUp" style={{ animationDelay: '0.2s' }}>
        <div className="bg-slate-50 rounded-t-[2.5rem] min-h-full pt-8 pb-10 px-4"
          style={{ boxShadow: '0 -8px 48px rgba(0,0,0,0.3)' }}>
          <div className="max-w-md mx-auto">

            <h2 className="text-xl font-bold text-navy-900 text-center mb-1">
              Notifica un vehicle abandonat
            </h2>
            <p className="text-gray-500 text-sm text-center mb-8">
              Ajuda'ns a mantenir els carrers de Marratxí nets i segurs.
            </p>

            {/* Primary CTA */}
            <div className="space-y-3 mb-8">
              <Link to="/denuncia">
                <button className="btn-gold text-navy-900">
                  <Car size={22} />
                  Notificar vehicle abandonat
                </button>
              </Link>
              <Link to="/seguimiento" className="btn-secondary flex items-center justify-center gap-2 py-3">
                <Search size={18} />
                Consultar l'estat d'una denúncia
              </Link>
            </div>

            {/* Info cards */}
            <div className="space-y-3">
              <div className="card flex items-start gap-4">
                <div className="p-2.5 rounded-xl flex-shrink-0" style={{ background: 'linear-gradient(135deg, #FFB800, #F5A623)' }}>
                  <AlertTriangle size={18} className="text-navy-900" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Urgència o perill immediat</p>
                  <p className="text-xs text-gray-500 mt-0.5">Si el vehicle bloqueja el trànsit o representa un perill, truca al <strong>112</strong>.</p>
                </div>
              </div>
              <div className="card flex items-start gap-4">
                <div className="p-2.5 rounded-xl flex-shrink-0 bg-navy-900">
                  <Phone size={18} className="text-gold-400" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Policia Local de Marratxí</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    <a href="tel:971600011" className="text-navy-800 font-medium hover:underline">971 60 00 11</a>
                    {' · '}policia@marratxi.es
                  </p>
                </div>
              </div>
              <div className="card flex items-start gap-4">
                <div className="p-2.5 rounded-xl flex-shrink-0 bg-blue-50">
                  <MapPin size={18} className="text-blue-700" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Cobertura municipal</p>
                  <p className="text-xs text-gray-500 mt-0.5">Pòrtol · Sa Cabaneta · Marratxinet · Es Pont d'Inca · Cas Capiscol</p>
                </div>
              </div>
            </div>

            {/* GDPR & police link */}
            <p className="text-xs text-gray-400 text-center mt-6 leading-relaxed">
              Tractament de dades d'acord amb el RGPD (UE 2016/679) i la LOPDGDD.{' '}
              <Link to="/politica-privacitat" className="underline hover:text-gray-600">Política de privacitat</Link>
            </p>
            <div className="mt-4 text-center">
              <Link to="/policia/login"
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-navy-700 transition-colors">
                Accés agents de policia
                <ChevronRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
