import { useState } from "react";
import { useTranslation } from "react-i18next";

interface WilayaMarche {
  wilaya: string;
  region: string;
  prixMedian: number;
  evolution: number;
  tension: "Forte" | "Modérée" | "Faible";
  transactions: number;
  stock: number;
  tendance: number[];
}

const MARCHE_DATA: WilayaMarche[] = [
  { wilaya: "Alger", region: "Centre", prixMedian: 265000, evolution: 9.2, tension: "Forte", transactions: 1240, stock: 320, tendance: [220, 230, 238, 245, 252, 258, 265] },
  { wilaya: "Oran", region: "Ouest", prixMedian: 148000, evolution: 6.4, tension: "Forte", transactions: 870, stock: 510, tendance: [128, 132, 136, 139, 142, 145, 148] },
  { wilaya: "Constantine", region: "Est", prixMedian: 132000, evolution: 4.8, tension: "Modérée", transactions: 620, stock: 680, tendance: [118, 121, 124, 126, 128, 130, 132] },
  { wilaya: "Annaba", region: "Est", prixMedian: 118000, evolution: 7.1, tension: "Forte", transactions: 480, stock: 290, tendance: [102, 106, 109, 112, 114, 116, 118] },
  { wilaya: "Sétif", region: "Est", prixMedian: 95000, evolution: 5.3, tension: "Modérée", transactions: 390, stock: 720, tendance: [84, 86, 88, 90, 91, 93, 95] },
  { wilaya: "Tipaza", region: "Centre", prixMedian: 180000, evolution: 12.4, tension: "Forte", transactions: 310, stock: 180, tendance: [148, 155, 160, 165, 170, 175, 180] },
  { wilaya: "Blida", region: "Centre", prixMedian: 112000, evolution: 3.2, tension: "Modérée", transactions: 280, stock: 840, tendance: [104, 106, 107, 108, 109, 111, 112] },
  { wilaya: "Tizi Ouzou", region: "Centre", prixMedian: 98000, evolution: 2.8, tension: "Faible", transactions: 210, stock: 960, tendance: [92, 93, 94, 95, 96, 97, 98] },
  { wilaya: "Béjaïa", region: "Est", prixMedian: 105000, evolution: 4.1, tension: "Modérée", transactions: 195, stock: 580, tendance: [96, 98, 100, 101, 102, 103, 105] },
  { wilaya: "Boumerdès", region: "Centre", prixMedian: 138000, evolution: 8.6, tension: "Forte", transactions: 340, stock: 240, tendance: [118, 122, 126, 129, 132, 135, 138] },
  { wilaya: "Batna", region: "Est", prixMedian: 88000, evolution: 1.9, tension: "Faible", transactions: 165, stock: 1100, tendance: [83, 84, 85, 85, 86, 87, 88] },
  { wilaya: "Tlemcen", region: "Ouest", prixMedian: 92000, evolution: 3.5, tension: "Faible", transactions: 145, stock: 890, tendance: [86, 87, 88, 89, 90, 91, 92] },
];

