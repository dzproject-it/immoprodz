import { useState } from "react";

interface WilayaData {
  nom: string;
  region: string;
  prixM2: number;
  variation24m: number;
  nbProjets: number;
  dynamisme: number;
  tendance: "hausse" | "baisse" | "stable";
}

const WILAYAS_CHALEUR: WilayaData[] = [
  { nom: "Alger", region: "Centre", prixM2: 120000, variation24m: 41, nbProjets: 58, dynamisme: 85, tendance: "hausse" },
  { nom: "Tipaza", region: "Centre", prixM2: 82000, variation24m: 49, nbProjets: 24, dynamisme: 78, tendance: "hausse" },
  { nom: "Blida", region: "Centre", prixM2: 71000, variation24m: 48, nbProjets: 19, dynamisme: 72, tendance: "hausse" },
  { nom: "Boumerdès", region: "Centre", prixM2: 67000, variation24m: 49, nbProjets: 17, dynamisme: 70, tendance: "hausse" },
  { nom: "Tizi Ouzou", region: "Centre", prixM2: 58000, variation24m: 38, nbProjets: 12, dynamisme: 60, tendance: "hausse" },
  { nom: "Médéa", region: "Centre", prixM2: 42000, variation24m: 28, nbProjets: 8, dynamisme: 42, tendance: "stable" },
  { nom: "M'Sila", region: "Centre", prixM2: 31000, variation24m: 22, nbProjets: 5, dynamisme: 28, tendance: "stable" },
  { nom: "Oran", region: "Ouest", prixM2: 77000, variation24m: 48, nbProjets: 34, dynamisme: 76, tendance: "hausse" },
  { nom: "Tlemcen", region: "Ouest", prixM2: 54000, variation24m: 36, nbProjets: 15, dynamisme: 55, tendance: "hausse" },
  { nom: "Sidi Bel Abbès", region: "Ouest", prixM2: 44000, variation24m: 29, nbProjets: 11, dynamisme: 45, tendance: "stable" },
  { nom: "Mostaganem", region: "Ouest", prixM2: 48000, variation24m: 33, nbProjets: 9, dynamisme: 50, tendance: "hausse" },
  { nom: "Mascara", region: "Ouest", prixM2: 36000, variation24m: 24, nbProjets: 6, dynamisme: 35, tendance: "stable" },
  { nom: "Aïn Témouchent", region: "Ouest", prixM2: 34000, variation24m: 20, nbProjets: 4, dynamisme: 30, tendance: "stable" },
  { nom: "Relizane", region: "Ouest", prixM2: 29000, variation24m: 17, nbProjets: 3, dynamisme: 22, tendance: "stable" },
  { nom: "Tiaret", region: "Ouest", prixM2: 27000, variation24m: 15, nbProjets: 3, dynamisme: 20, tendance: "stable" },
  { nom: "Saïda", region: "Ouest", prixM2: 24000, variation24m: 12, nbProjets: 2, dynamisme: 15, tendance: "stable" },
  { nom: "Constantine", region: "Est", prixM2: 63500, variation24m: 51, nbProjets: 27, dynamisme: 80, tendance: "hausse" },
  { nom: "Annaba", region: "Est", prixM2: 60000, variation24m: 58, nbProjets: 23, dynamisme: 82, tendance: "hausse" },
  { nom: "Sétif", region: "Est", prixM2: 50000, variation24m: 67, nbProjets: 31, dynamisme: 90, tendance: "hausse" },
  { nom: "Béjaïa", region: "Est", prixM2: 55000, variation24m: 44, nbProjets: 16, dynamisme: 65, tendance: "hausse" },
  { nom: "Skikda", region: "Est", prixM2: 46000, variation24m: 38, nbProjets: 13, dynamisme: 55, tendance: "hausse" },
  { nom: "Guelma", region: "Est", prixM2: 38000, variation24m: 30, nbProjets: 8, dynamisme: 40, tendance: "stable" },
  { nom: "Batna", region: "Est", prixM2: 41000, variation24m: 32, nbProjets: 10, dynamisme: 44, tendance: "hausse" },
  { nom: "Oum El Bouaghi", region: "Est", prixM2: 33000, variation24m: 22, nbProjets: 5, dynamisme: 28, tendance: "stable" },
  { nom: "Tébessa", region: "Est", prixM2: 30000, variation24m: 18, nbProjets: 4, dynamisme: 22, tendance: "stable" },
  { nom: "Jijel", region: "Est", prixM2: 35000, variation24m: 25, nbProjets: 6, dynamisme: 32, tendance: "stable" },
  { nom: "Ouargla", region: "Sud", prixM2: 22000, variation24m: 12, nbProjets: 4, dynamisme: 14, tendance: "stable" },
  { nom: "Biskra", region: "Sud", prixM2: 25000, variation24m: 15, nbProjets: 5, dynamisme: 18, tendance: "stable" },
  { nom: "Laghouat", region: "Sud", prixM2: 18000, variation24m: 8, nbProjets: 2, dynamisme: 10, tendance: "stable" },
  { nom: "Ghardaïa", region: "Sud", prixM2: 20000, variation24m: 10, nbProjets: 3, dynamisme: 12, tendance: "stable" },
  { nom: "El Oued", region: "Sud", prixM2: 16000, variation24m: 7, nbProjets: 2, dynamisme: 8, tendance: "stable" },
];

