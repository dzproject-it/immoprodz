import { useState, useMemo } from "react";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ComparaisonWilayas from "./components/ComparaisonWilayas";
import CarteChaleur from "./components/CarteChaleur";

// Données historiques des prix au m² par wilaya sur 24 mois
const PRIX_DATA: Record<string, { prix: number[]; tendance: number }> = {
  Alger:       { prix: [85000,87000,86500,88000,90000,91500,93000,95000,94500,96000,98000,100000,102000,103500,105000,107000,108500,110000,112000,113500,115000,117000,118500,120000], tendance: 41 },
  Oran:        { prix: [52000,53000,53500,54000,55000,56500,57000,58000,59000,60000,61500,63000,64000,65500,66000,67000,68500,70000,71000,72500,73000,74500,76000,77000], tendance: 48 },
  Constantine: { prix: [42000,43000,43500,44000,45000,45500,46000,47000,48000,49000,50000,51500,52000,53000,54500,55000,56000,57500,58000,59000,60500,61000,62000,63500], tendance: 51 },
  Annaba:      { prix: [38000,38500,39000,40000,41000,42000,43000,44000,45000,46000,47500,48000,49000,50500,51000,52000,53000,54500,55000,56500,57000,58000,59000,60000], tendance: 58 },
  Sétif:       { prix: [30000,30500,31000,31500,32000,33000,34000,35000,35500,36000,37000,38000,39000,40000,41000,42000,43000,44500,45000,46000,47000,48000,49000,50000], tendance: 67 },
  Blida:       { prix: [48000,49000,50000,51000,52000,53500,54000,55000,56500,57000,58000,59500,60000,61000,62500,63000,64000,65500,66000,67000,68500,69000,70000,71000], tendance: 48 },
  Tipaza:      { prix: [55000,56000,57000,58000,59500,60000,61000,62500,63000,64000,65500,67000,68000,69500,70000,72000,73000,74500,76000,77000,78500,80000,81000,82000], tendance: 49 },
  Boumerdès:   { prix: [45000,46000,47000,47500,48500,49000,50000,51500,52000,53000,54000,55500,56000,57000,58500,59000,60000,61500,62000,63000,64500,65000,66000,67000], tendance: 49 },
};

const MOIS_LABELS = [
  "Mai 24","Juin 24","Juil 24","Août 24","Sep 24","Oct 24","Nov 24","Déc 24",
  "Jan 25","Fév 25","Mar 25","Avr 25","Mai 25","Juin 25","Juil 25","Août 25",
  "Sep 25","Oct 25","Nov 25","Déc 25","Jan 26","Fév 26","Mar 26","Avr 26",
];

const WILAYA_COLORS = [
  "#C9A227","#0A2342","#059669","#dc2626","#7c3aed","#0891b2","#ea580c","#db2777",
];

