import { useState } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";

const equipe = [
  { nom: "Sofiane Hadj Ali", poste: "CEO & Co-fondateur", photo: "https://readdy.ai/api/search-image?query=young%20Algerian%20tech%20entrepreneur%20CEO%20confident%20portrait%20professional%20suit%20clean%20background%20modern%20office%20headshot&width=300&height=300&seq=team1&orientation=squarish" },
  { nom: "Meriem Boudiaf", poste: "Directrice Produit", photo: "https://readdy.ai/api/search-image?query=young%20Algerian%20businesswoman%20product%20director%20confident%20elegant%20portrait%20professional%20headshot%20clean%20background&width=300&height=300&seq=team2&orientation=squarish" },
  { nom: "Karim Ferhat", poste: "Directeur Technique", photo: "https://readdy.ai/api/search-image?query=Algerian%20male%20software%20engineer%20CTO%20tech%20lead%20confident%20portrait%20professional%20headshot%20clean%20background&width=300&height=300&seq=team3&orientation=squarish" },
  { nom: "Yasmine Belkacemi", poste: "Responsable Commercial", photo: "https://readdy.ai/api/search-image?query=Algerian%20businesswoman%20sales%20director%20confident%20professional%20portrait%20headshot%20elegant%20clean%20background&width=300&height=300&seq=team4&orientation=squarish" },
];

const mentionsLegales = [
  {
    id: "identite",
    titre: "Identité de la société",
    icon: "ri-building-line",
    contenu: [
      { label: "Raison sociale", valeur: "ImmoPromDZ SARL" },
      { label: "Forme juridique", valeur: "Société à Responsabilité Limitée (SARL)" },
      { label: "Capital social", valeur: "5 000 000 DA" },
      { label: "Siège social", valeur: "Cité El Moudjahid, Bt B4, Bureau 12 — Alger 16000, Algérie" },
      { label: "Numéro RC", valeur: "16/00-1234567B19 — Tribunal commercial d'Alger" },
      { label: "NIF (Numéro d'Identification Fiscale)", valeur: "000219123456789" },
      { label: "NIS (Numéro d'Identification Statistique)", valeur: "1234567890123456789" },
      { label: "Code d'activité principal", valeur: "6201Z — Développement de logiciels et applications informatiques" },
    ],
  },
  {
    id: "hebergement",
    titre: "Hébergement & infrastructure",
    icon: "ri-server-line",
    contenu: [
      { label: "Hébergeur principal", valeur: "Algérie Télécom Hosting (ATH) — Alger, Algérie" },
      { label: "Hébergeur secondaire (backup)", valeur: "OVHcloud — Roubaix, France (RGPD)" },
      { label: "Protocole de sécurité", valeur: "SSL/TLS 256 bits (HTTPS strict)" },
      { label: "Sauvegardes", valeur: "Quotidiennes — rétention 30 jours" },
      { label: "Disponibilité SLA", valeur: "99,9% — monitoring 24h/24" },
    ],
  },
  {
    id: "donnees",
    titre: "Protection des données personnelles",
    icon: "ri-lock-2-line",
    contenu: [
      { label: "Loi applicable", valeur: "Loi n° 18-07 du 10 juin 2018 relative à la protection des personnes physiques dans le traitement des données à caractère personnel" },
      { label: "Autorité de contrôle", valeur: "ANPDP — Autorité Nationale de Protection des Données à caractère Personnel (Algérie)" },
      { label: "Responsable du traitement", valeur: "Sofiane Hadj Ali — contact@immopromdz.dz" },
      { label: "Durée de conservation", valeur: "3 ans à compter du dernier contact actif" },
      { label: "Droits des utilisateurs", valeur: "Accès, rectification, suppression, portabilité — sur demande écrite à dpo@immopromdz.dz" },
      { label: "Cookies", valeur: "Analytiques (consentement requis) — pas de cookies publicitaires tiers" },
    ],
  },
  {
    id: "reservations",
    titre: "Conditions de réservation",
    icon: "ri-calendar-check-line",
    contenu: [
      { label: "Avance de réservation", valeur: "10% du prix total du bien (non remboursable en cas de désistement)" },
      { label: "Délai de confirmation", valeur: "72 heures ouvrables à compter de la réception du dossier" },
      { label: "Documents requis", valeur: "Pièce d'identité, justificatif de revenus, formulaire de réservation signé" },
      { label: "Acte de vente définitif", valeur: "Établi par notaire agréé — frais à la charge de l'acheteur" },
      { label: "Financement LPA/LPP/CNL", valeur: "Pris en charge selon éligibilité — dossier déposé auprès du promoteur" },
      { label: "Délai de livraison", valeur: "Défini dans le compromis de vente — pénalités de retard applicables" },
    ],
  },
  {
    id: "prix",
    titre: "Mentions obligatoires sur les prix",
    icon: "ri-money-dollar-circle-line",
    contenu: [
      { label: "Devise", valeur: "Dinar Algérien (DZD) — tous les prix sont exprimés TTC" },
      { label: "TVA applicable", valeur: "19% (selon la nature du bien et le dispositif fiscal)" },
      { label: "Biens exonérés", valeur: "LPA, AADL, LPP — prix administrés fixés par l'État" },
      { label: "Mise à jour des prix", valeur: "En temps réel par le promoteur — ImmoPromDZ décline toute responsabilité en cas d'erreur affichée" },
      { label: "Négociation", valeur: "Les prix affichés peuvent faire l'objet d'une négociation directe avec le promoteur" },
    ],
  },
  {
    id: "propriete",
    titre: "Propriété intellectuelle",
    icon: "ri-copyright-line",
    contenu: [
      { label: "Droits réservés", valeur: "© 2021-2026 ImmoPromDZ SARL — Tous droits réservés" },
      { label: "Marque déposée", valeur: "ImmoPromDZ™ — enregistrée à l'INAPI (Institut National Algérien de la Propriété Industrielle)" },
      { label: "Contenus promoteurs", valeur: "Les photos, plans et descriptions restent la propriété des promoteurs — ImmoPromDZ dispose d'une licence d'affichage" },
      { label: "Reproduction interdite", valeur: "Toute reproduction sans autorisation écrite est passible de poursuites judiciaires" },
    ],
  },
];

