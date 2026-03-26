import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';

export default function PoliticaPrivacitat() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(160deg, #0B1426 0%, #0F1E3A 55%, #152848 100%)' }}>
      <div className="absolute inset-0 police-pattern pointer-events-none" />

      {/* Header */}
      <div className="relative flex flex-col items-center justify-center pt-12 pb-8 px-4 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Shield className="text-gold-400" size={32} />
        </div>
        <p className="text-gold-400 text-xs font-semibold tracking-[0.2em] uppercase mb-1">Ajuntament de Marratxí</p>
        <h1 className="text-white text-2xl font-bold text-shadow">Política de Privacitat</h1>
        <p className="text-gray-400 text-sm mt-1">Informació sobre el tractament de dades personals</p>
      </div>

      {/* Content */}
      <div className="relative flex-1 w-full max-w-2xl mx-auto px-4 pb-12">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* Back link */}
          <div className="px-6 pt-5 pb-2 border-b border-gray-100">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-navy-800 transition-colors">
              <ArrowLeft size={14} />
              Tornar a l'inici
            </Link>
          </div>

          <div className="px-6 py-6 space-y-6 text-sm text-gray-700 leading-relaxed">

            {/* 1 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">1. Responsable del tractament</h2>
              <p>
                <strong>Entitat:</strong> Ajuntament de Marratxí<br />
                <strong>NIF:</strong> P0702700J<br />
                <strong>Adreça:</strong> C/ Cabana s/n, 07141 Pòrtol (Illes Balears)<br />
                <strong>Telèfon:</strong> 971 60 01 00<br />
                <strong>Seu electrònica:</strong> seu.marratxi.es
              </p>
            </section>

            {/* 2 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">2. Delegat de Protecció de Dades (DPD)</h2>
              <p>
                Podeu contactar amb el Delegat de Protecció de Dades de l'Ajuntament de Marratxí a través de la
                següent adreça electrònica: <strong>dpd@marratxi.es</strong>.
              </p>
            </section>

            {/* 3 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">3. Finalitat i base jurídica del tractament</h2>
              <p className="mb-2">
                Les dades recollides a través d'aquest formulari es tracten exclusivament per a la
                <strong> gestió de denúncies de vehicles abandonats</strong> al terme municipal de Marratxí,
                incloent la tramitació de l'expedient, la comunicació amb el denunciant (si ha facilitat
                dades de contacte) i l'actuació de la Policia Local.
              </p>
              <p>
                <strong>Base jurídica:</strong> art. 6.1.e del Reglament (UE) 2016/679 (RGPD) —
                tractament necessari per al compliment d'una missió realitzada en interès públic, en
                virtut de l'Ordenança municipal reguladora de vehicles abandonats i la Llei 29/1998,
                de 13 de juliol, reguladora de la Jurisdicció Contenciosa Administrativa.
              </p>
            </section>

            {/* 4 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">4. Categories de dades tractades</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Descripció del vehicle (matrícula, tipus, color)</li>
                <li>Ubicació del vehicle (adreça textual i/o coordenades GPS)</li>
                <li>Fotografies aportades pel denunciant</li>
                <li>Dades de contacte voluntàries (nom, correu electrònic, telèfon)</li>
                <li>Adreça IP anonimitzada mitjançant hash SHA-256 (no permet identificació directa)</li>
              </ul>
            </section>

            {/* 5 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">5. Termini de conservació</h2>
              <p>
                Les dades es conservaran durant <strong>5 anys</strong> des de la resolució de l'expedient,
                en compliment dels terminis legals aplicables. Les dades de contacte voluntàries
                (nom, correu, telèfon) seran anonimitzades transcorreguts 5 anys des de la resolució.
                Les fotografies i la descripció del vehicle es podran conservar mentre existeixi
                interès públic legítim o fins a la prescripció de possibles responsabilitats.
              </p>
            </section>

            {/* 6 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">6. Destinataris de les dades</h2>
              <p>
                Les dades seran accessibles per al personal de la <strong>Policia Local de Marratxí</strong> amb
                competència per a la gestió de vehicles abandonats. No es cediran dades a tercers,
                excepte per obligació legal o requeriment d'autoritat judicial o administrativa competent.
              </p>
            </section>

            {/* 7 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">7. Transferències internacionals</h2>
              <p>
                No es realitzen transferències de dades personals a tercers països ni a organitzacions
                internacionals.
              </p>
            </section>

            {/* 8 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">8. Drets de les persones interessades</h2>
              <p className="mb-2">
                D'acord amb els articles 15 a 21 del RGPD, podeu exercir els drets d'<strong>accés,
                rectificació, supressió, limitació del tractament, portabilitat i oposició</strong>.
              </p>
              <p>
                Podeu exercir aquests drets mitjançant la seu electrònica de l'Ajuntament de Marratxí
                (seu.marratxi.es) o per correu electrònic a <strong>dpd@marratxi.es</strong>, adjuntant
                còpia del vostre document d'identitat.
              </p>
            </section>

            {/* 9 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">9. Dret de reclamació davant l'autoritat de control</h2>
              <p>
                Si considereu que el tractament de les vostres dades no és conforme a la normativa,
                teniu dret a presentar una reclamació davant l'
                <strong>Autoritat Catalana de Protecció de Dades (APDCAT)</strong> (apdcat.cat) o davant
                l'<strong>Agencia Española de Protección de Datos (AEPD)</strong> (aepd.es).
              </p>
            </section>

            {/* 10 */}
            <section>
              <h2 className="text-base font-bold text-gray-900 mb-2">10. Normativa aplicable</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Reglament (UE) 2016/679 del Parlament Europeu (RGPD)</li>
                <li>Llei Orgànica 3/2018, de 5 de desembre, de Protecció de Dades Personals i garantia dels drets digitals (LOPDGDD)</li>
                <li>Llei 4/2011, de 31 de març, de la bona administració i el bon govern de les Illes Balears</li>
                <li>Llei 19/2013, de 9 de desembre, de transparència, accés a la informació pública i bon govern</li>
              </ul>
            </section>

            {/* Footer note */}
            <p className="text-xs text-gray-400 border-t border-gray-100 pt-4">
              Darrera actualització: març de 2026. L'Ajuntament de Marratxí es reserva el dret
              d'actualitzar aquesta política per adaptar-la a canvis normatius o funcionals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
