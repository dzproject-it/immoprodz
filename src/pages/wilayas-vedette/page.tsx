import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { projets } from "@/mocks/projets";
import { wilayas } from "@/mocks/wilayas";

// ─── Données enrichies ────────────────────────────────────────────────────────

const PRIX_MOYEN_M2: Record<string, number> = {
  "Alger": 285000, "Oran": 188000, "Constantine": 168000, "Annaba": 158000,
  "Sétif": 142000, "Blida": 178000, "Tipaza": 162000, "Boumerdès": 172000,
  "Tizi Ouzou": 147000, "Béjaïa": 138000, "Batna": 128000, "Jijel": 120000,
  "Skikda": 130000, "Guelma": 115000, "Tlemcen": 150000, "Mostaganem": 130000,
  "Sidi Bel Abbès": 135000, "Aïn Témouchent": 120000, "Mascara": 112000,
};

// Tendance sur 12 mois : hausse en %
const TENDANCE_12M: Record<string, number> = {
  "Alger": 9.2, "Oran": 7.8, "Constantine": 6.5, "Annaba": 7.1,
  "Sétif": 5.9, "Blida": 8.3, "Tipaza": 10.1, "Boumerdès": 8.7,
  "Tizi Ouzou": 6.8, "Béjaïa": 6.2, "Batna": 5.1, "Jijel": 4.8,
  "Skikda": 5.3, "Guelma": 4.2, "Tlemcen": 6.1, "Mostaganem": 5.7,
  "Sidi Bel Abbès": 5.4, "Aïn Témouchent": 4.9, "Mascara": 4.5,
};

// Historique prix m² sur 6 mois (simulé)
const HISTORIQUE_PRIX: Record<string, number[]> = {
  "Alger":       [245000, 252000, 260000, 268000, 277000, 285000],
  "Oran":        [165000, 170000, 175000, 180000, 184000, 188000],
  "Constantine": [145000, 149000, 154000, 159000, 164000, 168000],
  "Annaba":      [138000, 142000, 147000, 151000, 155000, 158000],
  "Sétif":       [125000, 128000, 132000, 136000, 139000, 142000],
  "Blida":       [152000, 157000, 162000, 167000, 173000, 178000],
  "Tipaza":      [135000, 140000, 147000, 152000, 157000, 162000],
  "Boumerdès":   [145000, 151000, 157000, 162000, 167000, 172000],
  "Tizi Ouzou":  [128000, 132000, 136000, 140000, 144000, 147000],
  "Béjaïa":      [120000, 124000, 128000, 131000, 135000, 138000],
};

const MOIS_LABELS = ["Nov", "Déc", "Jan", "Fév", "Mar", "Avr"];

const REGION_STYLE: Record<string, { dot: string; badge: string; bg: string }> = {
  "Centre": { dot: "bg-emerald-500",  badge: "bg-emerald-100 text-emerald-700", bg: "from-emerald-50" },
  "Est":    { dot: "bg-amber-500",    badge: "bg-amber-100 text-amber-700",     bg: "from-amber-50" },
  "Ouest":  { dot: "bg-rose-400",     badge: "bg-rose-100 text-rose-700",       bg: "from-rose-50" },
  "Sud":    { dot: "bg-orange-400",   badge: "bg-orange-100 text-orange-700",   bg: "from-orange-50" },
};

const MEDAL = ["🥇", "🥈", "🥉"];

interface WilayaStat {
  nom: string;
  region: string;
  nbProjets: number;
  nbBiens: number;
  nbDisponibles: number;
  tauxDispo: number;
  prixMoyenM2: number;
  tendance12m: number;
  scoreDynamisme: number;
  historiqueP: number[];
}

