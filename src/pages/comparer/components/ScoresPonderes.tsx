import { useMemo } from "react";
import type { Projet } from "@/mocks/projets";

interface ScoresProps {
  projets: Projet[];
}

interface Critere {
  label: string;
  poids: number;
  icon: string;
  compute: (p: Projet) => number; // 0-100
  format: (p: Projet) => string;
}

const CRITERES: Critere[] = [
  {
    label: "Prix",
    poids: 30,
    icon: "ri-money-dollar-circle-line",
    compute: (p) => {
      const MIN = 8_000_000;
      const MAX = 100_000_000;
      return Math.round(100 - ((p.prixMin - MIN) / (MAX - MIN)) * 100);
    },
    format: (p) => new Intl.NumberFormat("fr-DZ").format(p.prixMin) + " DA",
  },
  {
    label: "Localisation",
    poids: 25,
    icon: "ri-map-pin-2-line",
    compute: (p) => {
      const scores: Record<string, number> = {
        Alger: 95, Oran: 88, Constantine: 85, Annaba: 78,
        Tipaza: 80, Sétif: 75, Béjaïa: 72, Blida: 82,
        Tizi: 70, Tlemcen: 68, Batna: 65, Biskra: 60,
      };
      const key = Object.keys(scores).find((k) => p.wilaya.includes(k));
      return key ? scores[key] : 60;
    },
    format: (p) => `${p.wilaya} — ${p.commune}`,
  },
  {
    label: "Avancement",
    poids: 20,
    icon: "ri-tools-line",
    compute: (p) => p.avancement,
    format: (p) => `${p.avancement}%`,
  },
  {
    label: "Équipements",
    poids: 15,
    icon: "ri-settings-3-line",
    compute: (p) => {
      let score = 0;
      if (p.ascenseur) score += 25;
      if (p.nbParkings > 0) score += 20;
      if (p.nbLocaux > 0) score += 15;
      if (p.conformiteCNL) score += 20;
      if (p.conformiteLPA) score += 20;
      return Math.min(100, score);
    },
    format: (p) => {
      const items = [];
      if (p.ascenseur) items.push("Ascenseur");
      if (p.nbParkings > 0) items.push(`${p.nbParkings} places`);
      if (p.conformiteCNL) items.push("CNL");
      if (p.conformiteLPA) items.push("LPA");
      return items.length > 0 ? items.join(", ") : "Standard";
    },
  },
  {
    label: "Rapport qualité/prix",
    poids: 10,
    icon: "ri-star-line",
    compute: (p) => {
      const gammeScore = p.gamme === "Haut standing" ? 90 : p.gamme === "Promotionnel" ? 75 : 85;
      const advScore = p.avancement;
      return Math.round((gammeScore * 0.6 + advScore * 0.4));
    },
    format: (p) => p.gamme,
  },
];

function ScoreBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs font-bold w-8 text-right" style={{ color }}>{value}</span>
    </div>
  );
}

const COLORS = ["#C9A227", "#0A2342", "#10b981"];

export default function ScoresPonderes({ projets: ps }: ScoresProps) {
  const scores = useMemo(() => {
    return ps.map((p) => {
      const detail = CRITERES.map((c) => ({
        label: c.label,
        poids: c.poids,
        icon: c.icon,
        raw: c.compute(p),
        weighted: Math.round(c.compute(p) * (c.poids / 100)),
        format: c.format(p),
      }));
      const total = detail.reduce((sum, d) => sum + d.weighted, 0);
      return { projet: p, detail, total };
    });
  }, [ps]);

  const maxTotal = Math.max(...scores.map((s) => s.total));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mt-8">
      {/* Header */}
      <div className="px-6 py-4 bg-[#0A2342]/[0.03] border-b border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 flex items-center justify-center bg-[#C9A227]/15 rounded-lg">
          <i className="ri-bar-chart-2-line text-[#C9A227] text-base" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#0A2342]">Tableau de scores pondérés</h2>
          <p className="text-xs text-gray-400">Note globale sur 100 pts — pondération multi-critères</p>
        </div>
      </div>

      {/* Score global */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className={`grid gap-4 ${ps.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {scores.map((s, i) => {
            const isWinner = s.total === maxTotal;
            return (
              <div
                key={s.projet.id}
                className={`relative rounded-xl p-4 text-center ${isWinner ? "bg-[#C9A227]/10 ring-2 ring-[#C9A227]" : "bg-gray-50"}`}
              >
                {isWinner && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#C9A227] text-[#0A2342] text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                    <i className="ri-trophy-line text-xs" /> Meilleur score
                  </div>
                )}
                <div
                  className="text-3xl font-black mb-1"
                  style={{ color: COLORS[i] }}
                >
                  {s.total}
                  <span className="text-sm font-medium text-gray-400">/100</span>
                </div>
                <p className="text-xs font-semibold text-[#0A2342] truncate">{s.projet.nom}</p>
                <p className="text-[10px] text-gray-400">{s.projet.wilaya}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Détail par critère */}
      <div className="divide-y divide-gray-50">
        {CRITERES.map((critere) => (
          <div key={critere.label} className="px-6 py-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 flex items-center justify-center">
                <i className={`${critere.icon} text-[#C9A227] text-sm`} />
              </div>
              <span className="text-xs font-bold text-[#0A2342]">{critere.label}</span>
              <span className="text-[10px] text-gray-400 ml-auto">
                Poids : <strong>{critere.poids}%</strong>
              </span>
            </div>
            <div className="space-y-2">
              {scores.map((s, i) => {
                const d = s.detail.find((x) => x.label === critere.label)!;
                return (
                  <div key={s.projet.id} className="grid grid-cols-[80px_1fr_auto] gap-3 items-center">
                    <p className="text-[10px] text-gray-500 truncate">{s.projet.nom.split(" ").slice(0, 2).join(" ")}</p>
                    <ScoreBar value={d.raw} color={COLORS[i]} />
                    <p className="text-[10px] text-gray-400 text-right w-28 truncate">{d.format}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Légende poids */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
        <p className="text-xs font-semibold text-gray-500 mb-2">Pondération des critères</p>
        <div className="flex flex-wrap gap-3">
          {CRITERES.map((c) => (
            <div key={c.label} className="flex items-center gap-1.5">
              <div className="w-4 h-1.5 rounded-full bg-[#C9A227]/40" />
              <span className="text-[10px] text-gray-500">{c.label} <strong>{c.poids}%</strong></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