type MetricType = "prixM2" | "variation24m" | "dynamisme" | "nbProjets";

const METRICS: { key: MetricType; label: string; icon: string; format: (v: WilayaData) => string; max: number }[] = [
  { key: "prixM2", label: "Prix au m²", icon: "ri-money-dollar-circle-line", format: (w) => `${(w.prixM2 / 1000).toFixed(0)}K DA`, max: 120000 },
  { key: "variation24m", label: "Hausse 24 mois", icon: "ri-arrow-up-circle-line", format: (w) => `+${w.variation24m}%`, max: 67 },
  { key: "dynamisme", label: "Dynamisme", icon: "ri-fire-line", format: (w) => `${w.dynamisme}/100`, max: 100 },
  { key: "nbProjets", label: "Projets actifs", icon: "ri-building-2-line", format: (w) => `${w.nbProjets} projets`, max: 58 },
];

const REGIONS = ["Tous", "Centre", "Est", "Ouest", "Sud"];

function getColor(value: number, max: number, metric: MetricType): string {
  const pct = value / max;
  if (metric === "prixM2") {
    if (pct >= 0.85) return "#7b1d1d";
    if (pct >= 0.65) return "#c0392b";
    if (pct >= 0.5) return "#e67e22";
    if (pct >= 0.35) return "#f39c12";
    if (pct >= 0.2) return "#27ae60";
    return "#1e8449";
  }
  if (metric === "variation24m" || metric === "dynamisme") {
    if (pct >= 0.85) return "#0d6b3c";
    if (pct >= 0.65) return "#16a34a";
    if (pct >= 0.5) return "#22c55e";
    if (pct >= 0.35) return "#86efac";
    if (pct >= 0.2) return "#dcfce7";
    return "#f0fdf4";
  }
  if (pct >= 0.7) return "#1e3a5f";
  if (pct >= 0.5) return "#1d4ed8";
  if (pct >= 0.3) return "#3b82f6";
  if (pct >= 0.15) return "#93c5fd";
  return "#dbeafe";
}

function getTextColor(bgHex: string): string {
  const lightBgs = ["#f0fdf4", "#dcfce7", "#86efac", "#dbeafe", "#93c5fd"];
  return lightBgs.includes(bgHex) ? "#0A2342" : "#ffffff";
}