function formatDA(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)} M DA`;
  return `${(v / 1_000).toFixed(0)} K DA/m²`;
}

export default function HistoriquePrixPage() {
  const { t } = useTranslation();
  const [activeView, setActiveView] = useState<"evolution" | "comparaison" | "chaleur">("evolution");
  const [selectedWilayas, setSelectedWilayas] = useState<string[]>(["Alger", "Oran", "Constantine"]);
  const [hoveredMois, setHoveredMois] = useState<number | null>(null);
  const [activeWilaya, setActiveWilaya] = useState<string | null>(null);
  const [periode, setPeriode] = useState<6 | 12 | 24>(24);

  const wilayasDisponibles = Object.keys(PRIX_DATA);

  const toggleWilaya = (w: string) => {
    setSelectedWilayas((prev) =>
      prev.includes(w)
        ? prev.filter((x) => x !== w)
        : prev.length < 5
        ? [...prev, w]
        : prev
    );
  };

  const slicedData = useMemo(() => {
    const start = 24 - periode;
    const result: Record<string, number[]> = {};
    selectedWilayas.forEach((w) => {
      if (PRIX_DATA[w]) result[w] = PRIX_DATA[w].prix.slice(start);
    });
    return result;
  }, [selectedWilayas, periode]);

  const slicedLabels = MOIS_LABELS.slice(24 - periode);

  // Calcul dimensions du graphique
  const chartH = 260;
  const chartW = 680;
  const padL = 70;
  const padR = 20;
  const padT = 20;
  const padB = 40;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const allPrix = Object.values(slicedData).flat();
  const minPrix = allPrix.length ? Math.min(...allPrix) * 0.92 : 0;
  const maxPrix = allPrix.length ? Math.max(...allPrix) * 1.05 : 200000;

  const toX = (i: number, len: number) => padL + (i / (len - 1)) * innerW;
  const toY = (v: number) => padT + innerH - ((v - minPrix) / (maxPrix - minPrix)) * innerH;

  const pathForWilaya = (prix: number[]) => {
    return prix.map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i, prix.length).toFixed(1)} ${toY(v).toFixed(1)}`).join(" ");
  };

  const areaForWilaya = (prix: number[], color: string) => {
    if (prix.length < 2) return null;
    const line = pathForWilaya(prix);
    const area = `${line} L ${toX(prix.length - 1, prix.length).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${padL.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
    return area;
  };

  // Grille Y
  const yTicks = 5;
  const yStep = (maxPrix - minPrix) / yTicks;

  // Stats comparatives
  const statsComparatives = selectedWilayas.map((w) => {
    const data = PRIX_DATA[w];
    if (!data) return null;
    const prix24 = data.prix;
    const variation6m = ((prix24[prix24.length - 1] - prix24[prix24.length - 7]) / prix24[prix24.length - 7]) * 100;
    const variation12m = ((prix24[prix24.length - 1] - prix24[prix24.length - 13]) / prix24[prix24.length - 13]) * 100;
    const variationTotale = data.tendance;
    const colorIdx = wilayasDisponibles.indexOf(w) % WILAYA_COLORS.length;
    return {
      wilaya: w,
      prixActuel: prix24[prix24.length - 1],
      prixDepart: prix24[0],
      variation6m,
      variation12m,
      variationTotale,
      color: WILAYA_COLORS[colorIdx],
    };
  }).filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F8F8F8] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Breadcrumb */}
      <div className="pt-24 pb-4 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <nav className="flex items-center gap-2 text-xs text-gray-400 flex-wrap">
            <Link to="/" className="hover:text-[#C9A227] transition-colors">{t("hist.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-[#0A2342] font-medium">{t("hist.breadcrumb.page")}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Hero header */}
        <div className="mb-8 animate-[fadeInUp_0.4s_ease]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center bg-[#C9A227]/10 rounded-xl">
              <i className="ri-line-chart-line text-[#C9A227] text-xl" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#0A2342]">{t("hist.title")}</h1>
              <p className="text-sm text-gray-500">{t("hist.subtitle")}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 mt-4">
            <div className="flex items-center gap-2 text-xs text-gray-500 bg-white px-3 py-2 rounded-xl border border-gray-100">
              <i className="ri-calendar-line text-[#C9A227]" />
              {t("hist.dateRange")}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 bg-white px-3 py-2 rounded-xl border border-gray-100">
              <i className="ri-map-pin-line text-[#C9A227]" />
              {t("hist.wilayasCount", { count: wilayasDisponibles.length })}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100">
              <i className="ri-arrow-up-line" />
              {t("hist.trend")}
            </div>
          </div>
        </div>

        {/* Vue tabs */}
        <div className="flex gap-1 bg-white rounded-2xl p-1 border border-gray-100 w-fit mb-4">
          <button
            onClick={() => setActiveView("evolution")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeView === "evolution" ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
            }`}
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-line-chart-line" />
            </div>
            {t("hist.tab.evolution")}
          </button>
          <button
            onClick={() => setActiveView("comparaison")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeView === "comparaison" ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
            }`}
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-bar-chart-grouped-line" />
            </div>
            {t("hist.tab.comparison")}
          </button>
          <button
            onClick={() => setActiveView("chaleur")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeView === "chaleur" ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
            }`}
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-fire-line" />
            </div>
            {t("hist.tab.heatmap")}
          </button>
        </div>

        {activeView === "comparaison" && <ComparaisonWilayas />}
        {activeView === "chaleur" && <CarteChaleur />}

        {activeView === "evolution" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar filtres */}
          <div className="space-y-5 animate-[slideInLeft_0.4s_ease]">
            {/* Sélection wilayas */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <h3 className="font-bold text-[#0A2342] text-sm mb-1">{t("hist.sidebar.wilayas")}</h3>
              <p className="text-xs text-gray-400 mb-3">{t("hist.sidebar.wilayasMax")}</p>
              <div className="space-y-2">
                {wilayasDisponibles.map((w, idx) => {
                  const isSelected = selectedWilayas.includes(w);
                  const color = WILAYA_COLORS[idx % WILAYA_COLORS.length];
                  return (
                    <button
                      key={w}
                      onClick={() => toggleWilaya(w)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                        isSelected ? "border-current bg-current/5" : "border-gray-200 hover:border-gray-300"
                      }`}
                      style={isSelected ? { borderColor: color, backgroundColor: `${color}10` } : undefined}
                    >
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: isSelected ? color : "#e5e7eb" }}
                      />
                      <span className={`text-xs font-semibold flex-1 text-left ${isSelected ? "text-[#0A2342]" : "text-gray-500"}`}>{w}</span>
                      {isSelected && <i className="ri-check-line text-xs" style={{ color }} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Période */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <h3 className="font-bold text-[#0A2342] text-sm mb-3">{t("hist.sidebar.period")}</h3>
              <div className="flex gap-2">
                {([6, 12, 24] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriode(p)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      periode === p ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {p}M
                  </button>
                ))}
              </div>
            </div>

            {/* Légende */}
            {selectedWilayas.length > 0 && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-[#0A2342] text-sm mb-3">{t("hist.sidebar.legend")}</h3>
                <div className="space-y-2">
                  {selectedWilayas.map((w) => {
                    const idx = wilayasDisponibles.indexOf(w);
                    const color = WILAYA_COLORS[idx % WILAYA_COLORS.length];
                    const data = PRIX_DATA[w];
                    if (!data) return null;
                    return (
                      <div
                        key={w}
                        className="flex items-center gap-2 cursor-pointer"
                        onMouseEnter={() => setActiveWilaya(w)}
                        onMouseLeave={() => setActiveWilaya(null)}
                      >
                        <div className="h-0.5 w-6 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-xs font-semibold text-[#0A2342] flex-1">{w}</span>
                        <span className="text-xs text-gray-400">{formatDA(data.prix[data.prix.length - 1])}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Main chart + stats */}
          <div className="lg:col-span-3 space-y-5">
            {/* Graphique SVG */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 reveal">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-[#0A2342] text-sm">{t("hist.chart.title")}</h3>
                  <p className="text-xs text-gray-400">{t("hist.chart.subtitle", { period: periode })}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-full">
                  <i className="ri-information-line" />
                  {t("hist.chart.hint")}
                </div>
              </div>

              <div className="overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full"
                  style={{ minWidth: "400px" }}
                  onMouseLeave={() => setHoveredMois(null)}
                >
                  {/* Grille horizontale */}
                  {Array.from({ length: yTicks + 1 }).map((_, i) => {
                    const v = minPrix + yStep * i;
                    const y = toY(v);
                    return (
                      <g key={i}>
                        <line x1={padL} y1={y} x2={padL + innerW} y2={y} stroke="#f3f4f6" strokeWidth="1" />
                        <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="9" fill="#9ca3af">
                          {(v / 1000).toFixed(0)}K
                        </text>
                      </g>
                    );
                  })}

                  {/* Labels axe X */}
                  {slicedLabels.map((label, i) => {
                    const n = slicedLabels.length;
                    const step = Math.max(1, Math.floor(n / 8));
                    if (i % step !== 0 && i !== n - 1) return null;
                    return (
                      <text key={i} x={toX(i, n)} y={padT + innerH + 20} textAnchor="middle" fontSize="8" fill="#9ca3af">
                        {label}
                      </text>
                    );
                  })}

                  {/* Zone de hover */}
                  {slicedLabels.map((_, i) => {
                    const n = slicedLabels.length;
                    const x = toX(i, n);
                    return (
                      <rect
                        key={i}
                        x={x - innerW / (n - 1) / 2}
                        y={padT}
                        width={innerW / (n - 1)}
                        height={innerH}
                        fill="transparent"
                        onMouseEnter={() => setHoveredMois(i)}
                        style={{ cursor: "crosshair" }}
                      />
                    );
                  })}

                  {/* Areas */}
                  {selectedWilayas.map((w) => {
                    const data = slicedData[w];
                    if (!data || data.length < 2) return null;
                    const color = WILAYA_COLORS[wilayasDisponibles.indexOf(w) % WILAYA_COLORS.length];
                    const area = areaForWilaya(data, color);
                    const isActive = activeWilaya === null || activeWilaya === w;
                    return area ? (
                      <path key={`area-${w}`} d={area} fill={color} fillOpacity={isActive ? 0.07 : 0.02} style={{ transition: "fill-opacity 0.2s" }} />
                    ) : null;
                  })}

                  {/* Lines */}
                  {selectedWilayas.map((w) => {
                    const data = slicedData[w];
                    if (!data || data.length < 2) return null;
                    const color = WILAYA_COLORS[wilayasDisponibles.indexOf(w) % WILAYA_COLORS.length];
                    const isActive = activeWilaya === null || activeWilaya === w;
                    return (
                      <path
                        key={`line-${w}`}
                        d={pathForWilaya(data)}
                        fill="none"
                        stroke={color}
                        strokeWidth={isActive ? 2.5 : 1}
                        strokeOpacity={isActive ? 1 : 0.25}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ transition: "all 0.2s" }}
                      />
                    );
                  })}

                  {/* Ligne de survol */}
                  {hoveredMois !== null && slicedLabels.length > 0 && (
                    <>
                      <line
                        x1={toX(hoveredMois, slicedLabels.length)} y1={padT}
                        x2={toX(hoveredMois, slicedLabels.length)} y2={padT + innerH}
                        stroke="#0A2342" strokeWidth="1" strokeDasharray="4 2" strokeOpacity="0.3"
                      />
                      {selectedWilayas.map((w) => {
                        const data = slicedData[w];
                        if (!data || !data[hoveredMois]) return null;
                        const color = WILAYA_COLORS[wilayasDisponibles.indexOf(w) % WILAYA_COLORS.length];
                        return (
                          <circle key={`dot-${w}`} cx={toX(hoveredMois, slicedLabels.length)} cy={toY(data[hoveredMois])} r={5} fill="white" stroke={color} strokeWidth={2.5} />
                        );
                      })}
                    </>
                  )}
                </svg>
              </div>

              {/* Tooltip survol */}
              {hoveredMois !== null && slicedLabels[hoveredMois] && (
                <div className="mt-3 bg-[#0A2342] rounded-xl p-3 text-white">
                  <p className="text-xs text-white/60 mb-2">{slicedLabels[hoveredMois]}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {selectedWilayas.map((w) => {
                      const data = slicedData[w];
                      if (!data || !data[hoveredMois]) return null;
                      const color = WILAYA_COLORS[wilayasDisponibles.indexOf(w) % WILAYA_COLORS.length];
                      return (
                        <div key={w} className="text-center">
                          <div className="h-0.5 w-full rounded mb-1" style={{ backgroundColor: color }} />
                          <p className="text-[10px] text-white/60">{w}</p>
                          <p className="text-xs font-bold">{(data[hoveredMois] / 1000).toFixed(0)}K DA/m²</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Tableau comparatif */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-bold text-[#0A2342] text-sm">{t("hist.table.title")}</h3>
                <p className="text-xs text-gray-400">{t("hist.table.subtitle")}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[#F8F8F8]">
                      <th className="text-left px-5 py-3 font-semibold text-gray-500">{t("hist.table.wilaya")}</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-500">{t("hist.table.currentPrice")}</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-500">{t("hist.table.6m")}</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-500">{t("hist.table.12m")}</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-500">{t("hist.table.24m")}</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-500">{t("hist.table.trend")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statsComparatives.map((stat) => {
                      if (!stat) return null;
                      return (
                        <tr key={stat.wilaya} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stat.color }} />
                              <span className="font-semibold text-[#0A2342]">{stat.wilaya}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-[#0A2342]">
                            {(stat.prixActuel / 1000).toFixed(0)}K DA/m²
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className={`font-semibold ${stat.variation6m >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
                              {stat.variation6m >= 0 ? "+" : ""}{stat.variation6m.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className={`font-semibold ${stat.variation12m >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
                              {stat.variation12m >= 0 ? "+" : ""}{stat.variation12m.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className={`font-semibold ${stat.variationTotale >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
                              {stat.variationTotale >= 0 ? "+" : ""}{stat.variationTotale}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="w-16 h-1.5 bg-gray-100 rounded-full ml-auto">
                              <div className="h-1.5 rounded-full" style={{ width: `${Math.min(100, stat.variationTotale)}%`, backgroundColor: stat.color }} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Analyse marché */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 reveal">
              {[
                { icon: "ri-arrow-up-circle-line", color: "text-emerald-600", bg: "bg-emerald-50", label: t("hist.insights.dynamic"), val: "Sétif", detail: t("hist.insights.dynamicDetail") },
                { icon: "ri-money-dollar-circle-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10", label: t("hist.insights.highest"), val: "Alger", detail: t("hist.insights.highestDetail") },
                { icon: "ri-line-chart-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5", label: t("hist.insights.average"), val: "+52%", detail: t("hist.insights.averageDetail") },
              ].map((item) => (
                <div key={item.label} className={`${item.bg} rounded-2xl p-4`}>
                  <div className="w-9 h-9 flex items-center justify-center bg-white rounded-xl mb-3">
                    <i className={`${item.icon} ${item.color} text-lg`} />
                  </div>
                  <p className="text-xs text-gray-500 mb-1">{item.label}</p>
                  <p className={`text-lg font-black ${item.color}`}>{item.val}</p>
                  <p className="text-xs text-gray-400">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* Section toutes wilayas */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 reveal">
              <h3 className="font-bold text-[#0A2342] text-sm mb-4">{t("hist.allWilayas")}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {wilayasDisponibles.map((w, idx) => {
                  const data = PRIX_DATA[w];
                  const isSelected = selectedWilayas.includes(w);
                  const color = WILAYA_COLORS[idx % WILAYA_COLORS.length];
                  return (
                    <button
                      key={w}
                      onClick={() => toggleWilaya(w)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer text-left ${
                        isSelected ? "border-current" : "border-gray-200 hover:border-gray-300"
                      }`}
                      style={isSelected ? { borderColor: color, backgroundColor: `${color}10` } : undefined}
                    >
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: isSelected ? color : "#d1d5db" }} />
                      <div>
                        <p className="text-[#0A2342]">{w}</p>
                        <p className="text-[10px] text-gray-400 font-normal">{(data.prix[data.prix.length - 1] / 1000).toFixed(0)}K DA/m²</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-gray-400 mt-3 text-center">{t("hist.allWilayasHint")}</p>
            </div>
          </div>
        </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
