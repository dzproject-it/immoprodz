import { useState } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { useScrollReveal } from "@/hooks/useScrollReveal";

interface ProjetStat {
  id: string;
  nom: string;
  wilaya: string;
  type: string;
  gamme: string;
  image: string;
  vues: number;
  clics: number;
  tauxInteret: number;
  reservations: number;
  favoris: number;
  visites: number;
  tendance: "hausse" | "baisse" | "stable";
  evolutions: number[];
}

const projetStats: ProjetStat[] = [
  {
    id: "1",
    nom: "Résidence Les Jasmin",
    wilaya: "Alger",
    type: "Résidence",
    gamme: "Haut standing",
    image: "https://readdy.ai/api/search-image?query=modern%20luxury%20apartment%20building%20Algeria%20Algiers%20premium%20residential%20complex%20white%20facade%20elegant%20architecture%20clean&width=400&height=250&seq=an-proj1&orientation=landscape",
    vues: 12840,
    clics: 3210,
    tauxInteret: 24.9,
    reservations: 18,
    favoris: 247,
    visites: 43,
    tendance: "hausse",
    evolutions: [820, 950, 1100, 980, 1250, 1380, 1490, 1600, 1720, 1850, 2010, 2190],
  },
  {
    id: "2",
    nom: "Cité El Amal",
    wilaya: "Oran",
    type: "Résidence",
    gamme: "Promotionnel",
    image: "https://readdy.ai/api/search-image?query=modern%20affordable%20apartment%20complex%20Algeria%20Oran%20residential%20building%20white%20beige%20facade%20clean&width=400&height=250&seq=an-proj2&orientation=landscape",
    vues: 9250,
    clics: 2740,
    tauxInteret: 29.6,
    reservations: 24,
    favoris: 189,
    visites: 61,
    tendance: "hausse",
    evolutions: [600, 720, 810, 890, 950, 1020, 900, 980, 1100, 1200, 1280, 1350],
  },
  {
    id: "3",
    nom: "Les Terrasses de Constantine",
    wilaya: "Constantine",
    type: "Résidence",
    gamme: "Haut standing",
    image: "https://readdy.ai/api/search-image?query=premium%20luxury%20apartment%20complex%20Constantine%20Algeria%20hillside%20terraced%20building%20panoramic%20view%20stone%20architecture&width=400&height=250&seq=an-proj3&orientation=landscape",
    vues: 7630,
    clics: 1890,
    tauxInteret: 24.8,
    reservations: 11,
    favoris: 152,
    visites: 28,
    tendance: "stable",
    evolutions: [550, 620, 700, 650, 680, 710, 720, 700, 740, 760, 780, 810],
  },
  {
    id: "4",
    nom: "Lotissement Ghazala",
    wilaya: "Tipaza",
    type: "Lotissement",
    gamme: "Promotionnel",
    image: "https://readdy.ai/api/search-image?query=modern%20housing%20subdivision%20Algeria%20Tipaza%20individual%20villas%20plots%20land%20development%20aerial%20view%20green&width=400&height=250&seq=an-proj4&orientation=landscape",
    vues: 5410,
    clics: 1230,
    tauxInteret: 22.7,
    reservations: 8,
    favoris: 97,
    visites: 19,
    tendance: "baisse",
    evolutions: [490, 520, 460, 510, 490, 470, 450, 440, 460, 430, 420, 410],
  },
  {
    id: "5",
    nom: "Tour Business Center Sétif",
    wilaya: "Sétif",
    type: "Local commercial",
    gamme: "Haut standing",
    image: "https://readdy.ai/api/search-image?query=modern%20office%20commercial%20tower%20building%20Setif%20Algeria%20business%20center%20glass%20facade%20urban%20development&width=400&height=250&seq=an-proj5&orientation=landscape",
    vues: 4870,
    clics: 1540,
    tauxInteret: 31.6,
    reservations: 5,
    favoris: 78,
    visites: 22,
    tendance: "hausse",
    evolutions: [280, 320, 350, 380, 410, 450, 480, 510, 550, 590, 630, 680],
  },
  {
    id: "6",
    nom: "Résidence Annaba Bay",
    wilaya: "Annaba",
    type: "Résidence",
    gamme: "Haut standing",
    image: "https://readdy.ai/api/search-image?query=luxury%20beachfront%20apartment%20complex%20Annaba%20Algeria%20Mediterranean%20sea%20view%20modern%20white%20architecture&width=400&height=250&seq=an-proj6&orientation=landscape",
    vues: 6120,
    clics: 1980,
    tauxInteret: 32.4,
    reservations: 14,
    favoris: 203,
    visites: 37,
    tendance: "hausse",
    evolutions: [350, 420, 480, 510, 550, 590, 620, 660, 710, 750, 800, 860],
  },
];

