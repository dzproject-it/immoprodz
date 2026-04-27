import { useState, useMemo } from "react";

const PRIX_DATA: Record<string, {
  prix: number[];
  tendance: number;
  volumeProjets: number;
  prixParType: Record<string, { min: number; max: number; moy: number }>;
  region: string;
}> = {
  Alger: {
    prix: [85000,87000,86500,88000,90000,91500,93000,95000,94500,96000,98000,100000,102000,103500,105000,107000,108500,110000,112000,113500,115000,117000,118500,120000],
    tendance: 41, volumeProjets: 87, region: "Centre",
    prixParType: {
      "Résidence": { min: 85000, max: 180000, moy: 120000 },
      "Haut standing": { min: 150000, max: 320000, moy: 210000 },
      "Promotionnel": { min: 55000, max: 90000, moy: 72000 },
      "Local commercial": { min: 120000, max: 280000, moy: 190000 },
    },
  },
  Oran: {
    prix: [52000,53000,53500,54000,55000,56500,57000,58000,59000,60000,61500,63000,64000,65500,66000,67000,68500,70000,71000,72500,73000,74500,76000,77000],
    tendance: 48, volumeProjets: 54, region: "Ouest",
    prixParType: {
      "Résidence": { min: 50000, max: 110000, moy: 75000 },
      "Haut standing": { min: 90000, max: 180000, moy: 130000 },
      "Promotionnel": { min: 35000, max: 60000, moy: 48000 },
      "Local commercial": { min: 75000, max: 160000, moy: 110000 },
    },
  },
  Constantine: {
    prix: [42000,43000,43500,44000,45000,45500,46000,47000,48000,49000,50000,51500,52000,53000,54500,55000,56000,57500,58000,59000,60500,61000,62000,63500],
    tendance: 51, volumeProjets: 41, region: "Est",
    prixParType: {
      "Résidence": { min: 42000, max: 90000, moy: 63000 },
      "Haut standing": { min: 75000, max: 160000, moy: 110000 },
      "Promotionnel": { min: 28000, max: 50000, moy: 38000 },
      "Local commercial": { min: 60000, max: 130000, moy: 90000 },
    },
  },
  Annaba: {
    prix: [38000,38500,39000,40000,41000,42000,43000,44000,45000,46000,47500,48000,49000,50500,51000,52000,53000,54500,55000,56500,57000,58000,59000,60000],
    tendance: 58, volumeProjets: 28, region: "Est",
    prixParType: {
      "Résidence": { min: 38000, max: 80000, moy: 57000 },
      "Haut standing": { min: 65000, max: 140000, moy: 95000 },
      "Promotionnel": { min: 25000, max: 45000, moy: 34000 },
      "Local commercial": { min: 50000, max: 115000, moy: 78000 },
    },
  },
  Sétif: {
    prix: [30000,30500,31000,31500,32000,33000,34000,35000,35500,36000,37000,38000,39000,40000,41000,42000,43000,44500,45000,46000,47000,48000,49000,50000],
    tendance: 67, volumeProjets: 22, region: "Est",
    prixParType: {
      "Résidence": { min: 30000, max: 65000, moy: 46000 },
      "Haut standing": { min: 55000, max: 115000, moy: 80000 },
      "Promotionnel": { min: 20000, max: 38000, moy: 28000 },
      "Local commercial": { min: 42000, max: 95000, moy: 64000 },
    },
  },
  Blida: {
    prix: [48000,49000,50000,51000,52000,53500,54000,55000,56500,57000,58000,59500,60000,61000,62500,63000,64000,65500,66000,67000,68500,69000,70000,71000],
    tendance: 48, volumeProjets: 33, region: "Centre",
    prixParType: {
      "Résidence": { min: 48000, max: 100000, moy: 70000 },
      "Haut standing": { min: 85000, max: 165000, moy: 120000 },
      "Promotionnel": { min: 32000, max: 55000, moy: 42000 },
      "Local commercial": { min: 68000, max: 145000, moy: 98000 },
    },
  },
  Tipaza: {
    prix: [55000,56000,57000,58000,59500,60000,61000,62500,63000,64000,65500,67000,68000,69500,70000,72000,73000,74500,76000,77000,78500,80000,81000,82000],
    tendance: 49, volumeProjets: 19, region: "Centre",
    prixParType: {
      "Résidence": { min: 55000, max: 120000, moy: 82000 },
      "Haut standing": { min: 100000, max: 210000, moy: 148000 },
      "Promotionnel": { min: 38000, max: 65000, moy: 50000 },
      "Local commercial": { min: 78000, max: 170000, moy: 116000 },
    },
  },
  Boumerdès: {
    prix: [45000,46000,47000,47500,48500,49000,50000,51500,52000,53000,54000,55500,56000,57000,58500,59000,60000,61500,62000,63000,64500,65000,66000,67000],
    tendance: 49, volumeProjets: 25, region: "Centre",
    prixParType: {
      "Résidence": { min: 45000, max: 95000, moy: 67000 },
      "Haut standing": { min: 80000, max: 155000, moy: 112000 },
      "Promotionnel": { min: 30000, max: 52000, moy: 40000 },
      "Local commercial": { min: 65000, max: 138000, moy: 92000 },
    },
  },
};