function buildStats(): WilayaStat[] {
  const map: Record<string, WilayaStat> = {};

  projets.forEach((p) => {
    const w = wilayas.find((x) => x.nom === p.wilaya);
    if (!map[p.wilaya]) {
      map[p.wilaya] = {
        nom: p.wilaya,
        region: w?.region ?? "Centre",
        nbProjets: 0,
        nbBiens: 0,
        nbDisponibles: 0,
        tauxDispo: 0,
        prixMoyenM2: PRIX_MOYEN_M2[p.wilaya] ?? 100000,
        tendance12m: TENDANCE_12M[p.wilaya] ?? 4.5,
        scoreDynamisme: 0,
        historiqueP: HISTORIQUE_PRIX[p.wilaya] ?? [],
      };
    }
    map[p.wilaya].nbProjets += 1;
    map[p.wilaya].nbBiens += p.biens.length;
    map[p.wilaya].nbDisponibles += p.biens.filter((b) => b.disponibilite === "Disponible").length;
  });

  // Score dynamisme : pondération projets (40%) + tendance (35%) + disponibilité (25%)
  const allStats = Object.values(map);
  const maxProjets = Math.max(...allStats.map((s) => s.nbProjets));
  const maxTendance = Math.max(...allStats.map((s) => s.tendance12m));

  allStats.forEach((s) => {
    s.tauxDispo = s.nbBiens > 0 ? Math.round((s.nbDisponibles / s.nbBiens) * 100) : 0;
    const scoreProjets = (s.nbProjets / maxProjets) * 40;
    const scoreTendance = (s.tendance12m / maxTendance) * 35;
    const scoreDispo = (s.tauxDispo / 100) * 25;
    s.scoreDynamisme = Math.round(scoreProjets + scoreTendance + scoreDispo);
  });

  return allStats.sort((a, b) => b.scoreDynamisme - a.scoreDynamisme);
}

// Mini sparkline SVG
function Sparkline({ data, color = "#C9A227" }: { data: number[]; color?: string }) {
  if (!data || data.length < 2) {
    return <div className="w-20 h-8 bg-gray-50 rounded" />;
  }
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 32;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  });

  const areaPoints = [
    `0,${h}`,
    ...pts,
    `${w},${h}`,
  ].join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <defs>
        <linearGradient id={`grad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#grad-${color.replace("#", "")})`} />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1].split(",")[0]} cy={pts[pts.length - 1].split(",")[1]} r="2.5" fill={color} />
    </svg>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

type SortKey = "dynamisme" | "projets" | "prix" | "tendance" | "dispo";