export default function CarteChaleur() {
  const [metric, setMetric] = useState<MetricType>("prixM2");
  const [region, setRegion] = useState("Tous");
  const [hovered, setHovered] = useState<WilayaData | null>(null);
  const [sortBy, setSortBy] = useState<"nom" | "valeur">("valeur");

  const activeMetric = METRICS.find((m) => m.key === metric)!;

  const filtered = WILAYAS_CHALEUR
    .filter((w) => region === "Tous" || w.region === region)
    .sort((a, b) => {
      if (sortBy === "nom") return a.nom.localeCompare(b.nom);
      return (b[metric] as number) - (a[metric] as number);
    });

  const byRegion: Record<string, WilayaData[]> = {};
  filtered.forEach((w) => {
    if (!byRegion[w.region]) byRegion[w.region] = [];
    byRegion[w.region].push(w);
  });

  const top5 = [...WILAYAS_CHALEUR].sort((a, b) => (b[metric] as number) - (a[metric] as number)).slice(0, 5);
  const bottom5 = [...WILAYAS_CHALEUR].sort((a, b) => (a[metric] as number) - (b[metric] as number)).slice(0, 5);

  const WilayaCell = ({ w }: { w: WilayaData }) => {
    const val = w[metric] as number;
    const bg = getColor(val, activeMetric.max, metric);
    const color = getTextColor(bg);
    return (
      <button
        onMouseEnter={() => setHovered(w)}
        onMouseLeave={() => setHovered(null)}
        className="relative rounded-xl p-3 text-center transition-transform hover:scale-105 cursor-pointer"
        style={{ backgroundColor: bg }}
      >
        <p className="text-xs font-bold leading-tight mb-1" style={{ color }}>{w.nom}</p>
        <p className="text-[10px] font-semibold" style={{ color: `${color}cc` }}>
          {activeMetric.format(w)}
        </p>
        {w.tendance === "hausse" && (
          <div className="absolute top-1 right-1 w-3 h-3 flex items-center justify-center">
            <i className="ri-arrow-up-s-line text-[8px]" style={{ color }} />
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 flex items-center justify-center bg-[#C9A227]/10 rounded-xl">
            <i className="ri-fire-line text-[#C9A227] text-xl" />
          </div>
          <div>
            <h2 className="font-black text-[#0A2342] text-lg">Carte de chaleur des prix</h2>
            <p className="text-xs text-gray-400">Visualisation colorée par intensité — {WILAYAS_CHALEUR.length} wilayas analysées</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {METRICS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMetric(m.key)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                metric === m.key
                  ? "border-[#C9A227] bg-[#C9A227]/10 text-[#0A2342]"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <i className={`${m.icon} ${metric === m.key ? "text-[#C9A227]" : "text-gray-400"}`} />
              </div>
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 flex-wrap">
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  region === r ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex gap-1 ml-auto">
            {(["valeur", "nom"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  sortBy === s ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500"
                }`}
              >
                {s === "valeur" ? "Par valeur" : "Alphabétique"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grille de chaleur */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        {region === "Tous" ? (
          <div className="space-y-5">
            {Object.entries(byRegion).map(([reg, wilayas]) => (
              <div key={reg}>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gray-100" />
                  {reg}
                  <div className="h-px flex-1 bg-gray-100" />
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
                  {wilayas.map((w) => <WilayaCell key={w.nom} w={w} />)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
            {filtered.map((w) => <WilayaCell key={w.nom} w={w} />)}
          </div>
        )}

        {/* Légende gradient */}
        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-2 font-medium">{metric === "prixM2" ? "Intensité des prix" : "Niveau d'activité"}</p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400">Faible</span>
            <div className="flex-1 h-3 rounded-full overflow-hidden flex">
              {(metric === "prixM2"
                ? ["#1e8449", "#27ae60", "#f39c12", "#e67e22", "#c0392b", "#7b1d1d"]
                : metric === "nbProjets"
                ? ["#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a5f", "#0A2342"]
                : ["#f0fdf4", "#dcfce7", "#86efac", "#22c55e", "#16a34a", "#0d6b3c"]
              ).map((c, i) => (
                <div key={i} className="flex-1 h-full" style={{ backgroundColor: c }} />
              ))}
            </div>
            <span className="text-[10px] text-gray-400">Élevé</span>
          </div>
        </div>
      </div>

      {/* Tooltip wilaya survolée */}
      {hovered ? (
        <div className="bg-[#0A2342] rounded-2xl p-5 text-white border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-xl text-[#C9A227]">{hovered.nom}</h3>
              <span className="text-xs text-white/50 bg-white/10 px-2 py-0.5 rounded-full">{hovered.region}</span>
            </div>
            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${
              hovered.tendance === "hausse" ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-300"
            }`}>
              <i className={hovered.tendance === "hausse" ? "ri-arrow-up-circle-line" : "ri-subtract-line"} />
              {hovered.tendance === "hausse" ? "En hausse" : "Stable"}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Prix moyen", val: `${(hovered.prixM2 / 1000).toFixed(0)}K DA/m²`, icon: "ri-money-dollar-circle-line", color: "text-[#C9A227]" },
              { label: "Hausse 24M", val: `+${hovered.variation24m}%`, icon: "ri-arrow-up-circle-line", color: "text-emerald-400" },
              { label: "Dynamisme", val: `${hovered.dynamisme}/100`, icon: "ri-fire-line", color: "text-orange-400" },
              { label: "Projets actifs", val: `${hovered.nbProjets} projets`, icon: "ri-building-2-line", color: "text-sky-400" },
            ].map((item) => (
              <div key={item.label} className="bg-white/10 rounded-xl p-3 text-center">
                <div className="w-6 h-6 flex items-center justify-center mx-auto mb-1">
                  <i className={`${item.icon} ${item.color}`} />
                </div>
                <p className={`text-sm font-black ${item.color}`}>{item.val}</p>
                <p className="text-[10px] text-white/40 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-[#F8F8F8] rounded-2xl p-4 border border-gray-100 text-center">
          <i className="ri-cursor-line text-gray-300 text-2xl mb-2 block" />
          <p className="text-xs text-gray-400">Survolez une wilaya pour voir ses indicateurs détaillés</p>
        </div>
      )}

      {/* Top / Flop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h3 className="font-bold text-[#0A2342] text-sm mb-4 flex items-center gap-2">
            <div className="w-6 h-6 flex items-center justify-center bg-emerald-100 rounded-lg">
              <i className="ri-award-line text-emerald-600 text-sm" />
            </div>
            Top 5 — {activeMetric.label}
          </h3>
          <div className="space-y-2">
            {top5.map((w, i) => {
              const val = w[metric] as number;
              const pct = (val / activeMetric.max) * 100;
              const bg = getColor(val, activeMetric.max, metric);
              return (
                <div key={w.nom} className="flex items-center gap-3">
                  <span className="text-xs font-black text-gray-300 w-4 shrink-0">#{i + 1}</span>
                  <div className="w-20 shrink-0">
                    <span className="text-xs font-semibold text-[#0A2342]">{w.nom}</span>
                  </div>
                  <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-4 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: bg }} />
                  </div>
                  <span className="text-xs font-bold text-[#0A2342] shrink-0 text-right w-20">{activeMetric.format(w)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h3 className="font-bold text-[#0A2342] text-sm mb-4 flex items-center gap-2">
            <div className="w-6 h-6 flex items-center justify-center bg-sky-100 rounded-lg">
              <i className="ri-arrow-down-circle-line text-sky-600 text-sm" />
            </div>
            Opportunités — Prix les plus bas
          </h3>
          <div className="space-y-2">
            {bottom5.map((w, i) => {
              const val = w[metric] as number;
              const pct = (val / activeMetric.max) * 100;
              const bg = getColor(val, activeMetric.max, metric);
              return (
                <div key={w.nom} className="flex items-center gap-3">
                  <span className="text-xs font-black text-gray-300 w-4 shrink-0">#{i + 1}</span>
                  <div className="w-20 shrink-0">
                    <span className="text-xs font-semibold text-[#0A2342]">{w.nom}</span>
                  </div>
                  <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-4 rounded-full transition-all" style={{ width: `${Math.max(pct, 5)}%`, backgroundColor: bg }} />
                  </div>
                  <span className="text-xs font-bold text-[#0A2342] shrink-0 text-right w-20">{activeMetric.format(w)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stats globales */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: "ri-map-2-line", label: "Wilayas analysées", val: `${WILAYAS_CHALEUR.length}`, bg: "bg-[#0A2342]/5", color: "text-[#0A2342]" },
          { icon: "ri-arrow-up-circle-line", label: "En forte hausse", val: `${WILAYAS_CHALEUR.filter(w => w.variation24m >= 45).length}`, bg: "bg-emerald-50", color: "text-emerald-700" },
          { icon: "ri-fire-line", label: "Score moyen", val: `${Math.round(WILAYAS_CHALEUR.reduce((s, w) => s + w.dynamisme, 0) / WILAYAS_CHALEUR.length)}/100`, bg: "bg-orange-50", color: "text-orange-600" },
          { icon: "ri-building-2-line", label: "Projets totaux", val: `${WILAYAS_CHALEUR.reduce((s, w) => s + w.nbProjets, 0)}+`, bg: "bg-[#C9A227]/10", color: "text-[#C9A227]" },
        ].map((item) => (
          <div key={item.label} className={`${item.bg} rounded-2xl p-4`}>
            <div className="w-8 h-8 flex items-center justify-center bg-white rounded-lg mb-2">
              <i className={`${item.icon} ${item.color} text-base`} />
            </div>
            <p className={`text-xl font-black ${item.color}`}>{item.val}</p>
            <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
