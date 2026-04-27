import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { annuaireWilayas, WilayaAnnuaire } from "@/mocks/annuaireWilayas";

const REGIONS = ["Toutes", "Centre", "Est", "Ouest", "Sud"];

const REGION_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  Centre: { bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-400" },
  Est: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  Ouest: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  Sud: { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500" },
};

function formatPrix(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M DA/m²`;
  return `${(n / 1_000).toFixed(0)}K DA/m²`;
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? "bg-emerald-500" : score >= 60 ? "bg-[#C9A227]" : "bg-gray-300";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-1.5 rounded-full transition-all ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-[10px] font-bold text-gray-500 w-7 text-right">{score}</span>
    </div>
  );
}

function WilayaCard({ wilaya, onClick }: { wilaya: WilayaAnnuaire; onClick: () => void }) {
  const { t } = useTranslation();
  const regionCfg = REGION_COLORS[wilaya.region];
  const variation = wilaya.variationAnnuelle;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer group"
    >
      <div className="relative h-44 overflow-hidden">
        <img src={wilaya.image} alt={wilaya.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 via-[#0A2342]/20 to-transparent" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${regionCfg.bg} ${regionCfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${regionCfg.dot}`} />
            {wilaya.region}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 bg-white/20 backdrop-blur-sm text-white text-[10px] font-bold rounded-lg">
            W.{wilaya.code}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-bold text-lg leading-tight">{wilaya.nom}</h3>
          <p className="text-white/70 text-xs">{wilaya.nbProjetsActifs} {t("aw.card.projetsActifs")} · {wilaya.nbPromoteurs} {t("aw.card.promoteurs")}</p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-semibold">{t("aw.card.prixMedian")}</p>
            <p className="text-base font-bold text-[#0A2342]">{formatPrix(wilaya.prixMedianM2)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400 uppercase font-semibold">{t("aw.card.variation")}</p>
            <p className={`text-sm font-bold flex items-center gap-1 justify-end ${variation >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              <i className={variation >= 0 ? "ri-arrow-up-line text-xs" : "ri-arrow-down-line text-xs"} />
              {variation >= 0 ? "+" : ""}{variation}%
            </p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[10px] text-gray-400 mb-1">
            <span>{t("aw.card.tauxVente")}</span>
            <span className="font-bold text-emerald-600">{wilaya.tauxVente}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-1.5 rounded-full" style={{ width: `${wilaya.tauxVente}%`, background: "linear-gradient(90deg,#0A2342,#C9A227)" }} />
          </div>
        </div>

        <div>
          <p className="text-[10px] text-gray-400 uppercase font-semibold mb-1">{t("aw.card.score")}</p>
          <ScoreBar score={wilaya.scoreActivite} />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { val: wilaya.nbBiensDisponibles.toLocaleString(), label: t("aw.card.biensDispo") },
            { val: wilaya.nbPromoteurs.toString(), label: t("aw.card.promoteurs") },
            { val: wilaya.nbProjetsActifs.toString(), label: t("aw.card.projetsActifs") },
          ].map((s) => (
            <div key={s.label} className="bg-gray-50 rounded-xl p-2 text-center">
              <p className="text-sm font-bold text-[#0A2342]">{s.val}</p>
              <p className="text-[9px] text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1">
          {wilaya.typesPopulaires.slice(0, 3).map((tp) => (
            <span key={tp} className="px-2 py-0.5 bg-[#C9A227]/10 text-[#C9A227] text-[9px] font-semibold rounded-full">{tp}</span>
          ))}
        </div>

        <button className="w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
          {t("aw.card.viewProjects")}
        </button>
      </div>
    </div>
  );
}

function WilayaDetail({ wilaya, onClose }: { wilaya: WilayaAnnuaire; onClose: () => void }) {
  const { t } = useTranslation();
  const regionCfg = REGION_COLORS[wilaya.region];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-52 overflow-hidden rounded-t-2xl">
          <img src={wilaya.image} alt={wilaya.nom} className="w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/90 via-[#0A2342]/30 to-transparent" />
          <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/40 cursor-pointer">
            <i className="ri-close-line" />
          </button>
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-2">
              <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${regionCfg.bg} ${regionCfg.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${regionCfg.dot}`} />{wilaya.region}
              </span>
              <span className="px-2 py-1 bg-white/20 text-white text-[10px] rounded-lg">{t("aw.detail.wilayaNo")}{wilaya.code}</span>
            </div>
            <h2 className="text-2xl font-bold text-white">{wilaya.nom}</h2>
            <p className="text-white/60 text-xs mt-0.5">{wilaya.communesPrincipales.join(" · ")}</p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-gray-600 leading-relaxed">{wilaya.description}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: t("aw.card.prixMedian"), val: formatPrix(wilaya.prixMedianM2), icon: "ri-price-tag-3-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
              { label: t("aw.card.variation"), val: `${wilaya.variationAnnuelle >= 0 ? "+" : ""}${wilaya.variationAnnuelle}%`, icon: "ri-line-chart-line", color: wilaya.variationAnnuelle >= 0 ? "text-emerald-600" : "text-rose-600", bg: wilaya.variationAnnuelle >= 0 ? "bg-emerald-50" : "bg-rose-50" },
              { label: t("aw.card.biensDispo"), val: wilaya.nbBiensDisponibles.toLocaleString(), icon: "ri-home-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
              { label: t("aw.card.tauxVente"), val: `${wilaya.tauxVente}%`, icon: "ri-percent-line", color: "text-emerald-600", bg: "bg-emerald-50" },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-gray-50 rounded-xl p-3 text-center">
                <div className={`w-8 h-8 flex items-center justify-center rounded-xl mx-auto mb-2 ${kpi.bg}`}>
                  <i className={`${kpi.icon} ${kpi.color} text-sm`} />
                </div>
                <p className={`text-base font-bold ${kpi.color}`}>{kpi.val}</p>
                <p className="text-[10px] text-gray-400">{kpi.label}</p>
              </div>
            ))}
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#0A2342] mb-3 flex items-center gap-2">
              <i className="ri-medal-line text-[#C9A227]" />
              {t("aw.detail.topPromoteurs")}
            </h4>
            <div className="space-y-2">
              {wilaya.topPromoteurs.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold shrink-0 ${i === 0 ? "bg-[#C9A227] text-white" : i === 1 ? "bg-gray-200 text-gray-600" : "bg-gray-100 text-gray-500"}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#0A2342] truncate">{p.nom}</p>
                    <p className="text-[10px] text-gray-400">{p.nbProjets} {t("aw.detail.projects")}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <i className="ri-star-fill text-[#C9A227] text-xs" />
                    <span className="text-xs font-bold text-[#0A2342]">{p.note}</span>
                  </div>
                  <Link to={`/promoteurs/${p.id}`}
                    className="shrink-0 px-3 py-1.5 bg-[#0A2342] text-white text-[10px] font-bold rounded-lg hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}>
                    {t("aw.detail.view")}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#0A2342] mb-3">{t("aw.detail.typesPopulaires")}</h4>
            <div className="flex flex-wrap gap-2">
              {wilaya.typesPopulaires.map((tp) => (
                <span key={tp} className="px-3 py-1.5 bg-[#C9A227]/10 text-[#C9A227] text-xs font-semibold rounded-xl">{tp}</span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#0A2342] mb-3">{t("aw.detail.communes")}</h4>
            <div className="flex flex-wrap gap-2">
              {wilaya.communesPrincipales.map((c) => (
                <span key={c} className="flex items-center gap-1 px-3 py-1.5 bg-[#0A2342]/5 text-[#0A2342] text-xs font-semibold rounded-xl">
                  <i className="ri-map-pin-line text-[10px] text-[#C9A227]" />
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <p className="text-sm font-bold text-[#0A2342]">{t("aw.detail.scoreActivite")}</p>
              <span className="text-sm font-bold text-[#C9A227]">{wilaya.scoreActivite}/100</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-3 rounded-full transition-all" style={{ width: `${wilaya.scoreActivite}%`, background: "linear-gradient(90deg,#0A2342,#C9A227)" }} />
            </div>
          </div>

          <div className="flex gap-3">
            <Link to={`/recherche?wilaya=${wilaya.nom}`}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
              onClick={(e) => e.stopPropagation()}>
              <i className="ri-search-line" />
              {t("aw.detail.exploreProjects")}
            </Link>
            <Link to="/promoteurs"
              className="flex items-center gap-2 px-5 py-3 border border-[#C9A227]/40 text-[#C9A227] hover:bg-[#C9A227]/5 font-semibold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
              onClick={(e) => e.stopPropagation()}>
              <i className="ri-user-star-line" />
              {t("aw.detail.promoteurs")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AnnuaireWilayasPage() {
  const { t } = useTranslation();
  const [selectedRegion, setSelectedRegion] = useState("Toutes");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"score" | "prix" | "projets">("score");
  const [selectedWilaya, setSelectedWilaya] = useState<WilayaAnnuaire | null>(null);

  const filtered = annuaireWilayas
    .filter((w) => {
      if (selectedRegion !== "Toutes" && w.region !== selectedRegion) return false;
      if (search && !w.nom.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "score") return b.scoreActivite - a.scoreActivite;
      if (sortBy === "prix") return b.prixMedianM2 - a.prixMedianM2;
      return b.nbProjetsActifs - a.nbProjetsActifs;
    });

  const totalProjets = annuaireWilayas.reduce((s, w) => s + w.nbProjetsActifs, 0);
  const totalBiens = annuaireWilayas.reduce((s, w) => s + w.nbBiensDisponibles, 0);
  const avgPrix = Math.round(annuaireWilayas.reduce((s, w) => s + w.prixMedianM2, 0) / annuaireWilayas.length);

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative h-80 flex items-end pb-8">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=Algeria%20map%20regions%20wilayas%20satellite%20aerial%20view%20vast%20country%20Mediterranean%20desert%20mountains%20beautiful%20landscape%20panoramic&width=1920&height=500&seq=annuaire-hero&orientation=landscape"
            alt="Annuaire des wilayas d'Algérie"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0A2342]/80" />
        </div>
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pt-20 animate-[fadeInUp_0.5s_ease]">
          <nav className="flex items-center gap-2 text-white/50 text-xs mb-3 flex-wrap">
            <Link to="/" className="hover:text-white">{t("aw.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white">{t("aw.breadcrumb.page")}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 animate-[fadeInUp_0.5s_ease]">
            {t("aw.hero.title")} <span className="text-[#C9A227]">{t("aw.hero.titleHighlight")}</span> {t("aw.hero.titleSuffix")}
          </h1>
          <p className="text-white/70 text-sm mb-5 max-w-xl animate-[fadeInUp_0.6s_ease]">{t("aw.hero.subtitle")}</p>
          <div className="flex flex-wrap gap-5 animate-[fadeInUp_0.7s_ease]">
            {[
              { icon: "ri-map-pin-2-line", val: `${annuaireWilayas.length}`, label: t("aw.hero.stat.wilayas") },
              { icon: "ri-building-2-line", val: `${totalProjets}`, label: t("aw.hero.stat.projets") },
              { icon: "ri-home-line", val: `${totalBiens.toLocaleString()}`, label: t("aw.hero.stat.biens") },
              { icon: "ri-price-tag-3-line", val: formatPrix(avgPrix), label: t("aw.hero.stat.prix") },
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

        {/* Carte interactive */}
        <div className="mb-8 bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <p className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                <i className="ri-map-2-line text-[#C9A227]" />
                {t("aw.map.title")}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{t("aw.map.subtitle")}</p>
            </div>
            <div className="flex gap-2">
              {(["Centre", "Est", "Ouest"] as const).map((r) => {
                const cfg = REGION_COLORS[r];
                return (
                  <span key={r} className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${cfg.bg} ${cfg.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />{r}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="relative w-full h-72 md:h-96">
            <iframe
              title="Carte des wilayas d'Algérie"
              src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d5921046.822024455!2d3.0!3d28.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sfr!2sdz!4v1714000000000"
              className="w-full h-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="relative w-full h-full">
                {annuaireWilayas.map((w) => {
                  const positions: Record<string, { top: string; left: string }> = {
                    "w-alger": { top: "28%", left: "52%" },
                    "w-oran": { top: "30%", left: "28%" },
                    "w-constantine": { top: "24%", left: "69%" },
                    "w-annaba": { top: "20%", left: "77%" },
                    "w-setif": { top: "26%", left: "65%" },
                    "w-tipaza": { top: "29%", left: "48%" },
                    "w-blida": { top: "31%", left: "50%" },
                    "w-bejaia": { top: "24%", left: "60%" },
                  };
                  const pos = positions[w.id];
                  if (!pos) return null;
                  const regionCfg = REGION_COLORS[w.region];
                  return (
                    <button
                      key={w.id}
                      onClick={() => setSelectedWilaya(w)}
                      style={{ top: pos.top, left: pos.left }}
                      className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group"
                    >
                      <div className={`w-7 h-7 flex items-center justify-center rounded-full border-2 border-white ${regionCfg.dot} shadow-lg group-hover:scale-125 transition-transform`}>
                        <span className="text-white text-[8px] font-bold">{w.code}</span>
                      </div>
                      <div className="hidden group-hover:block absolute top-8 bg-white rounded-lg px-2 py-1 border border-gray-100 whitespace-nowrap z-10">
                        <p className="text-[10px] font-bold text-[#0A2342]">{w.nom}</p>
                        <p className="text-[9px] text-gray-400">{formatPrix(w.prixMedianM2)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-8 reveal">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="relative flex-1 min-w-48">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder={t("aw.filter.search")}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]" />
            </div>
            <div className="flex gap-1 flex-wrap">
              {REGIONS.map((r) => (
                <button key={r} onClick={() => setSelectedRegion(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${selectedRegion === r ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                  {r}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-gray-400">{t("aw.filter.sortBy")}</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "score" | "prix" | "projets")}
                className="px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none cursor-pointer bg-white">
                <option value="score">{t("aw.filter.sort.score")}</option>
                <option value="prix">{t("aw.filter.sort.prix")}</option>
                <option value="projets">{t("aw.filter.sort.projets")}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Résultats */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-gray-500">
            <span className="font-bold text-[#0A2342]">{filtered.length}</span> {filtered.length !== 1 ? t("aw.results.foundPlural") : t("aw.results.found")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-12">
          {filtered.map((w, idx) => (
            <div key={w.id} className={`reveal delay-${Math.min((idx % 4 + 1) * 100, 400)}`}>
              <WilayaCard wilaya={w} onClick={() => setSelectedWilaya(w)} />
            </div>
          ))}
        </div>

        {/* Section comparaison régionale */}
        <div className="bg-[#0A2342] rounded-2xl p-8 text-white reveal">
          <h2 className="text-xl font-bold mb-2">{t("aw.comparatif.title")}</h2>
          <p className="text-white/60 text-sm mb-6">{t("aw.comparatif.subtitle")}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(["Centre", "Est", "Ouest"] as const).map((region) => {
              const regionWilayas = annuaireWilayas.filter((w) => w.region === region);
              const avgPrixRegion = Math.round(regionWilayas.reduce((s, w) => s + w.prixMedianM2, 0) / regionWilayas.length);
              const totalProjetsRegion = regionWilayas.reduce((s, w) => s + w.nbProjetsActifs, 0);
              const cfg = REGION_COLORS[region];
              return (
                <div key={region} className="bg-white/10 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-3 h-3 rounded-full ${cfg.dot}`} />
                    <p className="font-bold text-white">{region} Algérie</p>
                  </div>
                  <p className="text-2xl font-bold text-[#C9A227] mb-0.5">{formatPrix(avgPrixRegion)}</p>
                  <p className="text-white/60 text-xs mb-3">{t("aw.comparatif.prixMoyen")}</p>
                  <div className="flex justify-between text-sm text-white/80">
                    <span>{regionWilayas.length} {t("aw.comparatif.wilayas")}</span>
                    <span>{totalProjetsRegion} {t("aw.comparatif.projets")}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedWilaya && (
        <WilayaDetail wilaya={selectedWilaya} onClose={() => setSelectedWilaya(null)} />
      )}

      <Footer />
    </div>
  );
}