const moisLabels = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

function MiniSparkline({ data, tendance }: { data: number[]; tendance: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = 40;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    return `${x},${y}`;
  });
  const color = tendance === "hausse" ? "#10b981" : tendance === "baisse" ? "#ef4444" : "#C9A227";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1].split(",")[0]} cy={pts[pts.length - 1].split(",")[1]} r="3" fill={color} />
    </svg>
  );
}

function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-1 h-32">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
          <div
            className="w-full bg-[#C9A227]/20 rounded-t transition-all group-hover:bg-[#C9A227]/50 relative"
            style={{ height: `${(v / max) * 110}px` }}
          >
            <div
              className="absolute bottom-0 left-0 right-0 bg-[#C9A227] rounded-t transition-all"
              style={{ height: `${(v / max) * 110}px` }}
            />
          </div>
          <span className="text-[9px] text-gray-400">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPromoteurPage() {
  const { t } = useTranslation();
  useScrollReveal();
  const [periode, setPeriode] = useState<"7j" | "30j" | "3m" | "1an">("30j");
  const [sortBy, setSortBy] = useState<"vues" | "clics" | "tauxInteret" | "reservations">("vues");
  const [typeFilter, setTypeFilter] = useState<string>(t("an.filter.tous"));

  const types = [t("an.filter.tous"), t("an.filter.residence"), t("an.filter.lotissement"), t("an.filter.local")];

  const sorted = [...projetStats]
    .filter((p) => typeFilter === t("an.filter.tous") || p.type === typeFilter)
    .sort((a, b) => b[sortBy] - a[sortBy]);

  // Agrégation totale pour le graphe global
  const totalVuesParMois = moisLabels.map((_, i) =>
    projetStats.reduce((acc, p) => acc + p.evolutions[i], 0)
  );

  const tendanceIcon = (t2: string) => {
    if (t2 === "hausse") return <span className="text-emerald-500 text-xs font-semibold flex items-center gap-0.5"><i className="ri-arrow-up-line" />{t("an.tendance.hausse")}</span>;
    if (t2 === "baisse") return <span className="text-red-500 text-xs font-semibold flex items-center gap-0.5"><i className="ri-arrow-down-line" />{t("an.tendance.baisse")}</span>;
    return <span className="text-amber-500 text-xs font-semibold flex items-center gap-0.5"><i className="ri-subtract-line" />{t("an.tendance.stable")}</span>;
  };

  const kpis = [
    { label: t("an.kpi.vues"), valeur: "46 120", sous: t("an.kpi.vues.sub"), icone: "ri-eye-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
    { label: t("an.kpi.clics"), valeur: "12 590", sous: t("an.kpi.clics.sub"), icone: "ri-cursor-line", color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: t("an.kpi.taux"), valeur: "27.3%", sous: t("an.kpi.taux.sub"), icone: "ri-percent-line", color: "text-orange-500", bg: "bg-orange-50" },
    { label: t("an.kpi.reservations"), valeur: "80", sous: t("an.kpi.reservations.sub"), icone: "ri-calendar-check-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/10" },
    { label: t("an.kpi.favoris"), valeur: "966", sous: t("an.kpi.favoris.sub"), icone: "ri-heart-line", color: "text-rose-500", bg: "bg-rose-50" },
    { label: t("an.kpi.visites"), valeur: "210", sous: t("an.kpi.visites.sub"), icone: "ri-map-pin-user-line", color: "text-violet-500", bg: "bg-violet-50" },
  ];

  const insights = [
    { icone: "ri-time-line", titre: t("an.insights.title1"), contenu: t("an.insights.content1"), color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
    { icone: "ri-smartphone-line", titre: t("an.insights.title2"), contenu: t("an.insights.content2"), color: "text-emerald-600", bg: "bg-emerald-50" },
    { icone: "ri-search-line", titre: t("an.insights.title3"), contenu: t("an.insights.content3"), color: "text-violet-500", bg: "bg-violet-50" },
  ];

  return (
    <div className="min-h-screen font-['Poppins',sans-serif] bg-[#F8F7F4]">
      <Navbar forceScrolled />
      <main className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          {/* Header */}
          <div className="mb-10 animate-[fadeInDown_0.4s_ease]">
            <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-2">
              {t("an.badge")}
            </p>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-[#0A2342] leading-tight">
                  {t("an.title")}
                </h1>
                <p className="text-gray-500 mt-2">
                  {t("an.subtitle")}
                </p>
              </div>
              <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-gray-100">
                {(["7j", "30j", "3m", "1an"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriode(p)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                      periode === p
                        ? "bg-[#0A2342] text-white"
                        : "text-gray-500 hover:text-[#0A2342]"
                    }`}
                  >
                    {t(`an.periode.${p}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10 reveal">
            {kpis.map((k) => (
              <div key={k.label} className="bg-white rounded-2xl p-5 border border-gray-100">
                <div className={`w-10 h-10 ${k.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <i className={`${k.icone} text-lg ${k.color}`} />
                </div>
                <div className="text-2xl font-bold text-[#0A2342] mb-1">{k.valeur}</div>
                <div className="text-xs text-gray-400 leading-tight">{k.label}</div>
                <div className="text-[10px] text-emerald-500 mt-1">{k.sous}</div>
              </div>
            ))}
          </div>

          {/* Graph global + Top3 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10 reveal">
            {/* Bar chart vues globales */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-base font-bold text-[#0A2342]">{t("an.chart.title")}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{t("an.chart.sub")}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#C9A227]" />
                  <span className="text-xs text-gray-400">{t("an.chart.legend")}</span>
                </div>
              </div>
              <BarChart data={totalVuesParMois} labels={moisLabels} />
            </div>

            {/* Top 3 projets */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <h2 className="text-base font-bold text-[#0A2342] mb-4">{t("an.top3.title")}</h2>
              <div className="space-y-4">
                {[...projetStats].sort((a, b) => b.vues - a.vues).slice(0, 3).map((p, i) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      i === 0 ? "bg-[#C9A227] text-white" : i === 1 ? "bg-gray-200 text-[#0A2342]" : "bg-gray-100 text-gray-500"
                    }`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#0A2342] truncate">{p.nom}</div>
                      <div className="text-xs text-gray-400">{p.wilaya} · {p.vues.toLocaleString("fr-FR")} vues</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#C9A227]">{p.tauxInteret}%</div>
                      <div className="text-[10px] text-gray-400">{t("an.top3.interet")}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Wilaya breakdown */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{t("an.wilaya.title")}</h3>
                {[
                  { w: "Alger", pct: 28 },
                  { w: "Oran", pct: 20 },
                  { w: "Annaba", pct: 13 },
                  { w: "Constantine", pct: 17 },
                  { w: "Autres", pct: 22 },
                ].map((item) => (
                  <div key={item.w} className="mb-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">{item.w}</span>
                      <span className="font-semibold text-[#0A2342]">{item.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#C9A227] rounded-full" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tableau projets */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-10 reveal">
            <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
              <h2 className="text-base font-bold text-[#0A2342]">{t("an.table.title")}</h2>
              <div className="flex flex-wrap items-center gap-3">
                {/* Type filter */}
                <div className="flex gap-1 bg-gray-50 rounded-xl p-1">
                  {types.map((tp) => (
                    <button
                      key={tp}
                      onClick={() => setTypeFilter(tp)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        typeFilter === tp ? "bg-white text-[#0A2342] font-semibold" : "text-gray-500"
                      }`}
                    >
                      {tp}
                    </button>
                  ))}
                </div>
                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white text-[#0A2342] cursor-pointer"
                >
                  <option value="vues">{t("an.sort.vues")}</option>
                  <option value="clics">{t("an.sort.clics")}</option>
                  <option value="tauxInteret">{t("an.sort.taux")}</option>
                  <option value="reservations">{t("an.sort.reservations")}</option>
                </select>
              </div>
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider">
                    <th className="px-6 py-3 text-left font-semibold">{t("an.table.col.projet")}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t("an.table.col.vues")}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t("an.table.col.clics")}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t("an.table.col.taux")}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t("an.table.col.reservations")}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t("an.table.col.favoris")}</th>
                    <th className="px-4 py-3 text-right font-semibold">{t("an.table.col.visites")}</th>
                    <th className="px-6 py-3 text-center font-semibold">{t("an.table.col.tendance")}</th>
                    <th className="px-6 py-3 text-center font-semibold">{t("an.table.col.12mois")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((p, idx) => (
                    <tr key={p.id} className={`border-t border-gray-50 hover:bg-[#F8F7F4] transition-colors ${idx % 2 === 0 ? "" : "bg-gray-50/30"}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.nom} className="w-12 h-10 object-cover object-top rounded-lg flex-shrink-0" />
                          <div>
                            <div className="text-sm font-semibold text-[#0A2342]">{p.nom}</div>
                            <div className="text-xs text-gray-400">{p.wilaya} · {p.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-bold text-[#0A2342]">{p.vues.toLocaleString("fr-FR")}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-600">{p.clics.toLocaleString("fr-FR")}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-sm font-bold text-[#C9A227]">{p.tauxInteret}%</span>
                          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#C9A227] rounded-full" style={{ width: `${p.tauxInteret * 2}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                          <i className="ri-calendar-check-line" />{p.reservations}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm text-rose-500 font-semibold">{p.favoris}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm text-gray-600">{p.visites}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {tendanceIcon(p.tendance)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <MiniSparkline data={p.evolutions} tendance={p.tendance} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-gray-100">
              {sorted.map((p) => (
                <div key={p.id} className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <img src={p.image} alt={p.nom} className="w-16 h-14 object-cover object-top rounded-xl flex-shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-[#0A2342]">{p.nom}</div>
                      <div className="text-xs text-gray-400">{p.wilaya} · {p.type}</div>
                      <div className="mt-1">{tendanceIcon(p.tendance)}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { l: t("an.table.col.vues"), v: p.vues.toLocaleString("fr-FR") },
                      { l: t("an.table.col.clics"), v: p.clics.toLocaleString("fr-FR") },
                      { l: t("an.kpi.taux"), v: `${p.tauxInteret}%` },
                    ].map((item) => (
                      <div key={item.l} className="bg-gray-50 rounded-lg p-2 text-center">
                        <div className="text-sm font-bold text-[#0A2342]">{item.v}</div>
                        <div className="text-[10px] text-gray-400">{item.l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal">
            {insights.map((ins) => (
              <div key={ins.titre} className="bg-white rounded-2xl p-6 border border-gray-100">
                <div className={`w-10 h-10 ${ins.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <i className={`${ins.icone} text-lg ${ins.color}`} />
                </div>
                <h3 className="text-sm font-bold text-[#0A2342] mb-2">{ins.titre}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{ins.contenu}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