function MentionCard({ mention }: { mention: typeof mentionsLegales[number] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-[#0A2342]/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#0A2342]/8 shrink-0">
            <i className={`${mention.icon} text-lg text-[#C9A227]`} />
          </div>
          <span className="font-semibold text-[#0A2342] text-sm">{mention.titre}</span>
        </div>
        <i className={`ri-arrow-down-s-line text-gray-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-gray-100 px-6 py-4">
          <div className="space-y-3">
            {mention.contenu.map((item) => (
              <div key={item.label} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                <span className="text-xs font-semibold text-gray-400 sm:w-56 shrink-0">{item.label}</span>
                <span className="text-sm text-gray-700 leading-relaxed">{item.valeur}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function APropos() {
  const { t } = useTranslation();

  const valeurs = [
    { icon: "ri-shield-check-line", titre: t("apropos.values.reliability"), desc: t("apropos.values.reliabilityDesc") },
    { icon: "ri-eye-line", titre: t("apropos.values.transparency"), desc: t("apropos.values.transparencyDesc") },
    { icon: "ri-map-2-line", titre: t("apropos.values.coverage"), desc: t("apropos.values.coverageDesc") },
    { icon: "ri-lock-2-line", titre: t("apropos.values.security"), desc: t("apropos.values.securityDesc") },
  ];

  const chiffres = [
    { valeur: "240+", label: t("apropos.stats.projects") },
    { valeur: "38", label: t("apropos.stats.wilayas") },
    { valeur: "180+", label: t("apropos.stats.promoteurs") },
    { valeur: "1 200+", label: t("apropos.stats.reservations") },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative h-80 md:h-96 overflow-hidden">
        <img
          src="https://readdy.ai/api/search-image?query=modern%20Algiers%20city%20skyline%20aerial%20photography%20luxury%20real%20estate%20residential%20buildings%20Mediterranean%20coast%20golden%20hour%20warm%20tones%20wide%20angle&width=1600&height=600&seq=apropos-hero2&orientation=landscape"
          alt="À propos ImmoPromDZ"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-[#0A2342]/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/30 via-transparent to-[#0A2342]/60" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4 pt-20 animate-[fadeInUp_0.5s_ease]">
          <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest mb-3">{t("apropos.hero.tag")}</span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("apropos.hero.title")}
          </h1>
          <p className="text-white/80 text-base md:text-lg max-w-2xl">
            {t("apropos.hero.subtitle")}
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center reveal">
          <div>
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("apropos.mission.tag")}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] mt-3 mb-5 leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {t("apropos.mission.title")}
            </h2>
            <p className="text-gray-600 text-base leading-relaxed mb-4">{t("apropos.mission.p1")}</p>
            <p className="text-gray-600 text-base leading-relaxed mb-4">{t("apropos.mission.p2")}</p>
            <p className="text-gray-600 text-base leading-relaxed">{t("apropos.mission.p3")}</p>
          </div>
          <div className="relative">
            <img
              src="https://readdy.ai/api/search-image?query=modern%20digital%20real%20estate%20platform%20laptop%20screen%20Algerian%20professional%20tech%20startup%20workspace%20two%20people%20working%20clean%20bright%20office%20environment&width=700&height=500&seq=apropos-mission2&orientation=landscape"
              alt="Mission ImmoPromDZ"
              className="rounded-2xl w-full h-80 object-cover object-top"
            />
            <div className="absolute -bottom-6 -left-6 bg-[#C9A227] rounded-xl p-5 w-40 text-center">
              <p className="text-3xl font-bold text-white">2021</p>
              <p className="text-xs text-white/80 mt-1">{t("apropos.mission.founded")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Chiffres clés */}
      <section className="bg-[#0A2342] py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 reveal">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("apropos.stats.tag")}</span>
            <h2 className="text-3xl font-bold text-white mt-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("apropos.stats.title")}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {chiffres.map((c, idx) => (
              <div key={c.label} className={`text-center p-6 rounded-xl border border-white/10 bg-white/5 reveal delay-${(idx + 1) * 100}`}>
                <p className="text-4xl font-bold text-[#C9A227] mb-2">{c.valeur}</p>
                <p className="text-white/70 text-sm">{c.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="reveal">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("apropos.values.tag")}</span>
            <h2 className="text-3xl font-bold text-[#0A2342] mt-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("apropos.values.title")}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {valeurs.map((v, idx) => (
              <div key={v.titre} className={`bg-white rounded-xl p-6 border border-gray-100 hover:border-[#C9A227] transition-colors group reveal delay-${(idx + 1) * 100}`}>
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#0A2342]/8 mb-4 group-hover:bg-[#C9A227]/10 transition-colors">
                  <i className={`${v.icon} text-2xl text-[#C9A227]`} />
                </div>
                <h3 className="text-base font-bold text-[#0A2342] mb-2">{v.titre}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Équipe */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 reveal">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("apropos.team.tag")}</span>
            <h2 className="text-3xl font-bold text-[#0A2342] mt-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {t("apropos.team.title")}
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {equipe.map((m, idx) => (
              <div key={m.nom} className={`text-center group reveal delay-${(idx + 1) * 100}`}>
                <div className="relative mb-4 mx-auto w-36 h-36">
                  <img
                    src={m.photo}
                    alt={m.nom}
                    className="w-36 h-36 rounded-full object-cover object-top border-4 border-[#F5F5F5] group-hover:border-[#C9A227] transition-colors"
                  />
                </div>
                <h3 className="font-bold text-[#0A2342] text-base">{m.nom}</h3>
                <p className="text-gray-500 text-xs mt-1">{m.poste}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sécurité */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center reveal">
          <div>
            <img
              src="https://readdy.ai/api/search-image?query=data%20security%20server%20room%20Algeria%20tech%20infrastructure%20secure%20hosting%20professional%20blue%20lighting%20advanced%20technology%20digital%20protection&width=700&height=500&seq=apropos-security2&orientation=landscape"
              alt="Sécurité des données"
              className="rounded-2xl w-full h-72 object-cover object-top"
            />
          </div>
          <div>
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("apropos.security.tag")}</span>
            <h2 className="text-3xl font-bold text-[#0A2342] mt-3 mb-5" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("apropos.security.title")}</h2>
            <div className="space-y-4">
              {[
                { icon: "ri-server-line", text: t("apropos.security.hosting") },
                { icon: "ri-lock-password-line", text: t("apropos.security.ssl") },
                { icon: "ri-file-shield-2-line", text: t("apropos.security.law") },
                { icon: "ri-customer-service-2-line", text: t("apropos.security.support") },
              ].map((item) => (
                <div key={item.icon} className="flex gap-4 items-start">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#0A2342]/8 shrink-0">
                    <i className={`${item.icon} text-lg text-[#C9A227]`} />
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed pt-2">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mentions légales */}
      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-4 md:px-8 reveal">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("apropos.legal.tag")}</span>
            <h2 className="text-3xl font-bold text-[#0A2342] mt-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {t("apropos.legal.title")}
            </h2>
            <p className="text-gray-500 text-sm mt-3 max-w-xl mx-auto">
              {t("apropos.legal.subtitle")}
            </p>
          </div>

          <div className="space-y-3">
            {mentionsLegales.map((mention) => (
              <MentionCard key={mention.id} mention={mention} />
            ))}
          </div>

          {/* Disclaimer */}
          <div className="mt-8 p-5 bg-[#0A2342]/[0.04] rounded-xl border border-[#0A2342]/10">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 flex items-center justify-center shrink-0">
                <i className="ri-information-line text-[#C9A227] text-xl" />
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                <strong className="text-[#0A2342]">{t("apropos.legal.disclaimer")}</strong> {t("apropos.legal.disclaimerText")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