const MOIS_LABELS = [
  "Mai 24","Juin 24","Juil 24","Août 24","Sep 24","Oct 24","Nov 24","Déc 24",
  "Jan 25","Fév 25","Mar 25","Avr 25","Mai 25","Juin 25","Juil 25","Août 25",
  "Sep 25","Oct 25","Nov 25","Déc 25","Jan 26","Fév 26","Mar 26","Avr 26",
];

const TYPES_BIEN = ["Résidence", "Haut standing", "Promotionnel", "Local commercial"];

const TYPE_COLORS: Record<string, string> = {
  "Résidence": "#C9A227",
  "Haut standing": "#0A2342",
  "Promotionnel": "#059669",
  "Local commercial": "#dc2626",
};

function formatDA(v: number): string {
  return `${(v / 1000).toFixed(0)}K DA/m²`;
}

export default function ComparaisonWilayas() {
  const wilayasDisponibles = Object.keys(PRIX_DATA);
  const [wilayaA, setWilayaA] = useState("Alger");
  const [wilayaB, setWilayaB] = useState("Oran");
  const [periode, setPeriode] = useState<6 | 12 | 24>(12);
  const [hoveredMois, setHoveredMois] = useState<number | null>(null);
  const [activeType, setActiveType] = useState<string | null>(null);

  const dataA = PRIX_DATA[wilayaA];
  const dataB = PRIX_DATA[wilayaB];

  const sliceStart = 24 - periode;
  const prixA = dataA.prix.slice(sliceStart);
  const prixB = dataB.prix.slice(sliceStart);
  const labels = MOIS_LABELS.slice(sliceStart);

  // Stats clés comparatives
  const statA = useMemo(() => {
    const d = prixA;
    return {
      actuel: d[d.length - 1],
      debut: d[0],
      variation: ((d[d.length - 1] - d[0]) / d[0]) * 100,
      min: Math.min(...d),
      max: Math.max(...d),
    };
  }, [prixA]);

  const statB = useMemo(() => {
    const d = prixB;
    return {
      actuel: d[d.length - 1],
      debut: d[0],
      variation: ((d[d.length - 1] - d[0]) / d[0]) * 100,
      min: Math.min(...d),
      max: Math.max(...d),
    };
  }, [prixB]);

  // Chart SVG
  const cW = 640, cH = 220, padL = 60, padR = 16, padT = 16, padB = 34;
  const iW = cW - padL - padR, iH = cH - padT - padB;
  const allPrix = [...prixA, ...prixB];
  const minP = Math.min(...allPrix) * 0.93;
  const maxP = Math.max(...allPrix) * 1.05;
  const toX = (i: number) => padL + (i / (labels.length - 1)) * iW;
  const toY = (v: number) => padT + iH - ((v - minP) / (maxP - minP)) * iH;
  const path = (arr: number[]) => arr.map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`).join(" ");
  const area = (arr: number[], color: string) => {
    const line = path(arr);
    return `${line} L ${toX(arr.length - 1).toFixed(1)} ${(padT + iH).toFixed(1)} L ${padL.toFixed(1)} ${(padT + iH).toFixed(1)} Z`;
  };
  const yTicks = 4;
  const yStep = (maxP - minP) / yTicks;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-[#0A2342]/5 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center bg-[#0A2342] rounded-xl">
            <i className="ri-bar-chart-grouped-line text-[#C9A227] text-lg" />
          </div>
          <div>
            <h3 className="font-bold text-[#0A2342] text-sm">Comparaison avancée 2 wilayas</h3>
            <p className="text-xs text-gray-400">Courbes, volume de projets, prix par type de bien</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Sélection des 2 wilayas + période */}
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              <span className="inline-block w-3 h-3 rounded-full bg-[#C9A227] mr-1.5 align-middle" />
              Wilaya A
            </label>
            <select
              value={wilayaA}
              onChange={(e) => { if (e.target.value !== wilayaB) setWilayaA(e.target.value); }}
              className="w-full px-3 py-2.5 border-2 border-[#C9A227] rounded-xl text-sm font-semibold text-[#0A2342] bg-[#C9A227]/5 focus:outline-none cursor-pointer"
            >
              {wilayasDisponibles.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-center pb-2">
            <button
              onClick={() => { const tmp = wilayaA; setWilayaA(wilayaB); setWilayaB(tmp); }}
              className="w-9 h-9 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
              title="Inverser"
            >
              <i className="ri-arrow-left-right-line text-gray-500" />
            </button>
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              <span className="inline-block w-3 h-3 rounded-full bg-[#0A2342] mr-1.5 align-middle" />
              Wilaya B
            </label>
            <select
              value={wilayaB}
              onChange={(e) => { if (e.target.value !== wilayaA) setWilayaB(e.target.value); }}
              className="w-full px-3 py-2.5 border-2 border-[#0A2342] rounded-xl text-sm font-semibold text-[#0A2342] bg-[#0A2342]/5 focus:outline-none cursor-pointer"
            >
              {wilayasDisponibles.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-1.5 pb-0.5">
            {([6, 12, 24] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriode(p)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  periode === p ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {p}M
              </button>
            ))}
          </div>
        </div>

        {/* Graphique comparatif */}
        <div>
          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${cW} ${cH}`}
              className="w-full"
              style={{ minWidth: "360px" }}
              onMouseLeave={() => setHoveredMois(null)}
            >
              {/* Grid */}
              {Array.from({ length: yTicks + 1 }).map((_, i) => {
                const v = minP + yStep * i;
                const y = toY(v);
                return (
                  <g key={i}>
                    <line x1={padL} y1={y} x2={padL + iW} y2={y} stroke="#f3f4f6" strokeWidth="1" />
                    <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="9" fill="#9ca3af">{(v / 1000).toFixed(0)}K</text>
                  </g>
                );
              })}

              {/* X labels */}
              {labels.map((lbl, i) => {
                const step = Math.max(1, Math.floor(labels.length / 7));
                if (i % step !== 0 && i !== labels.length - 1) return null;
                return (
                  <text key={i} x={toX(i)} y={padT + iH + 22} textAnchor="middle" fontSize="8" fill="#9ca3af">{lbl}</text>
                );
              })}

              {/* Hover zones */}
              {labels.map((_, i) => (
                <rect
                  key={i}
                  x={toX(i) - iW / (labels.length - 1) / 2}
                  y={padT}
                  width={iW / (labels.length - 1)}
                  height={iH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredMois(i)}
                  style={{ cursor: "crosshair" }}
                />
              ))}

              {/* Area A */}
              <path d={area(prixA, "#C9A227")} fill="#C9A227" fillOpacity="0.08" />
              {/* Area B */}
              <path d={area(prixB, "#0A2342")} fill="#0A2342" fillOpacity="0.06" />

              {/* Line A */}
              <path d={path(prixA)} fill="none" stroke="#C9A227" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* Line B */}
              <path d={path(prixB)} fill="none" stroke="#0A2342" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Hover line + dots */}
              {hoveredMois !== null && (
                <>
                  <line
                    x1={toX(hoveredMois)} y1={padT}
                    x2={toX(hoveredMois)} y2={padT + iH}
                    stroke="#6b7280" strokeWidth="1" strokeDasharray="3 2" strokeOpacity="0.5"
                  />
                  <circle cx={toX(hoveredMois)} cy={toY(prixA[hoveredMois])} r={5} fill="white" stroke="#C9A227" strokeWidth="2.5" />
                  <circle cx={toX(hoveredMois)} cy={toY(prixB[hoveredMois])} r={5} fill="white" stroke="#0A2342" strokeWidth="2.5" />
                </>
              )}
            </svg>
          </div>

          {/* Tooltip */}
          {hoveredMois !== null && labels[hoveredMois] && (
            <div className="mt-2 grid grid-cols-3 gap-3 bg-[#0A2342] rounded-xl p-3 text-white">
              <div className="text-center">
                <p className="text-[10px] text-white/50">{labels[hoveredMois]}</p>
              </div>
              <div className="text-center">
                <div className="h-0.5 w-12 bg-[#C9A227] mx-auto mb-1 rounded" />
                <p className="text-[10px] text-white/60">{wilayaA}</p>
                <p className="text-sm font-bold text-[#C9A227]">{(prixA[hoveredMois] / 1000).toFixed(0)}K DA/m²</p>
              </div>
              <div className="text-center">
                <div className="h-0.5 w-12 bg-white/50 mx-auto mb-1 rounded" />
                <p className="text-[10px] text-white/60">{wilayaB}</p>
                <p className="text-sm font-bold text-white">{(prixB[hoveredMois] / 1000).toFixed(0)}K DA/m²</p>
              </div>
            </div>
          )}
        </div>

        {/* KPIs côte à côte */}
        <div className="grid grid-cols-2 gap-4">
          {/* Colonne A */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-[#C9A227]" />
              <span className="font-bold text-[#0A2342] text-sm">{wilayaA}</span>
              <span className="text-xs text-gray-400">{dataA.region}</span>
            </div>
            {[
              { label: "Prix actuel", val: formatDA(statA.actuel), hi: statA.actuel > statB.actuel },
              { label: `Variation ${periode}M`, val: `${statA.variation >= 0 ? "+" : ""}${statA.variation.toFixed(1)}%`, hi: statA.variation > statB.variation },
              { label: "Prix min.", val: formatDA(statA.min), hi: statA.min < statB.min },
              { label: "Prix max.", val: formatDA(statA.max), hi: statA.max > statB.max },
              { label: "Volume projets", val: `${dataA.volumeProjets} projets`, hi: dataA.volumeProjets > dataB.volumeProjets },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${item.hi ? "bg-[#C9A227]/10 border border-[#C9A227]/20" : "bg-gray-50"}`}
              >
                <span className="text-xs text-gray-500">{item.label}</span>
                <span className={`text-xs font-bold ${item.hi ? "text-[#C9A227]" : "text-[#0A2342]"}`}>
                  {item.hi && <i className="ri-trophy-line mr-1 text-[10px]" />}
                  {item.val}
                </span>
              </div>
            ))}
          </div>

          {/* Colonne B */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-[#0A2342]" />
              <span className="font-bold text-[#0A2342] text-sm">{wilayaB}</span>
              <span className="text-xs text-gray-400">{dataB.region}</span>
            </div>
            {[
              { label: "Prix actuel", val: formatDA(statB.actuel), hi: statB.actuel > statA.actuel },
              { label: `Variation ${periode}M`, val: `${statB.variation >= 0 ? "+" : ""}${statB.variation.toFixed(1)}%`, hi: statB.variation > statA.variation },
              { label: "Prix min.", val: formatDA(statB.min), hi: statB.min < statA.min },
              { label: "Prix max.", val: formatDA(statB.max), hi: statB.max > statA.max },
              { label: "Volume projets", val: `${dataB.volumeProjets} projets`, hi: dataB.volumeProjets > dataA.volumeProjets },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${item.hi ? "bg-[#0A2342]/10 border border-[#0A2342]/15" : "bg-gray-50"}`}
              >
                <span className="text-xs text-gray-500">{item.label}</span>
                <span className={`text-xs font-bold ${item.hi ? "text-[#0A2342]" : "text-gray-500"}`}>
                  {item.hi && <i className="ri-trophy-line mr-1 text-[10px]" />}
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Prix par type de bien */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider">Prix au m² par type de bien</h4>
            <div className="flex gap-1">
              {TYPES_BIEN.map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveType(activeType === t ? null : t)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors cursor-pointer border ${
                    activeType === t || activeType === null
                      ? "border-transparent text-white"
                      : "border-gray-200 text-gray-400 bg-white"
                  }`}
                  style={activeType === t || activeType === null ? { backgroundColor: TYPE_COLORS[t] } : undefined}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {TYPES_BIEN.filter((t) => activeType === null || activeType === t).map((type) => {
              const tA = dataA.prixParType[type];
              const tB = dataB.prixParType[type];
              const color = TYPE_COLORS[type];
              const maxVal = Math.max(tA.max, tB.max);

              return (
                <div key={type} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
                    <span className="text-xs font-bold text-[#0A2342]">{type}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {/* Wilaya A */}
                    <div>
                      <p className="text-[10px] text-gray-400 mb-1.5 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#C9A227] inline-block" />
                        {wilayaA}
                      </p>
                      <div className="space-y-1.5">
                        {[
                          { label: "Min", val: tA.min, width: (tA.min / maxVal) * 100 },
                          { label: "Moy", val: tA.moy, width: (tA.moy / maxVal) * 100 },
                          { label: "Max", val: tA.max, width: (tA.max / maxVal) * 100 },
                        ].map((row) => (
                          <div key={row.label} className="flex items-center gap-2">
                            <span className="text-[9px] text-gray-400 w-5 flex-shrink-0">{row.label}</span>
                            <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-[#C9A227]" style={{ width: `${row.width}%` }} />
                            </div>
                            <span className="text-[9px] font-semibold text-[#0A2342] w-14 text-right">{(row.val / 1000).toFixed(0)}K</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Wilaya B */}
                    <div>
                      <p className="text-[10px] text-gray-400 mb-1.5 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#0A2342] inline-block" />
                        {wilayaB}
                      </p>
                      <div className="space-y-1.5">
                        {[
                          { label: "Min", val: tB.min, width: (tB.min / maxVal) * 100 },
                          { label: "Moy", val: tB.moy, width: (tB.moy / maxVal) * 100 },
                          { label: "Max", val: tB.max, width: (tB.max / maxVal) * 100 },
                        ].map((row) => (
                          <div key={row.label} className="flex items-center gap-2">
                            <span className="text-[9px] text-gray-400 w-5 flex-shrink-0">{row.label}</span>
                            <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-[#0A2342]" style={{ width: `${row.width}%` }} />
                            </div>
                            <span className="text-[9px] font-semibold text-[#0A2342] w-14 text-right">{(row.val / 1000).toFixed(0)}K</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Verdict */}
        <div className="bg-[#0A2342] rounded-2xl p-5 text-white">
          <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
            <i className="ri-scales-3-line text-[#C9A227]" />
            Verdict de la comparaison
          </h4>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <p className="text-white/50 text-[10px] uppercase tracking-wider">Points forts de {wilayaA}</p>
              {statA.actuel > statB.actuel && <p className="flex items-center gap-1.5"><i className="ri-check-line text-[#C9A227]" /> Prix plus élevés (marché premium)</p>}
              {dataA.volumeProjets > dataB.volumeProjets && <p className="flex items-center gap-1.5"><i className="ri-check-line text-[#C9A227]" /> Plus d&apos;offre disponible</p>}
              {statA.variation > statB.variation && <p className="flex items-center gap-1.5"><i className="ri-check-line text-[#C9A227]" /> Dynamisme plus fort sur {periode} mois</p>}
              {statA.actuel < statB.actuel && <p className="flex items-center gap-1.5"><i className="ri-check-line text-[#C9A227]" /> Prix plus accessibles</p>}
            </div>
            <div className="space-y-2">
              <p className="text-white/50 text-[10px] uppercase tracking-wider">Points forts de {wilayaB}</p>
              {statB.actuel > statA.actuel && <p className="flex items-center gap-1.5"><i className="ri-check-line text-emerald-400" /> Prix plus élevés (marché premium)</p>}
              {dataB.volumeProjets > dataA.volumeProjets && <p className="flex items-center gap-1.5"><i className="ri-check-line text-emerald-400" /> Plus d&apos;offre disponible</p>}
              {statB.variation > statA.variation && <p className="flex items-center gap-1.5"><i className="ri-check-line text-emerald-400" /> Dynamisme plus fort sur {periode} mois</p>}
              {statB.actuel < statA.actuel && <p className="flex items-center gap-1.5"><i className="ri-check-line text-emerald-400" /> Prix plus accessibles</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