const TENSION_CFG: Record<string, { bg: string; text: string; dot: string; bar: string }> = {
  Forte: { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500", bar: "bg-rose-400" },
  Modérée: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400", bar: "bg-amber-400" },
  Faible: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", bar: "bg-emerald-400" },
};

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 60;
  const h = 28;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  const pathD = `M ${pts.join(" L ")}`;
  const areaD = `M ${pts[0]} L ${pts.join(" L ")} L ${w},${h} L 0,${h} Z`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <defs>
        <linearGradient id={`grad-${positive ? "pos" : "neg"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={positive ? "#10b981" : "#f43f5e"} stopOpacity="0.3" />
          <stop offset="100%" stopColor={positive ? "#10b981" : "#f43f5e"} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#grad-${positive ? "pos" : "neg"})`} />
      <path d={pathD} fill="none" stroke={positive ? "#10b981" : "#f43f5e"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type SortKey = "prixMedian" | "evolution" | "transactions" | "tension";
type FilterRegion = "Toutes" | "Centre" | "Est" | "Ouest" | "Sud";

export default function MarcheTempsReel() {
  const { t } = useTranslation();
  const [sortKey, setSortKey] = useState<SortKey>("evolution");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterRegion, setFilterRegion] = useState<FilterRegion>("Toutes");
  const [filterTension, setFilterTension] = useState<string>("Toutes");
  const [activeView, setActiveView] = useState<"tableau" | "cartes">("cartes");
  const [lastUpdate] = useState("22 Avr 2026, 14:32");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = MARCHE_DATA
    .filter((w) => filterRegion === "Toutes" || w.region === filterRegion)
    .filter((w) => filterTension === "Toutes" || w.tension === filterTension)
    .sort((a, b) => {
      let va: number, vb: number;
      if (sortKey === "tension") {
        const order = { Forte: 3, Modérée: 2, Faible: 1 };
        va = order[a.tension]; vb = order[b.tension];
      } else {
        va = a[sortKey]; vb = b[sortKey];
      }
      return sortDir === "desc" ? vb - va : va - vb;
    });

  const avgEvolution = (MARCHE_DATA.reduce((s, w) => s + w.evolution, 0) / MARCHE_DATA.length).toFixed(1);
  const totalTransactions = MARCHE_DATA.reduce((s, w) => s + w.transactions, 0).toLocaleString();
  const forteCount = MARCHE_DATA.filter((w) => w.tension === "Forte").length;

  return (
    <section className="py-16 bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <div className="max-w-7xl mx-auto px-4 md:px-8">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {t("home.realtime.badge")}
              </span>
              <span className="text-xs text-gray-400">{t("home.realtime.updated")} {lastUpdate}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#0A2342]">
              {t("home.realtime.heading")}
            </h2>
            <p className="text-gray-500 text-sm mt-1">{t("home.realtime.subtitle")}</p>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-white rounded-xl border border-gray-100 p-1">
            {(["cartes", "tableau"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setActiveView(v)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === v ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
                }`}
              >
                <i className={v === "cartes" ? "ri-layout-grid-line" : "ri-table-line"} />
                {v === "cartes" ? t("home.realtime.cardsView") : t("home.realtime.tableView")}
              </button>
            ))}
          </div>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: t("home.realtime.avgEvolution"), val: `+${avgEvolution}%`, icon: "ri-line-chart-line", color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: t("home.realtime.transactions"), val: totalTransactions, icon: "ri-exchange-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
            { label: t("home.realtime.highTension"), val: `${forteCount}/12`, icon: "ri-fire-line", color: "text-rose-600", bg: "bg-rose-50" },
            { label: t("home.realtime.medianPrice"), val: "128 000 DA/m²", icon: "ri-money-dollar-circle-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
                <i className={`${kpi.icon} ${kpi.color} text-lg`} />
              </div>
              <div>
                <p className="text-xs text-gray-400">{kpi.label}</p>
                <p className={`text-base font-bold ${kpi.color}`}>{kpi.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-400 font-medium">{t("home.realtime.filter.region")} :</span>
            {(["Toutes", "Centre", "Est", "Ouest", "Sud"] as FilterRegion[]).map((r) => (
              <button
                key={r}
                onClick={() => setFilterRegion(r)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  filterRegion === r ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#0A2342]"
                }`}
              >
                {r === "Toutes" ? t("home.market.allRegions") : r}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-400 font-medium">{t("home.realtime.filter.tension")} :</span>
            {["Toutes", "Forte", "Modérée", "Faible"].map((tensionVal) => (
              <button
                key={tensionVal}
                onClick={() => setFilterTension(tensionVal)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  filterTension === tensionVal ? "bg-[#C9A227] text-[#0A2342]" : "bg-white border border-gray-200 text-gray-500 hover:border-[#C9A227]"
                }`}
              >
                {tensionVal === "Toutes" ? t("home.market.allRegions") : tensionVal}
              </button>
            ))}
          </div>
        </div>

        {/* CARTES VIEW */}
        {activeView === "cartes" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((w) => {
              const cfg = TENSION_CFG[w.tension];
              const isPositive = w.evolution >= 0;
              return (
                <div key={w.wilaya} className="bg-white rounded-2xl border border-gray-100 p-5 hover:border-[#C9A227]/40 transition-all group">
                  {/* Top */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#0A2342]">{w.wilaya}</h4>
                      <span className="text-[10px] text-gray-400">{w.region}</span>
                    </div>
                    <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      {w.tension}
                    </span>
                  </div>

                  {/* Prix médian */}
                  <div className="mb-3">
                    <p className="text-[10px] text-gray-400 mb-0.5">{t("home.realtime.median")}</p>
                    <p className="text-xl font-bold text-[#0A2342]">
                      {w.prixMedian.toLocaleString()} <span className="text-xs font-normal text-gray-400">DA/m²</span>
                    </p>
                  </div>

                  {/* Evolution + sparkline */}
                  <div className="flex items-end justify-between mb-3">
                    <div>
                      <p className="text-[10px] text-gray-400 mb-0.5">{t("home.realtime.evolution")}</p>
                      <div className="flex items-center gap-1">
                        <i className={`${isPositive ? "ri-arrow-up-line text-emerald-500" : "ri-arrow-down-line text-rose-500"} text-sm`} />
                        <span className={`text-sm font-bold ${isPositive ? "text-emerald-600" : "text-rose-600"}`}>
                          {isPositive ? "+" : ""}{w.evolution}%
                        </span>
                      </div>
                    </div>
                    <MiniSparkline data={w.tendance} positive={isPositive} />
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-50">
                    <div>
                      <p className="text-[10px] text-gray-400">{t("home.realtime.transactionsLabel")}</p>
                      <p className="text-xs font-bold text-[#0A2342]">{w.transactions.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">{t("home.realtime.stock")}</p>
                      <p className="text-xs font-bold text-[#0A2342]">{w.stock.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Tension bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-gray-400">{t("home.realtime.tensionIndex")}</span>
                      <span className={`text-[10px] font-bold ${cfg.text}`}>
                        {w.tension === "Forte" ? "85/100" : w.tension === "Modérée" ? "55/100" : "25/100"}
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full transition-all ${cfg.bar}`}
                        style={{ width: w.tension === "Forte" ? "85%" : w.tension === "Modérée" ? "55%" : "25%" }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TABLEAU VIEW */}
        {activeView === "tableau" && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-[#0A2342]/[0.03]">
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("home.realtime.wilaya")}</th>
                    {([
                      { key: "prixMedian" as SortKey, label: t("home.realtime.median") },
                      { key: "evolution" as SortKey, label: t("home.realtime.evolution") },
                      { key: "transactions" as SortKey, label: t("home.realtime.transactionsLabel") },
                      { key: "tension" as SortKey, label: t("home.realtime.tension") },
                    ]).map((col) => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-[#0A2342] transition-colors whitespace-nowrap"
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          <i className={`${sortKey === col.key ? (sortDir === "desc" ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line") : "ri-expand-up-down-line"} text-xs ${sortKey === col.key ? "text-[#C9A227]" : "text-gray-300"}`} />
                        </div>
                      </th>
                    ))}
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("home.realtime.trend")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((w, i) => {
                    const cfg = TENSION_CFG[w.tension];
                    const isPositive = w.evolution >= 0;
                    return (
                      <tr key={w.wilaya} className={`hover:bg-[#0A2342]/[0.02] transition-colors ${i % 2 === 0 ? "" : "bg-gray-50/30"}`}>
                        <td className="px-5 py-4">
                          <div>
                            <p className="text-sm font-bold text-[#0A2342]">{w.wilaya}</p>
                            <p className="text-[10px] text-gray-400">{w.region}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-[#0A2342]">{w.prixMedian.toLocaleString()} DA/m²</p>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1">
                            <i className={`${isPositive ? "ri-arrow-up-line text-emerald-500" : "ri-arrow-down-line text-rose-500"} text-sm`} />
                            <span className={`text-sm font-bold ${isPositive ? "text-emerald-600" : "text-rose-600"}`}>
                              {isPositive ? "+" : ""}{w.evolution}%
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-700">{w.transactions.toLocaleString()}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${cfg.bg} ${cfg.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            {w.tension}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <MiniSparkline data={w.tendance} positive={isPositive} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer note */}
        <div className="flex items-center justify-between mt-6 flex-wrap gap-3">
          <p className="text-xs text-gray-400">
            {t("home.realtime.dataNote")}
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            {Object.entries(TENSION_CFG).map(([k, v]) => (
              <div key={k} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${v.dot}`} />
                <span>{k}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