export default function WilayasVedettePage() {
  const { t } = useTranslation();
  const allStats = useMemo(() => buildStats(), []);
  const [sortKey, setSortKey] = useState<SortKey>("dynamisme");
  const [regionFilter, setRegionFilter] = useState("Toutes");
  const [selectedWilaya, setSelectedWilaya] = useState<WilayaStat | null>(null);

  const sorted = useMemo(() => {
    let list = [...allStats];
    if (regionFilter !== "Toutes") list = list.filter((w) => w.region === regionFilter);
    switch (sortKey) {
      case "projets":  list.sort((a, b) => b.nbProjets - a.nbProjets); break;
      case "prix":     list.sort((a, b) => b.prixMoyenM2 - a.prixMoyenM2); break;
      case "tendance": list.sort((a, b) => b.tendance12m - a.tendance12m); break;
      case "dispo":    list.sort((a, b) => b.tauxDispo - a.tauxDispo); break;
      default:         list.sort((a, b) => b.scoreDynamisme - a.scoreDynamisme);
    }
    return list;
  }, [allStats, sortKey, regionFilter]);

  const top3 = allStats.slice(0, 3);

  // KPIs globaux
  const totalProjets = allStats.reduce((s, w) => s + w.nbProjets, 0);
  const prixMoyenGlobal = allStats.length
    ? Math.round(allStats.reduce((s, w) => s + w.prixMoyenM2, 0) / allStats.length)
    : 0;
  const tauxDispoMoyen = allStats.length
    ? Math.round(allStats.reduce((s, w) => s + w.tauxDispo, 0) / allStats.length)
    : 0;
  const tendanceMoyenne = allStats.length
    ? (allStats.reduce((s, w) => s + w.tendance12m, 0) / allStats.length).toFixed(1)
    : "0";

  return (
    <div className="min-h-screen bg-[#F8F8F8] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=aerial%20panoramic%20view%20Algerian%20cities%20Algeria%20modern%20urban%20landscape%20skyline%20residential%20buildings%20coastline%20Mediterranean%20warm%20golden%20hour%20light%20minimalist%20clean%20background&width=1920&height=560&seq=wilayas-vedette-hero&orientation=landscape"
            alt="Wilayas en vedette Algérie immobilier"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/80 via-[#0A2342]/70 to-[#0A2342]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-32 pb-20 w-full">
          <nav className="flex items-center gap-2 text-white/50 text-xs mb-6 flex-wrap animate-[fadeInDown_0.4s_ease]">
            <Link to="/" className="hover:text-white">{t("wv.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white/80">{t("wv.breadcrumb.page")}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div className="max-w-xl animate-[fadeInUp_0.5s_ease]">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-[#C9A227]/20 text-[#C9A227] text-xs font-bold rounded-full tracking-wider">{t("wv.hero.badge")}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
                {t("wv.hero.title")}<br /><span className="text-[#C9A227]">{t("wv.hero.titleHighlight")}</span>
              </h1>
              <p className="text-white/60 text-sm leading-relaxed">{t("wv.hero.subtitle")}</p>
            </div>

            {/* KPIs globaux */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-[fadeInUp_0.6s_ease]">
              {[
                { icon: "ri-building-2-line", val: `${totalProjets}`, label: t("wv.hero.stat.projets"), color: "text-[#C9A227]" },
                { icon: "ri-price-tag-3-line", val: `${(prixMoyenGlobal / 1000).toFixed(0)}k DA`, label: t("wv.hero.stat.prix"), color: "text-emerald-400" },
                { icon: "ri-key-line", val: `${tauxDispoMoyen}%`, label: t("wv.hero.stat.dispo"), color: "text-amber-400" },
                { icon: "ri-line-chart-line", val: `+${tendanceMoyenne}%`, label: t("wv.hero.stat.hausse"), color: "text-rose-400" },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center border border-white/10">
                  <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2">
                    <i className={`${kpi.icon} ${kpi.color} text-lg`} />
                  </div>
                  <p className={`text-xl font-bold ${kpi.color}`}>{kpi.val}</p>
                  <p className="text-white/50 text-[10px] mt-0.5">{kpi.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-10">

        {/* TOP 3 PODIUM */}
        <section className="reveal">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 flex items-center justify-center bg-[#C9A227]/10 rounded-xl">
              <i className="ri-award-line text-[#C9A227] text-base" />
            </div>
            <h2 className="text-lg font-bold text-[#0A2342]">{t("wv.podium.title")}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {top3.map((w, i) => {
              const rs = REGION_STYLE[w.region] ?? REGION_STYLE["Centre"];
              return (
                <button
                  key={w.nom}
                  onClick={() => setSelectedWilaya(selectedWilaya?.nom === w.nom ? null : w)}
                  className={`relative text-left rounded-2xl overflow-hidden border-2 transition-all cursor-pointer group ${
                    i === 0
                      ? "border-[#C9A227] md:mt-0"
                      : i === 1
                      ? "border-gray-300 md:mt-4"
                      : "border-[#cd7f32]/40 md:mt-8"
                  } ${selectedWilaya?.nom === w.nom ? "ring-4 ring-[#C9A227]/30" : ""}`}
                >
                  {/* Image de fond */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={`https://readdy.ai/api/search-image?query=city%20$%7Bw.nom%7D%20Algeria%20aerial%20view%20modern%20buildings%20urban%20landscape%20colorful%20vibrant%20daytime%20clear%20sky%20architecture&width=600&height=350&seq=vedette-top-${i}&orientation=landscape`}
                      alt={w.nom}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 to-transparent" />

                    {/* Médaille */}
                    <div className={`absolute top-3 left-3 w-10 h-10 flex items-center justify-center rounded-xl text-xl font-bold ${
                      i === 0 ? "bg-[#C9A227]" : i === 1 ? "bg-gray-400" : "bg-[#cd7f32]/80"
                    } text-white`}>
                      {MEDAL[i]}
                    </div>

                    {/* Score */}
                    <div className="absolute top-3 right-3 bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">
                      <span className="text-white font-bold text-xs">{w.scoreDynamisme}/100</span>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <h3 className="text-white font-bold text-lg">{w.nom}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rs.badge}`}>{w.region}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="bg-white p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gray-50 rounded-xl p-2.5">
                        <p className="text-[9px] text-gray-400 uppercase">{t("wv.podium.projets")}</p>
                        <p className="text-base font-bold text-[#0A2342]">{w.nbProjets}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-2.5">
                        <p className="text-[9px] text-gray-400 uppercase">{t("wv.podium.dispo")}</p>
                        <p className="text-base font-bold text-emerald-600">{w.tauxDispo}%</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[9px] text-gray-400">{t("wv.podium.prixMoyen")}</p>
                        <p className="text-sm font-bold text-[#C9A227]">{(w.prixMoyenM2 / 1000).toFixed(0)}k DA</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-gray-400">{t("wv.podium.tendance")}</p>
                        <p className="text-sm font-bold text-emerald-600">+{w.tendance12m}%</p>
                      </div>
                      {w.historiqueP.length > 0 && (
                        <Sparkline data={w.historiqueP} color={i === 0 ? "#C9A227" : "#0A2342"} />
                      )}
                    </div>

                    {/* Barre score dynamisme */}
                    <div>
                      <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-gray-400">{t("wv.podium.scoreDynamisme")}</span>
                        <span className="font-bold text-[#0A2342]">{w.scoreDynamisme}/100</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${i === 0 ? "bg-[#C9A227]" : i === 1 ? "bg-gray-400" : "bg-[#cd7f32]/70"}`}
                          style={{ width: `${w.scoreDynamisme}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* CLASSEMENT COMPLET */}
        <section className="reveal">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center bg-[#0A2342]/5 rounded-xl">
                <i className="ri-bar-chart-grouped-line text-[#0A2342] text-base" />
              </div>
              <h2 className="text-lg font-bold text-[#0A2342]">{t("wv.ranking.title")}</h2>
              <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">{sorted.length} {t("wv.ranking.wilayas")}</span>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              {/* Filtre région */}
              {["Toutes", "Centre", "Est", "Ouest", "Sud"].map((r) => (
                <button
                  key={r}
                  onClick={() => setRegionFilter(r)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    regionFilter === r ? "bg-[#0A2342] text-white" : "bg-white border border-gray-100 text-gray-500 hover:border-[#C9A227]/40"
                  }`}
                >
                  {r}
                </button>
              ))}

              {/* Tri */}
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="bg-white border border-gray-100 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0A2342] outline-none cursor-pointer"
              >
                <option value="dynamisme">{t("wv.sort.dynamisme")}</option>
                <option value="projets">{t("wv.sort.projets")}</option>
                <option value="prix">{t("wv.sort.prix")}</option>
                <option value="tendance">{t("wv.sort.tendance")}</option>
                <option value="dispo">{t("wv.sort.dispo")}</option>
              </select>
            </div>
          </div>

          {/* Tableau */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* En-tête */}
            <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <div className="col-span-1">{t("wv.ranking.col.rank")}</div>
              <div className="col-span-3">{t("wv.ranking.col.wilaya")}</div>
              <div className="col-span-1 text-center">{t("wv.ranking.col.projets")}</div>
              <div className="col-span-2 text-center">{t("wv.ranking.col.prix")}</div>
              <div className="col-span-2 text-center">{t("wv.ranking.col.tendance")}</div>
              <div className="col-span-1 text-center">{t("wv.ranking.col.dispo")}</div>
              <div className="col-span-2 text-right">{t("wv.ranking.col.score")}</div>
            </div>

            {sorted.map((w, idx) => {
              const rs = REGION_STYLE[w.region] ?? REGION_STYLE["Centre"];
              const globalRank = allStats.findIndex((x) => x.nom === w.nom) + 1;
              const isHighlighted = selectedWilaya?.nom === w.nom;

              return (
                <button
                  key={w.nom}
                  onClick={() => setSelectedWilaya(isHighlighted ? null : w)}
                  className={`w-full grid grid-cols-12 gap-2 items-center px-5 py-4 border-b border-gray-50 text-left transition-all cursor-pointer group ${
                    isHighlighted ? "bg-[#C9A227]/5 border-l-2 border-l-[#C9A227]" : "hover:bg-gray-50"
                  }`}
                >
                  {/* Rang */}
                  <div className="col-span-1">
                    <span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold ${
                      globalRank <= 3
                        ? globalRank === 1 ? "bg-[#C9A227] text-[#0A2342]" : globalRank === 2 ? "bg-gray-300 text-gray-700" : "bg-[#cd7f32]/30 text-[#cd7f32]"
                        : "bg-gray-100 text-gray-400"
                    }`}>
                      {globalRank <= 3 ? MEDAL[globalRank - 1] : globalRank}
                    </span>
                  </div>

                  {/* Nom + région */}
                  <div className="col-span-3 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${rs.dot}`} />
                    <div>
                      <p className={`text-sm font-bold transition-colors ${isHighlighted ? "text-[#C9A227]" : "text-[#0A2342] group-hover:text-[#C9A227]"}`}>
                        {w.nom}
                      </p>
                      <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${rs.badge}`}>{w.region}</span>
                    </div>
                  </div>

                  {/* Projets */}
                  <div className="col-span-1 text-center">
                    <span className={`text-sm font-bold ${w.nbProjets > 0 ? "text-[#0A2342]" : "text-gray-300"}`}>
                      {w.nbProjets}
                    </span>
                  </div>

                  {/* Prix/m² */}
                  <div className="col-span-2 text-center">
                    <p className="text-xs font-bold text-[#C9A227]">{(w.prixMoyenM2 / 1000).toFixed(0)}k DA</p>
                    {w.historiqueP.length > 0 && (
                      <div className="flex justify-center mt-1">
                        <Sparkline data={w.historiqueP} color="#C9A227" />
                      </div>
                    )}
                  </div>

                  {/* Tendance */}
                  <div className="col-span-2 text-center">
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                      w.tendance12m >= 8 ? "bg-emerald-100 text-emerald-700" :
                      w.tendance12m >= 5 ? "bg-amber-100 text-amber-700" :
                      "bg-gray-100 text-gray-500"
                    }`}>
                      <i className="ri-arrow-up-line text-[10px]" />
                      +{w.tendance12m}%
                    </span>
                  </div>

                  {/* Taux dispo */}
                  <div className="col-span-1 text-center">
                    <span className={`text-xs font-bold ${
                      w.tauxDispo >= 70 ? "text-emerald-600" :
                      w.tauxDispo >= 40 ? "text-amber-600" :
                      w.nbProjets > 0 ? "text-rose-500" : "text-gray-300"
                    }`}>
                      {w.nbProjets > 0 ? `${w.tauxDispo}%` : "—"}
                    </span>
                  </div>

                  {/* Score dynamisme */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2 justify-end">
                      <div className="w-14 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-[#0A2342] to-[#C9A227]"
                          style={{ width: `${w.scoreDynamisme}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-[#0A2342] w-8 text-right">{w.scoreDynamisme}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* FICHE DÉTAIL (si sélectionnée) */}
        {selectedWilaya && (
          <section className="bg-white rounded-2xl border border-[#C9A227]/30 overflow-hidden animate-fade-in reveal">
            <div className="flex items-center justify-between p-6 border-b border-gray-50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center bg-[#0A2342] rounded-xl">
                  <i className="ri-map-pin-2-line text-[#C9A227] text-xl" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0A2342]">{selectedWilaya.nom}</h3>
                  <p className="text-xs text-gray-400">{t("wv.detail.score")} · {t("wv.detail.region")} {selectedWilaya.region}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedWilaya(null)}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-gray-500 text-base" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Colonne 1 : KPIs */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">{t("wv.detail.indicators")}</p>
                {[
                  { icon: "ri-building-2-line", label: t("wv.detail.projets"), val: `${selectedWilaya.nbProjets}`, color: "text-[#0A2342]" },
                  { icon: "ri-home-4-line", label: t("wv.detail.biensDispo"), val: `${selectedWilaya.nbDisponibles}`, color: "text-emerald-600" },
                  { icon: "ri-percent-line", label: t("wv.detail.tauxDispo"), val: `${selectedWilaya.tauxDispo}%`, color: "text-amber-600" },
                  { icon: "ri-price-tag-3-line", label: t("wv.detail.prixMoyen"), val: `${(selectedWilaya.prixMoyenM2 / 1000).toFixed(0)}k DA`, color: "text-[#C9A227]" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <i className={`${item.icon} ${item.color} text-sm`} />
                      <span className="text-xs text-gray-500">{item.label}</span>
                    </div>
                    <span className={`text-sm font-bold ${item.color}`}>{item.val}</span>
                  </div>
                ))}
              </div>

              {/* Colonne 2 : Graphique sparkline élargi */}
              <div className="md:col-span-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-4">{t("wv.detail.evolution")}</p>
                {selectedWilaya.historiqueP.length > 0 ? (
                  <div className="space-y-2">
                    {/* Graphique bars horizontales */}
                    {selectedWilaya.historiqueP.map((val, i) => {
                      const maxVal = Math.max(...selectedWilaya.historiqueP);
                      const minVal = Math.min(...selectedWilaya.historiqueP);
                      const pct = ((val - minVal) / (maxVal - minVal + 1)) * 100;
                      const isLast = i === selectedWilaya.historiqueP.length - 1;
                      return (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-[10px] text-gray-400 w-8 text-right shrink-0">{MOIS_LABELS[i]}</span>
                          <div className="flex-1 h-6 bg-gray-50 rounded-lg overflow-hidden">
                            <div
                              className={`h-6 rounded-lg flex items-center justify-end pr-2 transition-all duration-700 ${isLast ? "bg-[#C9A227]" : "bg-[#0A2342]/10"}`}
                              style={{ width: `${Math.max(20, pct)}%` }}
                            >
                              <span className={`text-[9px] font-bold ${isLast ? "text-[#0A2342]" : "text-[#0A2342]/60"}`}>
                                {(val / 1000).toFixed(0)}k
                              </span>
                            </div>
                          </div>
                          {i > 0 && (
                            <span className={`text-[9px] font-bold w-10 shrink-0 ${
                              val > selectedWilaya.historiqueP[i - 1] ? "text-emerald-500" : "text-rose-500"
                            }`}>
                              {val > selectedWilaya.historiqueP[i - 1] ? "+" : ""}
                              {(((val - selectedWilaya.historiqueP[i - 1]) / selectedWilaya.historiqueP[i - 1]) * 100).toFixed(1)}%
                            </span>
                          )}
                          {i === 0 && <span className="w-10 shrink-0" />}
                        </div>
                      );
                    })}
                    <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                      <span className="text-xs text-gray-400">{t("wv.detail.evolution6m")}</span>
                      <span className="text-sm font-bold text-emerald-600">
                        +{(((selectedWilaya.historiqueP[selectedWilaya.historiqueP.length - 1] - selectedWilaya.historiqueP[0]) / selectedWilaya.historiqueP[0]) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-32 bg-gray-50 rounded-2xl">
                    <p className="text-xs text-gray-300">{t("wv.detail.noData")}</p>
                  </div>
                )}
              </div>

              {/* Colonne 4 : Score + projets */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-4">{t("wv.detail.score")}</p>
                {/* Gauge circulaire */}
                <div className="flex flex-col items-center mb-5">
                  <div className="relative w-24 h-24">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F1F1" strokeWidth="10" />
                      <circle
                        cx="50" cy="50" r="40" fill="none"
                        stroke="#C9A227" strokeWidth="10"
                        strokeDasharray={`${(selectedWilaya.scoreDynamisme / 100) * 251.2} 251.2`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold text-[#0A2342]">{selectedWilaya.scoreDynamisme}</span>
                      <span className="text-[9px] text-gray-400">/100</span>
                    </div>
                  </div>
                  <p className={`text-xs font-bold mt-2 ${
                    selectedWilaya.scoreDynamisme >= 70 ? "text-emerald-600" :
                    selectedWilaya.scoreDynamisme >= 40 ? "text-amber-600" :
                    "text-gray-400"
                  }`}>
                    {selectedWilaya.scoreDynamisme >= 70 ? t("wv.detail.tresDynamique") :
                     selectedWilaya.scoreDynamisme >= 40 ? t("wv.detail.dynamique") : t("wv.detail.enDev")}
                  </p>
                </div>

                {/* Tendance */}
                <div className="bg-emerald-50 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-gray-400 mb-1">{t("wv.detail.hausse")}</p>
                  <p className="text-2xl font-bold text-emerald-600">+{selectedWilaya.tendance12m}%</p>
                </div>

                {/* CTA */}
                <Link
                  to={`/promotions?wilaya=${encodeURIComponent(selectedWilaya.nom)}`}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-search-line" />
                  {t("wv.detail.viewProjects")} {selectedWilaya.nom}
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* INSIGHTS */}
        <section className="reveal">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 flex items-center justify-center bg-amber-50 rounded-xl">
              <i className="ri-lightbulb-line text-amber-600 text-base" />
            </div>
            <h2 className="text-lg font-bold text-[#0A2342]">{t("wv.insights.title")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Plus chère */}
            {(() => {
              const plusChere = [...allStats].sort((a, b) => b.prixMoyenM2 - a.prixMoyenM2)[0];
              return (
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 flex items-center justify-center bg-rose-50 rounded-xl">
                      <i className="ri-price-tag-2-line text-rose-500 text-sm" />
                    </div>
                    <p className="text-xs font-bold text-[#0A2342]">{t("wv.insights.plusChere")}</p>
                  </div>
                  <p className="text-2xl font-bold text-[#0A2342] mb-1">{plusChere?.nom}</p>
                  <p className="text-sm font-bold text-rose-500">{(plusChere?.prixMoyenM2 / 1000).toFixed(0)}k DA/m²</p>
                  <p className="text-[10px] text-gray-400 mt-2">{t("wv.insights.plusChere.desc")}</p>
                </div>
              );
            })()}
            {/* Plus dynamique */}
            {(() => {
              const plusDyn = [...allStats].sort((a, b) => b.tendance12m - a.tendance12m)[0];
              return (
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 flex items-center justify-center bg-emerald-50 rounded-xl">
                      <i className="ri-rocket-line text-emerald-500 text-sm" />
                    </div>
                    <p className="text-xs font-bold text-[#0A2342]">{t("wv.insights.plusHausse")}</p>
                  </div>
                  <p className="text-2xl font-bold text-[#0A2342] mb-1">{plusDyn?.nom}</p>
                  <p className="text-sm font-bold text-emerald-500">+{plusDyn?.tendance12m}% en 12 mois</p>
                  <p className="text-[10px] text-gray-400 mt-2">{t("wv.insights.plusHausse.desc")}</p>
                </div>
              );
            })()}
            {/* Meilleure dispo */}
            {(() => {
              const meilDispo = [...allStats].filter((w) => w.nbProjets > 0).sort((a, b) => b.tauxDispo - a.tauxDispo)[0];
              return (
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 flex items-center justify-center bg-[#C9A227]/10 rounded-xl">
                      <i className="ri-key-line text-[#C9A227] text-sm" />
                    </div>
                    <p className="text-xs font-bold text-[#0A2342]">{t("wv.insights.meilDispo")}</p>
                  </div>
                  <p className="text-2xl font-bold text-[#0A2342] mb-1">{meilDispo?.nom}</p>
                  <p className="text-sm font-bold text-[#C9A227]">{meilDispo?.tauxDispo}% de biens disponibles</p>
                  <p className="text-[10px] text-gray-400 mt-2">{t("wv.insights.meilDispo.desc")}</p>
                </div>
              );
            })()}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
