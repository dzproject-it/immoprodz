import { useMemo } from "react";
import type { Transaction } from "@/hooks/useParrainagePoints";

interface Props {
  transactions: Transaction[];
  period: number;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

export default function PointsEvolutionChart({ transactions, period }: Props) {
  const chartData = useMemo(() => {
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let filtered = sorted;
    if (period > 0) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - period);
      filtered = sorted.filter((t) => new Date(t.date) >= cutoff);
    }

    if (filtered.length === 0) return [];

    // Build cumulative points per day
    const dayMap = new Map<string, number>();
    let cumul = 0;

    // Start from initial balance before the period
    const beforePeriod = sorted.filter((t) => !filtered.includes(t));
    beforePeriod.forEach((t) => { cumul += t.points; });

    filtered.forEach((t) => {
      cumul += t.points;
      dayMap.set(t.date, cumul);
    });

    const points: { date: string; value: number }[] = [];
    dayMap.forEach((value, date) => points.push({ date, value }));
    points.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return points;
  }, [transactions, period]);

  if (chartData.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
        <div className="text-center">
          <div className="w-10 h-10 flex items-center justify-center mx-auto mb-2">
            <i className="ri-bar-chart-2-line text-2xl text-gray-300" />
          </div>
          Aucune donnée pour cette période
        </div>
      </div>
    );
  }

  const maxVal = Math.max(...chartData.map((d) => d.value), 1);
  const minVal = Math.min(...chartData.map((d) => d.value), 0);
  const range = maxVal - minVal || 1;

  const W = 800;
  const H = 200;
  const PAD_L = 60;
  const PAD_R = 20;
  const PAD_T = 20;
  const PAD_B = 40;
  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;

  const toX = (i: number) => PAD_L + (i / Math.max(chartData.length - 1, 1)) * chartW;
  const toY = (v: number) => PAD_T + chartH - ((v - minVal) / range) * chartH;

  const pathD = chartData
    .map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(d.value).toFixed(1)}`)
    .join(" ");

  const areaD = `${pathD} L ${toX(chartData.length - 1).toFixed(1)} ${(PAD_T + chartH).toFixed(1)} L ${PAD_L.toFixed(1)} ${(PAD_T + chartH).toFixed(1)} Z`;

  // Y-axis labels
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
    y: PAD_T + chartH - f * chartH,
    label: Math.round(minVal + f * range).toLocaleString(),
  }));

  // X-axis labels (show max 6)
  const step = Math.max(1, Math.floor(chartData.length / 6));
  const xLabels = chartData
    .filter((_, i) => i % step === 0 || i === chartData.length - 1)
    .map((d, _, arr) => {
      const idx = chartData.indexOf(d);
      return { x: toX(idx), label: formatDate(d.date) };
    });

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ minWidth: 320, height: "auto", maxHeight: 220 }}
        aria-label="Graphique évolution des points"
      >
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A227" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {yTicks.map((tick) => (
          <line
            key={tick.label}
            x1={PAD_L}
            y1={tick.y}
            x2={W - PAD_R}
            y2={tick.y}
            stroke="#E5E7EB"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        {/* Y-axis labels */}
        {yTicks.map((tick) => (
          <text
            key={tick.label}
            x={PAD_L - 8}
            y={tick.y + 4}
            textAnchor="end"
            fontSize="10"
            fill="#9CA3AF"
          >
            {tick.label}
          </text>
        ))}

        {/* X-axis labels */}
        {xLabels.map((xl) => (
          <text
            key={xl.label + xl.x}
            x={xl.x}
            y={H - 8}
            textAnchor="middle"
            fontSize="10"
            fill="#9CA3AF"
          >
            {xl.label}
          </text>
        ))}

        {/* Area fill */}
        <path d={areaD} fill="url(#areaGrad)" />

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke="#C9A227"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {chartData.map((d, i) => (
          <g key={d.date + i}>
            <circle
              cx={toX(i)}
              cy={toY(d.value)}
              r="4"
              fill="white"
              stroke="#C9A227"
              strokeWidth="2"
            />
            {/* Tooltip on hover via title */}
            <title>{formatDate(d.date)} : {d.value.toLocaleString()} pts</title>
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2 px-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 bg-[#C9A227] rounded-full" />
          <span className="text-xs text-gray-400">Solde cumulé</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border-2 border-[#C9A227] bg-white" />
          <span className="text-xs text-gray-400">Transaction</span>
        </div>
      </div>
    </div>
  );
}
