import { useState, useMemo } from "react";
import type React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { Promoteur } from "@/mocks/promoteurs";
import { usePromoteurs } from "@/hooks/usePromoteurs";

const TYPES_FILTER = ["Tous", "Résidence", "Lotissement", "Local commercial", "Immeuble"];
const ZONE_FILTER = ["Toutes", "Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza"];

function formatPrice(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M DA`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K DA`;
  return `${n} DA`;
}

function StarRating({ note }: { note: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <i key={s} className={`text-xs ${s <= Math.round(note) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-300"}`} />
      ))}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string | React.ReactNode; value: string | number; color: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3 text-center">
      <div className={`w-8 h-8 flex items-center justify-center rounded-lg mx-auto mb-1.5 ${color}`}>
        <i className={`${icon} text-sm`} />
      </div>
      <p className="text-sm font-bold text-[#0A2342]">{value}</p>
      <p className="text-[9px] text-gray-400 uppercase tracking-wider mt-0.5">{label}</p>
    </div>
  );
}

function ScoreCredibilite({ promoteur }: { promoteur: Promoteur }) {
  const taux = promoteur.nbBiensTotal > 0 ? Math.round((promoteur.nbBiensVendus / promoteur.nbBiensTotal) * 100) : 0;
  // Calcul score : 40% taux vente + 35% note/5 + 25% ancienneté
  const anciennete = new Date().getFullYear() - parseInt(promoteur.dateCreation);
  const scoreAnciennete = Math.min(anciennete / 20, 1) * 100;
  const score = Math.round(taux * 0.4 + (promoteur.note / 5) * 100 * 0.35 + scoreAnciennete * 0.25);
  const level = score >= 85 ? { label: "Excellent", color: "text-emerald-700", bg: "bg-emerald-50", bar: "bg-emerald-500", icon: "ri-shield-check-fill" }
    : score >= 70 ? { label: "Très fiable", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5", bar: "bg-[#0A2342]", icon: "ri-shield-check-line" }
    : { label: "Fiable", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10", bar: "bg-[#C9A227]", icon: "ri-shield-line" };

  return (
    <div className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl ${level.bg}`}>
      <div className="w-5 h-5 flex items-center justify-center shrink-0">
        <i className={`${level.icon} ${level.color} text-sm`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <span className={`text-[9px] font-bold ${level.color}`}>{level.label}</span>
          <span className={`text-[9px] font-bold ${level.color}`}>{score}/100</span>
        </div>
        <div className="h-1 bg-white/60 rounded-full overflow-hidden">
          <div className={`h-1 rounded-full ${level.bar}`} style={{ width: `${score}%` }} />
        </div>
      </div>
    </div>
  );
}

function PromoteurCard({ promoteur, view }: { promoteur: Promoteur; view: "grid" | "list" }) {
  const { t } = useTranslation();
  const taux = promoteur.nbBiensTotal > 0 ? Math.round((promoteur.nbBiensVendus / promoteur.nbBiensTotal) * 100) : 0;

  if (view === "list") {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-5 flex gap-5 hover:border-[#C9A227]/40 transition-all group">
        <div className="w-48 h-32 rounded-xl overflow-hidden shrink-0">
          <img src={promoteur.image} alt={promoteur.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]">
                  <i className={`${promoteur.logo} text-[#C9A227] text-sm`} />
                </div>
                <h3 className="text-sm font-bold text-[#0A2342] group-hover:text-[#C9A227] transition-colors">{promoteur.nom}</h3>
                {promoteur.certifCNL && <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded">CNL</span>}
                {promoteur.certifLPA && <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-bold rounded">LPA</span>}
              </div>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <i className="ri-map-pin-line text-[#C9A227] text-xs" />{promoteur.ville}, {promoteur.wilaya}
                <span className="mx-1">·</span>
                <i className="ri-calendar-line text-gray-300 text-xs" />Depuis {promoteur.dateCreation}
              </p>
            </div>
            <div className="text-right shrink-0">
              <StarRating note={promoteur.note} />
              <p className="text-[9px] text-gray-400 mt-0.5">{promoteur.nbAvis} avis</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 line-clamp-2 mb-3">{promoteur.description}</p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {promoteur.zones.map((z) => (
              <span key={z} className="px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] text-[9px] font-semibold rounded-full">{z}</span>
            ))}
            {promoteur.types.map((t) => (
              <span key={t} className="px-2 py-0.5 bg-[#C9A227]/10 text-[#C9A227] text-[9px] font-semibold rounded-full">{t}</span>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <div>
                <div className="flex justify-between text-[9px] text-gray-400 mb-1">
                  <span>Biens vendus</span>
                  <span className="font-bold text-emerald-600">{taux}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-1.5 bg-emerald-400 rounded-full" style={{ width: `${taux}%` }} />
                </div>
              </div>
              <ScoreCredibilite promoteur={promoteur} />
            </div>
            <Link to={`/promoteurs/${promoteur.id}`}
              className="px-4 py-2 bg-[#0A2342] text-white text-xs font-bold rounded-xl hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap">
              {t("promoteurs.card.viewProfile")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all group">
      <div className="relative h-40 overflow-hidden">
        <img src={promoteur.image} alt={promoteur.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              <i className={`${promoteur.logo} text-white text-sm`} />
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-sm leading-tight truncate">{promoteur.nom}</p>
              <p className="text-white/70 text-[9px] flex items-center gap-1">
                <i className="ri-map-pin-line text-[9px]" />{promoteur.ville}
              </p>
            </div>
          </div>
        </div>
        <div className="absolute top-3 right-3 flex gap-1">
          {promoteur.certifCNL && <span className="px-1.5 py-0.5 bg-emerald-500 text-white text-[9px] font-bold rounded">CNL</span>}
          {promoteur.certifLPA && <span className="px-1.5 py-0.5 bg-indigo-500 text-white text-[9px] font-bold rounded">LPA</span>}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <StarRating note={promoteur.note} />
            <span className="text-xs font-bold text-[#0A2342]">{promoteur.note}</span>
            <span className="text-[9px] text-gray-400">({promoteur.nbAvis})</span>
          </div>
          <span className="text-[9px] text-gray-400">Depuis {promoteur.dateCreation}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          <StatCard icon="ri-building-2-line" label={t("promoteurs.card.projects")} value={promoteur.nbProjets} color="bg-[#0A2342]/10 text-[#0A2342]" />
          <StatCard icon="ri-key-line" label={t("promoteurs.card.available")} value={promoteur.nbBiensDisponibles} color="bg-emerald-50 text-emerald-600" />
          <StatCard icon="ri-price-tag-3-line" label={t("promoteurs.card.avgPrice")} value={formatPrice(promoteur.prixMoyenM2)} color="bg-[#C9A227]/10 text-[#C9A227]" />
        </div>

        <div className="mb-3">
          <div className="flex justify-between text-[9px] text-gray-400 mb-1">
            <span>Taux de vente</span>
            <span className="font-bold text-emerald-600">{taux}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-1.5 rounded-full transition-all" style={{ width: `${taux}%`, background: "linear-gradient(90deg,#0A2342,#C9A227)" }} />
          </div>
        </div>

        {/* Score crédibilité */}
        <div className="mb-3">
          <p className="text-[9px] text-gray-400 uppercase font-semibold mb-1">{t("promoteurs.detail.rating")}</p>
          <ScoreCredibilite promoteur={promoteur} />
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          {promoteur.zones.slice(0, 3).map((z) => (
            <span key={z} className="px-2 py-0.5 bg-gray-50 text-gray-600 text-[9px] font-semibold rounded-full">{z}</span>
          ))}
        </div>

        <div className="flex gap-2">
          <Link to={`/promoteurs/${promoteur.id}`}
            className="flex-1 text-center py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap">
            {t("promoteurs.card.viewProfile")}
          </Link>
          <Link to={`/promoteur-public/${promoteur.id}`}
            className="w-10 h-9 flex items-center justify-center bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] rounded-xl transition-colors cursor-pointer"
            title="Espace public promoteur"
          >
            <i className="ri-store-2-line text-sm" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PromoteursPage() {
  const { t } = useTranslation();
  const { promoteurs } = usePromoteurs();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [zoneFilter, setZoneFilter] = useState("Toutes");
  const [certifFilter, setCertifFilter] = useState<"tous" | "cnl" | "lpa">("tous");
  const [sortBy, setSortBy] = useState<"note" | "projets" | "biens">("note");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selectedPromoteur, setSelectedPromoteur] = useState<Promoteur | null>(null);

  const filtered = useMemo(() => {
    let list = [...promoteurs];
    if (search) list = list.filter((p) => p.nom.toLowerCase().includes(search.toLowerCase()) || p.wilaya.toLowerCase().includes(search.toLowerCase()));
    if (typeFilter !== "Tous") list = list.filter((p) => p.types.includes(typeFilter));
    if (zoneFilter !== "Toutes") list = list.filter((p) => p.zones.includes(zoneFilter) || p.wilaya === zoneFilter);
    if (certifFilter === "cnl") list = list.filter((p) => p.certifCNL);
    if (certifFilter === "lpa") list = list.filter((p) => p.certifLPA);
    list.sort((a, b) => {
      if (sortBy === "note") return b.note - a.note;
      if (sortBy === "projets") return b.nbProjets - a.nbProjets;
      return b.nbBiensDisponibles - a.nbBiensDisponibles;
    });
    return list;
  }, [search, typeFilter, zoneFilter, certifFilter, sortBy]);

  const totalProjets = promoteurs.reduce((a, p) => a + p.nbProjets, 0);
  const totalBiens = promoteurs.reduce((a, p) => a + p.nbBiensDisponibles, 0);
  const totalWilayas = new Set(promoteurs.flatMap((p) => p.zones)).size;

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative h-72 flex items-end pb-8">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=professional%20real%20estate%20developer%20conference%20meeting%20Algeria%20business%20architecture%20award%20ceremony%20modern%20corporate%20event%20prestigious&width=1920&height=500&seq=proms-banner&orientation=landscape"
            alt="Promoteurs immobiliers Algérie"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0A2342]/80" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full pt-20">
          <nav className="flex items-center gap-2 text-white/50 text-xs mb-3 flex-wrap">
            <Link to="/" className="hover:text-white">{t("projet.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white">{t("promoteurs.title")}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 animate-[fadeInUp_0.5s_ease]">
            {t("promoteurs.title").split(" ").slice(0, 1).join(" ")} <span className="text-[#C9A227]">{t("promoteurs.title").split(" ").slice(1).join(" ")}</span>
          </h1>
          <div className="flex flex-wrap gap-6 animate-[fadeInUp_0.6s_ease]">
            {[
              { icon: "ri-user-star-line", val: `${promoteurs.length}`, label: t("promoteurs.count") },
              { icon: "ri-building-2-line", val: `${totalProjets}+`, label: t("promoteurs.detail.totalProjects") },
              { icon: "ri-key-line", val: `${totalBiens.toLocaleString()}`, label: t("promoteurs.detail.availableGoods") },
              { icon: "ri-map-pin-line", val: `${totalWilayas}`, label: t("promoteurs.detail.operatingZones") },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
                  <i className={`${s.icon} text-[#C9A227] text-sm`} />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{s.val}</p>
                  <p className="text-white/50 text-[10px]">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Filtres */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-8 animate-[fadeInDown_0.4s_ease]">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Recherche */}
            <div className="relative flex-1 min-w-52">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("promoteurs.search")}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            {/* Type */}
            <div className="flex gap-1 flex-wrap">
              {TYPES_FILTER.map((t) => (
                <button key={t} onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${typeFilter === t ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                  {t}
                </button>
              ))}
            </div>

            {/* Zone */}
            <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)}
              className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white">
              {ZONE_FILTER.map((z) => <option key={z} value={z}>{z === "Toutes" ? "Toutes les zones" : z}</option>)}
            </select>

            {/* Certif */}
            <div className="flex gap-1">
              {([["tous", "Tous"], ["cnl", "CNL"], ["lpa", "LPA"]] as [string, string][]).map(([val, label]) => (
                <button key={val} onClick={() => setCertifFilter(val as "tous" | "cnl" | "lpa")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${certifFilter === val ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Sort + view */}
            <div className="ml-auto flex items-center gap-2">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "note" | "projets" | "biens")}
                className="px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none cursor-pointer bg-white">
                <option value="note">{t("promoteurs.sort.note")}</option>
                <option value="projets">{t("promoteurs.sort.projets")}</option>
                <option value="biens">{t("promoteurs.detail.availableGoods")}</option>
              </select>
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                {(["grid", "list"] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)}
                    className={`w-8 h-7 flex items-center justify-center rounded-md transition-all cursor-pointer ${view === v ? "bg-white text-[#0A2342]" : "text-gray-400"}`}>
                    <i className={v === "grid" ? "ri-grid-line text-sm" : "ri-list-unordered text-sm"} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CTA Comparateur */}
        <div className="flex items-center justify-between gap-4 mb-6 p-4 bg-[#C9A227]/5 border border-[#C9A227]/20 rounded-2xl reveal">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
              <i className="ri-scales-3-line text-[#C9A227] text-lg" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0A2342]">Comparer des promoteurs côte à côte</p>
              <p className="text-xs text-gray-500">Statistiques, zones, types de biens et avis clients</p>
            </div>
          </div>
          <Link
            to="/comparateur-promoteurs"
            className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-scales-3-line" />
            Ouvrir le comparateur
          </Link>
        </div>

        {/* Résultats */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-gray-500">
            <span className="font-bold text-[#0A2342]">{filtered.length}</span> {t("promoteurs.count")}
          </p>
        </div>

        {view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {filtered.map((p, idx) => (
              <div key={p.id} className={`reveal delay-${Math.min((idx % 3 + 1) * 100, 300)}`}>
                <PromoteurCard promoteur={p} view="grid" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4 mb-12">
            {filtered.map((p, idx) => (
              <div key={p.id} className={`reveal delay-${Math.min((idx + 1) * 100, 500)}`}>
                <PromoteurCard promoteur={p} view="list" />
              </div>
            ))}
          </div>
        )}

        {/* Section stats globales */}
        <div className="bg-[#0A2342] rounded-2xl p-8 text-white reveal">
          <h2 className="text-xl font-bold mb-2">Le marché promotionnel algérien en chiffres</h2>
          <p className="text-white/60 text-sm mb-8">Données agrégées des promoteurs référencés sur ImmoPromDZ</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: "ri-building-2-line", val: `${promoteurs.reduce((a, p) => a + p.nbProjets, 0)}`, label: "Projets réalisés", sub: "depuis 2000" },
              { icon: "ri-home-line", val: `${promoteurs.reduce((a, p) => a + p.nbBiensTotal, 0).toLocaleString()}`, label: "Logements construits", sub: "toutes catégories" },
              { icon: "ri-percent-line", val: `${Math.round(promoteurs.reduce((a, p) => a + (p.nbBiensVendus / p.nbBiensTotal * 100), 0) / promoteurs.length)}%`, label: "Taux de vente moyen", sub: "sur tous projets" },
              { icon: "ri-star-fill", val: `${(promoteurs.reduce((a, p) => a + p.note, 0) / promoteurs.length).toFixed(1)}/5`, label: "Note moyenne", sub: `${promoteurs.reduce((a, p) => a + p.nbAvis, 0)} avis clients` },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 mx-auto mb-3">
                  <i className={`${s.icon} text-[#C9A227] text-xl`} />
                </div>
                <p className="text-2xl font-bold text-[#C9A227]">{s.val}</p>
                <p className="text-sm text-white/80 font-semibold mt-0.5">{s.label}</p>
                <p className="text-xs text-white/40">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal détail promoteur */}
      {selectedPromoteur && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedPromoteur(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-48 overflow-hidden rounded-t-2xl">
              <img src={selectedPromoteur.image} alt={selectedPromoteur.nom} className="w-full h-full object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 to-transparent" />
              <button onClick={() => setSelectedPromoteur(null)} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-white/20 rounded-full text-white hover:bg-white/40 cursor-pointer"><i className="ri-close-line" /></button>
            </div>
            <div className="p-6">
              <h2 className="text-lg font-bold text-[#0A2342] mb-1">{selectedPromoteur.nom}</h2>
              <p className="text-xs text-gray-400 mb-4">{selectedPromoteur.adresse}</p>
              <p className="text-sm text-gray-600 leading-relaxed">{selectedPromoteur.description}</p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
