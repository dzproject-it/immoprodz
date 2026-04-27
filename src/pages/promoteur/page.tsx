import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import ShareButton from "@/components/base/ShareButton";
import ContactPromoteur from "./components/ContactPromoteur";
import ProjetsLivres from "./components/ProjetsLivres";
import { projets, type Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import BiensFiltres from "@/pages/projet/components/BiensFiltres";
import FormulaireContact from "@/pages/projet/components/FormulaireContact";

const PROMOTEUR = {
  nom: "Groupe IMMOTEC Algérie",
  slogan: "Bâtir l'avenir, pierre par pierre",
  description:
    "Groupe IMMOTEC est un promoteur immobilier algérien de référence, actif depuis 2008 dans les secteurs résidentiel, commercial et de bureaux. Présent dans plus de 12 wilayas, le groupe s'engage à livrer des projets de qualité supérieure, conformes aux normes algériennes et aux attentes de sa clientèle exigeante. Chaque projet est pensé pour durer, conçu avec des matériaux certifiés et livré dans les délais contractuels.",
  fondation: "2008",
  projetsLivres: 34,
  logementsLivres: "2 400+",
  wilayas: "12",
  employes: "180+",
  rc: "16/00-1234567 B 15",
  nif: "001608012345678",
  nis: "0060816012345678",
  capital: "500 000 000 DZD",
  adresse: "Rue des Entrepreneurs, Hydra, Alger 16035, Algérie",
  telephone: "+213 23 47 00 00",
  mobile: "+213 550 000 000",
  email: "contact@immotec.dz",
  siteWeb: "www.immotec.dz",
  certifications: [
    { label: "Membre FNPI", icon: "ri-award-line", desc: "Fédération Nationale des Promoteurs Immobiliers" },
    { label: "Partenaire BNA", icon: "ri-bank-line", desc: "Financement CNL & LPA agréé" },
    { label: "Partenaire CNEP", icon: "ri-bank-line", desc: "Crédit immobilier conventionné" },
    { label: "Certifié ISO 9001", icon: "ri-shield-check-line", desc: "Management de la qualité" },
    { label: "Agréé DLEP Alger", icon: "ri-government-line", desc: "Direction du Logement et de l'Équipement Public" },
    { label: "Normes RPA 2003", icon: "ri-earthquake-line", desc: "Conformité parasismique certifiée" },
  ],
  image: "https://readdy.ai/api/search-image?query=modern%20professional%20real%20estate%20development%20company%20office%20building%20Algeria%20Algiers%20corporate%20headquarters%20glass%20facade%20urban%20premium%20architecture%20aerial%20sunny%20day%20clear%20sky&width=1400&height=560&seq=promoteur-hero&orientation=landscape",
  avatarImg: "https://readdy.ai/api/search-image?query=modern%20corporate%20real%20estate%20office%20interior%20Algeria%20professional%20workspace%20open%20plan%20elegant%20minimal%20navy%20gold%20branding%20architecture&width=400&height=400&seq=promoteur-avatar&orientation=squarish",
};

const STATS = [
  { value: "34", label: "Projets livrés", icon: "ri-building-2-line", color: "text-[#C9A227]" },
  { value: "2 400+", label: "Logements remis", icon: "ri-home-4-line", color: "text-[#C9A227]" },
  { value: "12", label: "Wilayas actives", icon: "ri-map-pin-line", color: "text-[#C9A227]" },
  { value: "16 ans", label: "D'expérience", icon: "ri-award-line", color: "text-[#C9A227]" },
  { value: "98%", label: "Taux de satisfaction", icon: "ri-star-line", color: "text-[#C9A227]" },
  { value: "180+", label: "Employés", icon: "ri-team-line", color: "text-[#C9A227]" },
];

const EQUIPE = [
  { nom: "M. Karim Benlakhdar", poste: "PDG & Fondateur", img: "https://readdy.ai/api/search-image?query=Algerian%20professional%20male%20CEO%20executive%20portrait%20suit%20confident%20modern%20office%20background%20clean%20headshot%20warm%20tone&width=200&height=200&seq=eq1&orientation=squarish" },
  { nom: "Mme. Nadia Ouali", poste: "Directrice Technique", img: "https://readdy.ai/api/search-image?query=Algerian%20professional%20female%20engineer%20executive%20portrait%20elegant%20confident%20office%20background%20clean%20headshot%20warm%20tone&width=200&height=200&seq=eq2&orientation=squarish" },
  { nom: "M. Amine Bouchikhi", poste: "Directeur Commercial", img: "https://readdy.ai/api/search-image?query=Algerian%20professional%20male%20sales%20director%20portrait%20suit%20confident%20friendly%20office%20background%20headshot%20warm&width=200&height=200&seq=eq3&orientation=squarish" },
  { nom: "Mme. Souad Kerrar", poste: "Directrice Juridique", img: "https://readdy.ai/api/search-image?query=Algerian%20professional%20female%20lawyer%20director%20portrait%20elegant%20professional%20office%20background%20headshot%20warm%20tone&width=200&height=200&seq=eq4&orientation=squarish" },
];

const VALEURS = [
  { titre: "Qualité", desc: "Matériaux certifiés, finitions soignées, contrôle qualité à chaque étape.", icon: "ri-medal-line" },
  { titre: "Transparence", desc: "Contrats clairs, prix affichés, délais respectés. Zéro surprise.", icon: "ri-eye-line" },
  { titre: "Innovation", desc: "Technologies de construction et domotique intégrées dans tous nos projets.", icon: "ri-lightbulb-line" },
  { titre: "Engagement", desc: "La livraison dans les délais est notre engagement contractuel absolu.", icon: "ri-shield-check-line" },
];

const TIMELINE = [
  { annee: "2008", event: "Création du Groupe IMMOTEC à Alger avec un capital initial de 100M DA" },
  { annee: "2010", event: "Livraison de la première résidence — 48 logements à Kouba, Alger" },
  { annee: "2013", event: "Expansion vers Oran et Constantine — 3 nouveaux projets lancés simultanément" },
  { annee: "2016", event: "Certification ISO 9001 et partenariat officiel avec CNEP-Banque" },
  { annee: "2019", event: "Franchissement du cap des 1 000 logements livrés en Algérie" },
  { annee: "2022", event: "Lancement du premier complexe mixte résidentiel-commercial à Sétif" },
  { annee: "2024", event: "2 400+ logements livrés · Présence dans 12 wilayas · 34 projets finalisés" },
];

const AVIS = [
  { nom: "Kamel Bensalem", wilaya: "Alger", note: 5, date: "Mars 2026", projet: "Résidence Les Jasmin", texte: "Livraison dans les délais, finitions au-delà de nos attentes. L'équipe commerciale est très disponible et professionnelle. Je recommande vivement IMMOTEC." },
  { nom: "Nadia Chérif", wilaya: "Oran", note: 5, date: "Jan 2026", projet: "Cité El Amal", texte: "Rapport qualité-prix excellent. Le processus d'achat a été simplifié grâce à leur accompagnement pour le dossier CNL. Très satisfaite." },
  { nom: "Abdelkader Messaoud", wilaya: "Constantine", note: 4, date: "Nov 2025", projet: "Résidence Les Jasmin", texte: "Projet de qualité avec une belle vue. Quelques légers retards en cours de construction mais l'équipe a communiqué de façon transparente tout au long du projet." },
];

type TabKey = "projets" | "biens" | "livres" | "avis" | "equipe" | "histoire" | "contact";

export default function ProfilPromoteur() {
  const [activeTab, setActiveTab] = useState<TabKey>("projets");
  const [modalBien, setModalBien] = useState<Bien | null>(null);
  const [modalMode, setModalMode] = useState<"visite" | "reservation">("visite");
  const [statsView, setStatsView] = useState<"graphique" | "liste">("graphique");
  const [filterType, setFilterType] = useState<string>("tous");

  const projetsPromo = projets.filter((p) => p.promoteur === "Groupe IMMOTEC Algérie");
  const tousLesBiens = projetsPromo.flatMap((p) => p.biens);
  const biensDisponibles = tousLesBiens.filter((b) => b.disponibilite === "Disponible").length;
  const autresProjets = projets.filter((p) => p.promoteur !== "Groupe IMMOTEC Algérie").slice(0, 2);
  const tousLesProjets = [...projetsPromo, ...autresProjets];

  const typesUniques = ["tous", ...Array.from(new Set(tousLesProjets.map((p) => p.type)))];
  const projetsFiltres = filterType === "tous" ? tousLesProjets : tousLesProjets.filter((p) => p.type === filterType);

  const noteGlobale = (AVIS.reduce((s, a) => s + a.note, 0) / AVIS.length).toFixed(1);

  return (
    <div className="min-h-screen bg-[#F8F8F8] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="relative">
        <div className="w-full h-72 md:h-80 overflow-hidden relative">
          <img
            src={PROMOTEUR.image}
            alt="Groupe IMMOTEC"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0A2342]/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/30 via-transparent to-[#0A2342]/80" />
          {/* Texte hero */}
          <div className="absolute bottom-6 left-0 right-0 max-w-6xl mx-auto px-4 md:px-8">
            <p className="text-white/70 text-xs mb-1 font-medium">Promoteur immobilier agréé</p>
            <p className="text-white text-base italic font-semibold">&ldquo;{PROMOTEUR.slogan}&rdquo;</p>
          </div>
        </div>

        {/* Profile card */}
        <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-14 relative z-10">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-end gap-5">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shrink-0">
              <img src={PROMOTEUR.avatarImg} alt="Logo IMMOTEC" className="w-full h-full object-cover object-top" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl md:text-2xl font-bold text-[#0A2342]">{PROMOTEUR.nom}</h1>
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  <i className="ri-shield-check-line" /> Certifié ImmoPromDZ
                </span>
              </div>
              <div className="flex flex-wrap gap-4 mt-1.5 text-xs text-gray-400">
                <span className="flex items-center gap-1.5"><i className="ri-map-pin-line text-[#C9A227]" />Alger, Algérie</span>
                <span className="flex items-center gap-1.5"><i className="ri-calendar-line text-[#C9A227]" />Fondé en {PROMOTEUR.fondation}</span>
                <span className="flex items-center gap-1.5"><i className="ri-building-2-line text-[#C9A227]" />{tousLesProjets.length} projets actifs</span>
                <span className="flex items-center gap-1.5">
                  <i className="ri-star-fill text-[#C9A227]" />
                  <span className="font-bold text-[#0A2342]">{noteGlobale}</span>
                  <span className="text-gray-400">({AVIS.length} avis)</span>
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap">
              <a
                href={`tel:${PROMOTEUR.telephone}`}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-[#C9A227] rounded-xl text-sm font-semibold text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-phone-line text-[#C9A227]" />
                Appeler
              </a>
              <button
                onClick={() => setActiveTab("contact")}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-mail-line" />
                Contacter
              </button>
              <ShareButton
                title={PROMOTEUR.nom}
                description={PROMOTEUR.slogan}
                variant="full"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-700 p-4 text-center hover:border-[#C9A227]/40 transition-colors">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/10 mx-auto mb-2">
                <i className={`${s.icon} text-[#C9A227] text-base`} />
              </div>
              <p className="text-xl font-bold text-[#0A2342] dark:text-white">{s.value}</p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Stats visuelles avancées */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Répartition par type */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="text-sm font-bold text-[#0A2342] dark:text-white mb-5 flex items-center gap-2">
              <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#C9A227]/10">
                <i className="ri-pie-chart-2-line text-[#C9A227] text-xs" />
              </div>
              Répartition du portfolio par type
            </h3>
            {[
              { label: "Résidence", pct: 62, count: 14, color: "bg-[#0A2342]" },
              { label: "Lotissement", pct: 18, count: 4, color: "bg-[#C9A227]" },
              { label: "Local commercial", pct: 12, count: 3, color: "bg-emerald-500" },
              { label: "Immeuble", pct: 8, count: 2, color: "bg-rose-400" },
            ].map((item) => (
              <div key={item.label} className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{item.count} projets</span>
                    <span className="text-xs font-bold text-[#0A2342] dark:text-white">{item.pct}%</span>
                  </div>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-700 ${item.color}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Performance livraison */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="text-sm font-bold text-[#0A2342] dark:text-white mb-5 flex items-center gap-2">
              <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#C9A227]/10">
                <i className="ri-bar-chart-grouped-line text-[#C9A227] text-xs" />
              </div>
              Livraisons par année
            </h3>
            {[
              { annee: "2021", projets: 3, pct: 43 },
              { annee: "2022", projets: 4, pct: 57 },
              { annee: "2023", projets: 6, pct: 86 },
              { annee: "2024", projets: 7, pct: 100 },
              { annee: "2025", projets: 5, pct: 71, en_cours: true },
            ].map((item) => (
              <div key={item.annee} className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{item.annee}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{item.projets} projet{item.projets > 1 ? "s" : ""}</span>
                    {item.en_cours && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#C9A227]/20 text-[#C9A227]">En cours</span>
                    )}
                  </div>
                </div>
                <div className="h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-700 ${item.en_cours ? "bg-[#C9A227]" : "bg-[#0A2342]"}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}

            {/* Taux de satisfaction */}
            <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0A2342] dark:text-white">Taux de satisfaction client</p>
                  <p className="text-xs text-gray-400 mt-0.5">Basé sur 248 évaluations post-livraison</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-emerald-600">98%</p>
                  <div className="flex gap-0.5 justify-end mt-0.5">
                    {[1,2,3,4,5].map((n) => (
                      <div key={n} className="w-3 h-3 flex items-center justify-center">
                        <i className="ri-star-fill text-[#C9A227] text-[10px]" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Présentation + Certifications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-base font-bold text-[#0A2342] mb-3">À propos</h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{PROMOTEUR.description}</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Registre Commercial", value: PROMOTEUR.rc, icon: "ri-file-list-3-line" },
                { label: "NIF", value: PROMOTEUR.nif, icon: "ri-bank-card-line" },
                { label: "NIS", value: PROMOTEUR.nis, icon: "ri-fingerprint-line" },
                { label: "Capital social", value: PROMOTEUR.capital, icon: "ri-money-dollar-circle-line" },
              ].map((info) => (
                <div key={info.label} className="bg-[#F5F5F5] rounded-xl p-3.5 flex items-start gap-2.5">
                  <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/10 shrink-0 mt-0.5">
                    <i className={`${info.icon} text-[#0A2342] text-sm`} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">{info.label}</p>
                    <p className="text-xs font-semibold text-[#0A2342] font-mono">{info.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {/* Coordonnées */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-bold text-[#0A2342] text-sm mb-3">Coordonnées</h3>
              <div className="space-y-2.5">
                {[
                  { icon: "ri-map-pin-2-line", value: PROMOTEUR.adresse },
                  { icon: "ri-phone-line", value: PROMOTEUR.telephone },
                  { icon: "ri-smartphone-line", value: PROMOTEUR.mobile },
                  { icon: "ri-mail-line", value: PROMOTEUR.email },
                  { icon: "ri-global-line", value: PROMOTEUR.siteWeb },
                ].map((row) => (
                  <div key={row.icon} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                      <i className={`${row.icon} text-[#C9A227] text-sm`} />
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{row.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-bold text-[#0A2342] text-sm mb-3">Certifications & Agréments</h3>
              <div className="space-y-3">
                {PROMOTEUR.certifications.map((cert) => (
                  <div key={cert.label} className="flex items-start gap-2.5">
                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-emerald-100 shrink-0 mt-0.5">
                      <i className={`${cert.icon} text-emerald-600 text-xs`} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0A2342]">{cert.label}</p>
                      <p className="text-[10px] text-gray-400">{cert.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Valeurs */}
        <div>
          <h2 className="text-base font-bold text-[#0A2342] mb-4">Nos valeurs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VALEURS.map((v) => (
              <div key={v.titre} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342] mb-4">
                  <i className={`${v.icon} text-[#C9A227] text-lg`} />
                </div>
                <h3 className="font-bold text-[#0A2342] text-sm mb-2">{v.titre}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Onglets principaux */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-gray-100">
            {[
              { key: "projets", label: "Catalogue projets", icon: "ri-building-2-line" },
              { key: "biens", label: `Biens disponibles (${biensDisponibles})`, icon: "ri-home-4-line" },
              { key: "livres", label: "Projets livrés", icon: "ri-medal-line" },
              { key: "avis", label: `Avis clients (${AVIS.length})`, icon: "ri-star-line" },
              { key: "equipe", label: "Équipe dirigeante", icon: "ri-team-line" },
              { key: "histoire", label: "Notre histoire", icon: "ri-history-line" },
              { key: "contact", label: "Contacter", icon: "ri-mail-send-line" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabKey)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab.key ? "text-[#C9A227] border-b-2 border-[#C9A227] bg-[#C9A227]/5" : "text-gray-400 hover:text-[#0A2342]"}`}
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className={tab.icon} />
                </div>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Biens disponibles */}
            {activeTab === "biens" && (
              <div className="space-y-4">
                {tousLesBiens.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-10">Aucun bien enregistré pour ce promoteur</p>
                ) : (
                  <BiensFiltres
                    biens={tousLesBiens}
                    onReserver={(bien) => { setModalBien(bien); setModalMode("reservation"); }}
                    onDemanderVisite={(bien) => { setModalBien(bien); setModalMode("visite"); }}
                  />
                )}
              </div>
            )}

            {/* Projets */}
            {activeTab === "projets" && (
              <div className="space-y-5">
                {/* Filtres */}
                <div className="flex flex-wrap gap-2">
                  {typesUniques.map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilterType(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap capitalize ${filterType === t ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                    >
                      {t === "tous" ? `Tous (${tousLesProjets.length})` : t}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projetsFiltres.map((p) => (
                    <Link
                      key={p.id}
                      to={`/projet/${p.id}`}
                      className="group rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer block bg-white"
                    >
                      <div className="relative h-44 overflow-hidden">
                        <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.disponibilite === "Disponible" ? "bg-emerald-500 text-white" : "bg-gray-700 text-white"}`}>
                            {p.disponibilite}
                          </span>
                        </div>
                        <div className="absolute top-3 right-3 bg-[#0A2342]/80 rounded-full px-2.5 py-1">
                          <span className="text-xs font-bold text-white">{p.avancement}%</span>
                        </div>
                      </div>
                      <div className="p-4">
                        <p className="text-sm font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                        <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                          <i className="ri-map-pin-line text-[#C9A227]" />{p.wilaya} — {p.commune}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-sm font-bold text-[#C9A227]">{formatPrix(p.prixMin)}</span>
                          <span className="text-xs bg-[#0A2342]/5 text-[#0A2342] px-2 py-0.5 rounded-md font-medium">{p.type}</span>
                        </div>
                        {/* Avancement bar */}
                        <div className="mt-3 h-1 bg-gray-100 rounded-full">
                          <div className="h-1 bg-[#C9A227] rounded-full" style={{ width: `${p.avancement}%` }} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {projetsFiltres.length === 0 && (
                  <div className="py-12 text-center text-gray-400 text-sm">Aucun projet dans cette catégorie</div>
                )}
              </div>
            )}

            {/* Avis */}
            {activeTab === "avis" && (
              <div className="space-y-5">
                {/* Note globale */}
                <div className="flex items-center gap-6 p-5 bg-[#0A2342]/5 rounded-2xl">
                  <div className="text-center shrink-0">
                    <p className="text-4xl font-bold text-[#0A2342]">{noteGlobale}</p>
                    <div className="flex gap-0.5 justify-center mt-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div key={n} className="w-4 h-4 flex items-center justify-center">
                          <i className={n <= Math.round(Number(noteGlobale)) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-[#C9A227]"} />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{AVIS.length} avis vérifiés</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((n) => {
                      const count = AVIS.filter((a) => a.note === n).length;
                      const pct = Math.round((count / AVIS.length) * 100);
                      return (
                        <div key={n} className="flex items-center gap-2 text-xs">
                          <span className="text-gray-400 w-4 text-right shrink-0">{n}</span>
                          <div className="w-4 h-4 flex items-center justify-center shrink-0">
                            <i className="ri-star-fill text-[#C9A227]" />
                          </div>
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-1.5 bg-[#C9A227] rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-gray-400 w-8 text-right shrink-0">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {AVIS.map((avis, idx) => (
                    <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#0A2342]/10 flex items-center justify-center shrink-0">
                            <span className="text-[#0A2342] font-bold text-sm">{avis.nom.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#0A2342]">{avis.nom}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <div key={n} className="w-3 h-3 flex items-center justify-center">
                                    <i className={n <= avis.note ? "ri-star-fill text-[#C9A227] text-xs" : "ri-star-line text-[#C9A227] text-xs"} />
                                  </div>
                                ))}
                              </div>
                              <span className="text-[10px] text-gray-400">{avis.date}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1 whitespace-nowrap">
                            <i className="ri-shield-check-line" /> Acquéreur vérifié
                          </span>
                          <span className="text-[10px] text-gray-400">{avis.projet}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{avis.texte}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Équipe */}
            {activeTab === "equipe" && (
              <div className="space-y-5">
                <p className="text-sm text-gray-500">Une équipe de professionnels expérimentés au service de vos projets immobiliers.</p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {EQUIPE.map((e) => (
                    <div key={e.nom} className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden mx-auto mb-3">
                        <img src={e.img} alt={e.nom} className="w-full h-full object-cover object-top" />
                      </div>
                      <p className="text-sm font-bold text-[#0A2342]">{e.nom}</p>
                      <p className="text-xs text-[#C9A227] font-medium mt-0.5">{e.poste}</p>
                    </div>
                  ))}
                </div>

                {/* Recrutement */}
                <div className="bg-[#0A2342]/5 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342] shrink-0">
                    <i className="ri-user-add-line text-[#C9A227] text-lg" />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-sm font-bold text-[#0A2342]">Rejoignez notre équipe</p>
                    <p className="text-xs text-gray-500 mt-0.5">IMMOTEC recrute régulièrement des talents dans l'immobilier, la construction et le commercial.</p>
                  </div>
                  <a
                    href={`mailto:${PROMOTEUR.email}?subject=Candidature spontanée`}
                    className="shrink-0 px-5 py-2.5 bg-[#0A2342] text-white font-bold rounded-xl text-sm hover:bg-[#0d2d54] cursor-pointer whitespace-nowrap transition-colors"
                  >
                    Postuler
                  </a>
                </div>
              </div>
            )}

            {/* Projets livrés */}
            {activeTab === "livres" && <ProjetsLivres />}

            {/* Contact */}
            {activeTab === "contact" && (
              <ContactPromoteur
                nomPromoteur={PROMOTEUR.nom}
                email={PROMOTEUR.email}
              />
            )}

            {/* Histoire */}
            {activeTab === "histoire" && (
              <div className="space-y-5">
                <p className="text-sm text-gray-500 leading-relaxed">
                  Depuis sa création en 2008, le Groupe IMMOTEC a construit sa réputation sur la qualité, la transparence et l'engagement envers ses clients. Retour sur 16 années de développement immobilier en Algérie.
                </p>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[#C9A227]/20" />
                  <div className="space-y-0">
                    {TIMELINE.map((t, idx) => (
                      <div key={t.annee} className="relative flex items-start gap-6 pl-12 pb-8">
                        <div className="absolute left-0 w-8 h-8 rounded-full bg-[#0A2342] flex items-center justify-center shrink-0 border-2 border-white">
                          {idx === TIMELINE.length - 1 ? (
                            <i className="ri-star-fill text-[#C9A227] text-xs" />
                          ) : (
                            <div className="w-2 h-2 bg-[#C9A227] rounded-full" />
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#C9A227] bg-[#C9A227]/10 px-2.5 py-1 rounded-full">{t.annee}</span>
                          <p className="text-sm text-gray-600 mt-2 leading-relaxed">{t.event}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CTA Contact */}
        <div className="bg-[#0A2342] rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-white font-bold text-xl mb-2">Intéressé par un projet IMMOTEC ?</h3>
            <p className="text-white/60 text-sm">Contactez notre équipe commerciale pour obtenir une étude personnalisée et un accompagnement complet.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={`tel:${PROMOTEUR.mobile}`}
              className="flex items-center gap-2 px-5 py-3 bg-white text-[#0A2342] font-bold rounded-xl hover:bg-gray-100 cursor-pointer whitespace-nowrap transition-colors text-sm"
            >
              <i className="ri-phone-line" />
              Appeler maintenant
            </a>
            <Link
              to="/promotions"
              className="flex items-center gap-2 px-5 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] cursor-pointer whitespace-nowrap transition-colors text-sm"
            >
              <i className="ri-building-2-line" />
              Voir nos projets
            </Link>
          </div>
        </div>
      </div>

      <Footer />

      {/* Modal contact bien */}
      {modalBien && (
        <FormulaireContact
          bien={modalBien}
          nomProjet={projetsPromo.find((p) => p.biens.some((b) => b.id === modalBien.id))?.nom ?? ""}
          mode={modalMode}
          onClose={() => setModalBien(null)}
        />
      )}
    </div>
  );
}
