import { useState, useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { promoteurs } from "@/mocks/promoteurs";
import { projets, type Projet } from "@/mocks/projets";
import { evenementsPromoteurs } from "@/mocks/agendaPromoteurs";
import { usePromoteur } from "@/hooks/usePromoteurs";

/* ─── Helpers ─────────────────────────────────────────────────────────── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

function StarRating({ note, size = "sm" }: { note: number; size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "text-base" : "text-xs";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <i key={s} className={`${cls} ${s <= Math.round(note) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-[#C9A227]/30"}`} />
      ))}
    </div>
  );
}

function KpiPill({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 min-w-[110px]">
      <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
        <i className={`${icon} text-[#C9A227] text-base`} />
      </div>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="text-[10px] text-white/60 text-center leading-tight">{label}</p>
    </div>
  );
}

/* ─── Section: Projets ────────────────────────────────────────────────── */
function ProjetCard({ projet: p }: { projet: Projet }) {
  const gammeColor = p.gamme === "Haut standing"
    ? "bg-[#C9A227] text-[#0A2342]"
    : p.gamme === "Promotionnel"
    ? "bg-emerald-500 text-white"
    : "bg-gray-200 text-gray-700";

  return (
    <Link to={`/projet/${p.id}`} className="group block bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-[#C9A227]/40 transition-all duration-300">
      <div className="relative h-52 overflow-hidden">
        <img
          src={p.image}
          alt={p.nom}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute top-3 left-3">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${gammeColor}`}>{p.gamme}</span>
        </div>
        <div className="absolute top-3 right-3">
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-[#0A2342]">{p.type}</span>
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-white font-bold text-sm leading-tight">{p.nom}</p>
          <p className="text-white/70 text-xs mt-0.5">{p.commune}, {p.wilaya}</p>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400">À partir de</p>
            <p className="text-base font-bold text-[#C9A227]">{(p.prixMin / 1_000_000).toFixed(0)} M DZD</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400">Livraison</p>
            <p className="text-xs font-semibold text-[#0A2342]">{p.datelivraison}</p>
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-gray-400">Avancement travaux</span>
            <span className="text-[10px] font-bold text-[#0A2342]">{p.avancement}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-700 ${p.avancement >= 80 ? "bg-emerald-400" : "bg-[#C9A227]"}`}
              style={{ width: `${p.avancement}%` }}
            />
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            <i className="ri-home-3-line text-gray-400 text-xs" />
            <span className="text-xs text-gray-500">{p.nbAppartements + p.nbLocaux} biens</span>
          </div>
          <span className="text-xs font-semibold text-[#C9A227] group-hover:underline">Voir le projet →</span>
        </div>
      </div>
    </Link>
  );
}

/* ─── Section: Timeline réalisations ─────────────────────────────────── */
const TIMELINE = [
  { year: "2005", title: "Fondation", desc: "Création de la société avec une vision claire : démocratiser l'accès à l'immobilier de qualité en Algérie.", icon: "ri-flag-line" },
  { year: "2010", title: "100 logements livrés", desc: "Franchissement du cap symbolique des 100 logements livrés dans la wilaya d'Alger.", icon: "ri-home-3-line" },
  { year: "2015", title: "Expansion nationale", desc: "Ouverture de bureaux à Oran, Constantine et Annaba. Présence dans 12 wilayas.", icon: "ri-map-pin-line" },
  { year: "2019", title: "Certification CNL", desc: "Obtention de la certification CNL et LPA, gage de confiance pour les acquéreurs.", icon: "ri-shield-check-line" },
  { year: "2023", title: "1000+ logements", desc: "Plus de 1000 logements livrés, 28 projets actifs, 6 wilayas couvertes.", icon: "ri-building-2-line" },
  { year: "2026", title: "Digitalisation", desc: "Lancement de la plateforme digitale ImmoPromDZ pour une expérience client 100% en ligne.", icon: "ri-smartphone-line" },
];

/* ─── Section: Avis clients ───────────────────────────────────────────── */
const AVIS = [
  { nom: "Kamel Bensalem", wilaya: "Alger", note: 5, texte: "Excellent promoteur, livraison dans les délais, finitions impeccables. Je recommande vivement.", avatar: "KB" },
  { nom: "Fatima Zohra Kaci", wilaya: "Oran", note: 5, texte: "Très professionnel, équipe réactive et transparente sur les prix. Mon appartement est exactement comme promis.", avatar: "FK" },
  { nom: "Mohamed Larbi", wilaya: "Constantine", note: 4, texte: "Bonne expérience globale. Quelques retards mais la qualité de construction est au rendez-vous.", avatar: "ML" },
  { nom: "Samira Ouali", wilaya: "Annaba", note: 5, texte: "Service client exceptionnel. Ils m'ont accompagnée à chaque étape du processus d'achat.", avatar: "SO" },
];

/* ─── Main Page ───────────────────────────────────────────────────────── */
export default function EspacePromoteurPublicPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [activeSection, setActiveSection] = useState<"projets" | "timeline" | "avis" | "contact">("projets");
  const [contactForm, setContactForm] = useState({ nom: "", email: "", telephone: "", message: "" });
  const [contactSent, setContactSent] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useReveal();

  const { promoteur: promoteurDB } = usePromoteur(id || "p1");
  const promoteur = promoteurDB || promoteurs.find((p) => p.id === id) || promoteurs[0];
  const projetsPromoteur = projets.filter((p) => p.promoteur === promoteur.nom);
  const evenementsPromoteur = evenementsPromoteurs.filter((e) => e.promoteur === promoteur.nom);
  const tauxVente = promoteur.nbBiensTotal > 0 ? Math.round((promoteur.nbBiensVendus / promoteur.nbBiensTotal) * 100) : 0;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setTimeout(() => setContactSent(false), 4000);
    setContactForm({ nom: "", email: "", telephone: "", message: "" });
  };

  const navItems = [
    { id: "projets", label: `Projets (${projetsPromoteur.length})`, icon: "ri-building-2-line" },
    { id: "timeline", label: "Notre histoire", icon: "ri-time-line" },
    { id: "avis", label: "Avis clients", icon: "ri-star-line" },
    { id: "contact", label: "Contact", icon: "ri-phone-line" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* ── HERO PLEIN ÉCRAN ─────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col justify-end pt-20">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src={promoteur.image}
            alt={promoteur.nom}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/60 via-[#0A2342]/50 to-[#0A2342]/90" />
        </div>

        {/* Breadcrumb */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full pt-8">
          <nav className="flex items-center gap-2 text-white/40 text-xs mb-auto">
            <Link to="/" className="hover:text-white transition-colors">Accueil</Link>
            <i className="ri-arrow-right-s-line" />
            <Link to="/promoteurs" className="hover:text-white transition-colors">Promoteurs</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white/70">{promoteur.nom}</span>
          </nav>
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full pb-16">
          <div className="animate-[fadeInUp_0.6s_ease]">
            {/* Logo + nom */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                <i className={`${promoteur.logo} text-[#C9A227] text-2xl`} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {promoteur.certifCNL && (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#C9A227] text-[#0A2342]">
                      <i className="ri-shield-check-line" /> CNL
                    </span>
                  )}
                  {promoteur.certifLPA && (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#C9A227] text-[#0A2342]">
                      <i className="ri-shield-check-line" /> LPA
                    </span>
                  )}
                  <span className="text-[10px] text-white/50 font-medium">Depuis {promoteur.dateCreation}</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight">{promoteur.nom}</h1>
              </div>
            </div>

            {/* Localisation + note */}
            <div className="flex items-center gap-4 flex-wrap mb-8">
              <span className="flex items-center gap-1.5 text-white/70 text-sm">
                <i className="ri-map-pin-line text-[#C9A227]" />
                {promoteur.ville}, {promoteur.wilaya}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <div className="flex items-center gap-2">
                <StarRating note={promoteur.note} size="lg" />
                <span className="text-white font-bold text-sm">{promoteur.note}/5</span>
                <span className="text-white/50 text-xs">({promoteur.nbAvis} avis)</span>
              </div>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span className="text-white/70 text-sm">{promoteur.agrement}</span>
            </div>

            {/* KPI pills */}
            <div className="flex flex-wrap gap-3 mb-10">
              <KpiPill icon="ri-building-2-line" value={`${promoteur.nbProjets}`} label="Projets réalisés" />
              <KpiPill icon="ri-home-3-line" value={`${promoteur.nbBiensTotal.toLocaleString()}`} label="Logements construits" />
              <KpiPill icon="ri-percent-line" value={`${tauxVente}%`} label="Taux de vente" />
              <KpiPill icon="ri-money-cny-circle-line" value={`${(promoteur.prixMoyenM2 / 1000).toFixed(0)}K`} label="Prix moy. /m² (DZD)" />
              {evenementsPromoteur.filter(e => e.statut !== "Terminé").length > 0 && (
                <KpiPill icon="ri-calendar-event-line" value={`${evenementsPromoteur.filter(e => e.statut !== "Terminé").length}`} label="Événements à venir" />
              )}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActiveSection("contact")}
                className="flex items-center gap-2 px-6 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-phone-line" /> Nous contacter
              </button>
              <button
                onClick={() => setActiveSection("projets")}
                className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold rounded-xl border border-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-building-2-line" /> Voir les projets
              </button>
              <Link
                to={`/promoteurs/${promoteur.id}`}
                className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold rounded-xl border border-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-bar-chart-2-line" /> Fiche détaillée
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="w-8 h-8 flex items-center justify-center rounded-full border border-white/30">
            <i className="ri-arrow-down-line text-white/60 text-sm" />
          </div>
        </div>
      </section>

      {/* ── STICKY NAV ──────────────────────────────────────────────── */}
      <div className={`sticky top-20 z-30 transition-all duration-300 ${scrolled ? "bg-white border-b border-gray-100" : "bg-white/95 backdrop-blur-sm border-b border-gray-100"}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                  activeSection === item.id
                    ? "border-[#C9A227] text-[#C9A227]"
                    : "border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-200"
                }`}
              >
                <i className={item.icon} />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CONTENT ─────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">

        {/* ── PROJETS ─────────────────────────────────────────────── */}
        {activeSection === "projets" && (
          <div className="space-y-8">
            {/* Description */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-4">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 reveal">
                <h2 className="text-lg font-bold text-[#0A2342] mb-3 flex items-center gap-2">
                  <i className="ri-information-line text-[#C9A227]" />
                  À propos de {promoteur.nom}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">{promoteur.description}</p>
                <div className="grid grid-cols-2 gap-4 mt-5">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Zones d'activité</p>
                    <div className="flex flex-wrap gap-1.5">
                      {promoteur.zones.map((z) => (
                        <span key={z} className="text-xs px-2.5 py-1 rounded-full bg-[#0A2342]/5 text-[#0A2342] font-medium">{z}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Types de biens</p>
                    <div className="flex flex-wrap gap-1.5">
                      {promoteur.types.map((tp) => (
                        <span key={tp} className="text-xs px-2.5 py-1 rounded-full bg-[#C9A227]/10 text-[#C9A227] font-medium">{tp}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Coordonnées */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 reveal delay-100">
                <h2 className="text-base font-bold text-[#0A2342] mb-4 flex items-center gap-2">
                  <i className="ri-contacts-line text-[#C9A227]" />
                  Coordonnées
                </h2>
                <div className="space-y-3">
                  {[
                    { icon: "ri-map-pin-line", val: promoteur.adresse },
                    { icon: "ri-phone-line", val: promoteur.telephone },
                    { icon: "ri-mail-line", val: promoteur.email },
                    ...(promoteur.siteWeb ? [{ icon: "ri-global-line", val: promoteur.siteWeb }] : []),
                    { icon: "ri-award-line", val: promoteur.agrement },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F8F8F8] shrink-0">
                        <i className={`${item.icon} text-[#0A2342] text-sm`} />
                      </div>
                      <p className="text-xs text-gray-600 font-medium pt-1.5 break-all">{item.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Grille projets */}
            {projetsPromoteur.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                <i className="ri-building-2-line text-gray-200 text-5xl" />
                <p className="text-gray-400 mt-3 text-sm">Aucun projet publié pour ce promoteur</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#0A2342]">
                    Nos projets <span className="text-[#C9A227]">({projetsPromoteur.length})</span>
                  </h2>
                  <Link to="/recherche" className="text-xs text-[#C9A227] font-semibold hover:underline cursor-pointer">
                    Voir tous les projets →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projetsPromoteur.map((p, idx) => (
                    <div key={p.id} className={`reveal delay-${Math.min((idx % 3 + 1) * 100, 300)}`}>
                      <ProjetCard projet={p} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Événements à venir */}
            {evenementsPromoteur.filter(e => e.statut !== "Terminé").length > 0 && (
              <div className="reveal">
                <h2 className="text-lg font-bold text-[#0A2342] mb-4">Prochains événements</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {evenementsPromoteur.filter(e => e.statut !== "Terminé").slice(0, 4).map((ev) => (
                    <div key={ev.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 hover:border-[#C9A227]/30 transition-colors">
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                        <img src={ev.image} alt={ev.titre} className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#0A2342] line-clamp-1">{ev.titre}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(ev.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} · {ev.heureDebut}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-1">{ev.adresse}</p>
                      </div>
                      <Link
                        to="/agenda-promoteurs"
                        className="shrink-0 self-center px-3 py-1.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                      >
                        S'inscrire
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TIMELINE ────────────────────────────────────────────── */}
        {activeSection === "timeline" && (
          <div className="space-y-8">
            <div className="text-center mb-10 reveal">
              <h2 className="text-2xl font-bold text-[#0A2342]">Notre histoire</h2>
              <p className="text-gray-500 text-sm mt-2">Plus de {new Date().getFullYear() - parseInt(promoteur.dateCreation)} ans d'expertise immobilière en Algérie</p>
            </div>

            {/* Timeline verticale */}
            <div className="relative max-w-3xl mx-auto">
              {/* Ligne centrale */}
              <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#C9A227] via-[#0A2342]/20 to-transparent" />

              {TIMELINE.map((item, idx) => (
                <div
                  key={item.year}
                  className={`relative flex items-start gap-8 mb-10 ${idx % 2 === 0 ? "flex-row" : "flex-row-reverse"} reveal`}
                >
                  {/* Card */}
                  <div className={`flex-1 bg-white rounded-2xl border border-gray-100 p-5 hover:border-[#C9A227]/30 transition-colors ${idx % 2 === 0 ? "text-right" : "text-left"}`}>
                    <span className="text-[#C9A227] font-bold text-lg">{item.year}</span>
                    <h3 className="text-sm font-bold text-[#0A2342] mt-1">{item.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
                  </div>

                  {/* Dot central */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-5 w-10 h-10 flex items-center justify-center rounded-full bg-[#0A2342] border-4 border-[#F8F8F8] z-10 shrink-0">
                    <i className={`${item.icon} text-[#C9A227] text-sm`} />
                  </div>

                  {/* Spacer */}
                  <div className="flex-1" />
                </div>
              ))}
            </div>

            {/* Stats globales */}
            <div className="bg-[#0A2342] rounded-2xl p-8 reveal">
              <h3 className="text-lg font-bold text-white mb-6 text-center">En chiffres</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { icon: "ri-building-2-line", val: `${promoteur.nbProjets}`, label: "Projets réalisés" },
                  { icon: "ri-home-3-line", val: `${promoteur.nbBiensTotal.toLocaleString()}`, label: "Logements construits" },
                  { icon: "ri-map-pin-line", val: `${promoteur.zones.length}`, label: "Wilayas couvertes" },
                  { icon: "ri-star-fill", val: `${promoteur.note}/5`, label: "Note moyenne" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 mx-auto mb-3">
                      <i className={`${s.icon} text-[#C9A227] text-xl`} />
                    </div>
                    <p className="text-2xl font-bold text-[#C9A227]">{s.val}</p>
                    <p className="text-xs text-white/60 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── AVIS CLIENTS ────────────────────────────────────────── */}
        {activeSection === "avis" && (
          <div className="space-y-8">
            {/* Score global */}
            <div className="bg-white rounded-2xl border border-gray-100 p-8 flex flex-col md:flex-row items-center gap-8 reveal">
              <div className="text-center shrink-0">
                <p className="text-6xl font-bold text-[#0A2342]">{promoteur.note}</p>
                <StarRating note={promoteur.note} size="lg" />
                <p className="text-xs text-gray-400 mt-2">{promoteur.nbAvis} avis vérifiés</p>
              </div>
              <div className="flex-1 w-full space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const pct = star === 5 ? 68 : star === 4 ? 22 : star === 3 ? 7 : star === 2 ? 2 : 1;
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 w-4 text-right">{star}</span>
                      <i className="ri-star-fill text-[#C9A227] text-xs" />
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-2 bg-[#C9A227] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-8">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Grille avis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {AVIS.map((avis, idx) => (
                <div key={avis.nom} className={`bg-white rounded-2xl border border-gray-100 p-5 reveal delay-${(idx % 2 + 1) * 100}`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-[#0A2342] flex items-center justify-center shrink-0">
                      <span className="text-[#C9A227] text-sm font-bold">{avis.avatar}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#0A2342]">{avis.nom}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <StarRating note={avis.note} />
                        <span className="text-[10px] text-gray-400">{avis.wilaya}</span>
                      </div>
                    </div>
                    <i className="ri-double-quotes-l text-[#C9A227]/30 text-2xl" />
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed italic">&ldquo;{avis.texte}&rdquo;</p>
                </div>
              ))}
            </div>

            {/* CTA laisser un avis */}
            <div className="bg-[#C9A227]/5 border border-[#C9A227]/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-4 reveal">
              <div className="flex-1">
                <h3 className="text-base font-bold text-[#0A2342]">Vous avez acheté un bien chez {promoteur.nom} ?</h3>
                <p className="text-sm text-gray-500 mt-1">Partagez votre expérience pour aider d'autres acquéreurs.</p>
              </div>
              <button
                onClick={() => setActiveSection("contact")}
                className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-star-line" /> Laisser un avis
              </button>
            </div>
          </div>
        )}

        {/* ── CONTACT ─────────────────────────────────────────────── */}
        {activeSection === "contact" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formulaire */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 reveal">
              <h2 className="text-lg font-bold text-[#0A2342] mb-1">Nous contacter</h2>
              <p className="text-sm text-gray-500 mb-6">Notre équipe vous répond sous 24h ouvrées.</p>

              {contactSent ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-50 mb-4">
                    <i className="ri-check-line text-emerald-500 text-2xl" />
                  </div>
                  <h3 className="text-base font-bold text-[#0A2342]">Message envoyé !</h3>
                  <p className="text-sm text-gray-500 mt-1">Nous vous répondrons dans les plus brefs délais.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nom complet *</label>
                      <input
                        type="text"
                        required
                        value={contactForm.nom}
                        onChange={(e) => setContactForm({ ...contactForm, nom: e.target.value })}
                        placeholder="Ahmed Bensalem"
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Téléphone</label>
                      <input
                        type="tel"
                        value={contactForm.telephone}
                        onChange={(e) => setContactForm({ ...contactForm, telephone: e.target.value })}
                        placeholder="0550 123 456"
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email *</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="votre@email.com"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Message *</label>
                    <textarea
                      required
                      rows={5}
                      maxLength={500}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Décrivez votre projet ou votre demande..."
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all resize-none"
                    />
                    <p className="text-[10px] text-gray-400 text-right mt-1">{contactForm.message.length}/500</p>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-send-plane-line mr-2" />
                    Envoyer le message
                  </button>
                </form>
              )}
            </div>

            {/* Infos + carte */}
            <div className="space-y-5 reveal delay-100">
              {/* Coordonnées */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-base font-bold text-[#0A2342] mb-4">Informations de contact</h3>
                <div className="space-y-4">
                  {[
                    { icon: "ri-map-pin-line", label: "Adresse", val: promoteur.adresse },
                    { icon: "ri-phone-line", label: "Téléphone", val: promoteur.telephone },
                    { icon: "ri-mail-line", label: "Email", val: promoteur.email },
                    ...(promoteur.siteWeb ? [{ icon: "ri-global-line", label: "Site web", val: promoteur.siteWeb }] : []),
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
                        <i className={`${item.icon} text-[#C9A227] text-sm`} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{item.label}</p>
                        <p className="text-sm text-[#0A2342] font-medium mt-0.5">{item.val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Horaires */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-base font-bold text-[#0A2342] mb-4 flex items-center gap-2">
                  <i className="ri-time-line text-[#C9A227]" />
                  Horaires d'ouverture
                </h3>
                <div className="space-y-2">
                  {[
                    { jour: "Dimanche – Jeudi", heure: "08h00 – 17h00" },
                    { jour: "Samedi", heure: "09h00 – 13h00" },
                    { jour: "Vendredi", heure: "Fermé" },
                  ].map((h) => (
                    <div key={h.jour} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-600">{h.jour}</span>
                      <span className={`text-sm font-semibold ${h.heure === "Fermé" ? "text-red-400" : "text-[#0A2342]"}`}>{h.heure}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Liens rapides */}
              <div className="bg-[#0A2342] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Liens rapides</h3>
                {[
                  { icon: "ri-building-2-line", label: "Voir tous les projets", to: "/recherche" },
                  { icon: "ri-calendar-event-line", label: "Agenda des événements", to: "/agenda-promoteurs" },
                  { icon: "ri-bar-chart-2-line", label: "Fiche promoteur détaillée", to: `/promoteurs/${promoteur.id}` },
                ].map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20 shrink-0">
                      <i className={`${link.icon} text-[#C9A227] text-xs`} />
                    </div>
                    <span className="text-sm text-white/80 font-medium">{link.label}</span>
                    <i className="ri-arrow-right-s-line text-white/30 ml-auto" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
