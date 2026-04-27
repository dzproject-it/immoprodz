interface Props {
  wilayaNom: string;
  prixActuel: number;
  variation: number;
}

const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

function generateHistory(prixActuel: number, variation: number): number[] {
  const monthly = variation / 12;
  const points: number[] = [];
  for (let i = 11; i >= 0; i--) {
    const factor = 1 - (monthly / 100) * i;
    points.push(Math.round(prixActuel * factor));
  }
  return points;
}

function formatK(n: number) {
  return `${Math.round(n / 1000)}k`;
}

export default function PrixEvolutionChart({ wilayaNom, prixActuel, variation }: Props) {
  const data = generateHistory(prixActuel, variation);
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const W = 560;
  const H = 120;
  const PAD = { top: 12, right: 16, bottom: 28, left: 48 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  const pts = data.map((v, i) => ({
    x: PAD.left + (i / (data.length - 1)) * chartW,
    y: PAD.top + chartH - ((v - min) / range) * chartH,
    v,
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${(PAD.top + chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(PAD.top + chartH).toFixed(1)} Z`;

  const last = pts[pts.length - 1];
  const first = pts[0];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[#0A2342]">Évolution des prix — {wilayaNom}</h3>
          <p className="text-xs text-gray-400 mt-0.5">12 derniers mois · Prix médian au m²</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-xl">
          <i className="ri-arrow-up-line text-emerald-600 text-xs" />
          <span className="text-xs font-bold text-emerald-600">+{variation}% / an</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 280 }}>
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A227" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = PAD.top + chartH * (1 - t);
            const val = min + range * t;
            return (
              <g key={t}>
                <line x1={PAD.left} y1={y} x2={PAD.left + chartW} y2={y} stroke="#f3f4f6" strokeWidth="1" />
                <text x={PAD.left - 6} y={y + 4} textAnchor="end" fontSize="9" fill="#9ca3af">{formatK(val)}</text>
              </g>
            );
          })}

          {/* Month labels */}
          {pts.map((p, i) => (
            i % 2 === 0 && (
              <text key={i} x={p.x} y={H - 4} textAnchor="middle" fontSize="9" fill="#9ca3af">
                {MONTHS[i]}
              </text>
            )
          ))}

          {/* Area */}
          <path d={areaD} fill="url(#areaGrad)" />

          {/* Line */}
          <path d={pathD} fill="none" stroke="#C9A227" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* First dot */}
          <circle cx={first.x} cy={first.y} r="3" fill="#C9A227" opacity="0.5" />

          {/* Last dot + label */}
          <circle cx={last.x} cy={last.y} r="4" fill="#C9A227" />
          <rect x={last.x - 22} y={last.y - 22} width="44" height="16" rx="4" fill="#0A2342" />
          <text x={last.x} y={last.y - 11} textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">
            {formatK(last.v)} DA
          </text>
        </svg>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-gray-100">
        {[
          { label: "Il y a 12 mois", val: `${formatK(data[0])} DA`, color: "text-gray-500" },
          { label: "Aujourd'hui", val: `${formatK(data[11])} DA`, color: "text-[#C9A227] font-bold" },
          { label: "Hausse annuelle", val: `+${variation}%`, color: "text-emerald-600 font-bold" },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className={`text-sm ${s.color}`}>{s.val}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
