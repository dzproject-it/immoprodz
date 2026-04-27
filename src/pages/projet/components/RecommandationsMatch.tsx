import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { projets, Projet } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";

interface Props {
  projetActuel: Projet;
}

type CriteriaScore = {
  label: string;
  score: number;
  max: number;
  icon: string;
};

function computeScore(projetActuel: Projet, candidat: Projet): { total: number; criteria: CriteriaScore[] } {
  const criteria: CriteriaScore[] = [];

  // Type (25 pts)
  const typeScore = projetActuel.type === candidat.type ? 25 : 8;
  criteria.push({ label: "Type de bien", score: typeScore, max: 25, icon: "ri-home-4-line" });

  // Gamme (20 pts)
  const gammeScore = projetActuel.gamme === candidat.gamme ? 20 : 5;
  criteria.push({ label: "Gamme", score: gammeScore, max: 20, icon: "ri-award-line" });

  // Wilaya (20 pts)
  const wilayaScore = projetActuel.wilaya === candidat.wilaya ? 20 : 5;
  criteria.push({ label: "Localisation", score: wilayaScore, max: 20, icon: "ri-map-pin-line" });

  // Prix (20 pts) — ranges overlap
  const rangeOverlap = Math.min(projetActuel.prixMax, candidat.prixMax) - Math.max(projetActuel.prixMin, candidat.prixMin);
  const totalRange = Math.max(projetActuel.prixMax, candidat.prixMax) - Math.min(projetActuel.prixMin, candidat.prixMin);
  const prixScore = totalRange > 0 ? Math.round((Math.max(0, rangeOverlap) / totalRange) * 20) : 5;
  criteria.push({ label: "Gamme de prix", score: prixScore, max: 20, icon: "ri-price-tag-3-line" });

  // Avancement (15 pts)
  const avanceDiff = Math.abs(projetActuel.avancement - candidat.avancement);
  const avanceScore = avanceDiff <= 10 ? 15 : avanceDiff <= 25 ? 10 : avanceDiff <= 40 ? 5 : 2;
  criteria.push({ label: "Avancement travaux", score: avanceScore, max: 15, icon: "ri-building-line" });

  const total = criteria.reduce((s, c) => s + c.score, 0);
  return { total, criteria };
}

function ScoreRing({ score }: { score: number }) {
  const pct = Math.round(score);
  const color = pct >= 75 ? "#22c55e" : pct >= 55 ? "#C9A227" : "#f97316";
  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div className="relative w-14 h-14 flex items-center justify-center">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="20" fill="none" stroke="#f0f0f0" strokeWidth="4" />
        <circle
          cx="24" cy="24" r="20" fill="none"
          stroke={color} strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <span className="absolute text-xs font-bold" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default function RecommandationsMatch({ projetActuel }: Props) {
  const { isFavori } = useFavoris();
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const recommendations = useMemo(() => {
    const autres = projets.filter((p) => p.id !== projetActuel.id);
    return autres
      .map((p) => {
        const { total, criteria } = computeScore(projetActuel, p);
        const favoriBonus = isFavori(p.id) ? 5 : 0;
        return { projet: p, score: Math.min(100, total + favoriBonus), criteria };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [projetActuel, isFavori]);

  const displayed = showAll ? recommendations : recommendations.slice(0, 3);
  const selectedReco = recommendations.find((r) => r.projet.id === selected);

  return (
    <section className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-100">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10">
              <i className="ri-sparkling-2-line text-[#C9A227] text-lg" />
            </div>
            <div>
              <h2 className="font-bold text-[#0A2342] text-base">Vous aimerez aussi</h2>
              <p className="text-xs text-gray-400 mt-0.5">Basé sur vos critères et favoris</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#C9A227] bg-[#C9A227]/10 px-3 py-1 rounded-full">
            {recommendations.length} correspondances
          </span>
        </div>
      </div>

      <div className="p-6">
        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          {displayed.map((reco, idx) => {
            const isTop = idx === 0 && !showAll;
            const color = reco.score >= 75 ? "text-green-600" : reco.score >= 55 ? "text-[#C9A227]" : "text-orange-500";
            const bg = reco.score >= 75 ? "bg-green-50 border-green-200" : reco.score >= 55 ? "bg-[#C9A227]/5 border-[#C9A227]/20" : "bg-orange-50 border-orange-200";

            return (
              <div
                key={reco.projet.id}
                className={`relative rounded-xl border transition-all cursor-pointer ${selected === reco.projet.id ? "ring-2 ring-[#C9A227] border-[#C9A227]" : "border-gray-100 hover:border-[#C9A227]/40"} ${isTop ? "ring-1 ring-[#C9A227]/30" : ""}`}
                onClick={() => setSelected(selected === reco.projet.id ? null : reco.projet.id)}
              >
                {/* Badge rang */}
                {idx < 3 && !showAll && (
                  <div className={`absolute -top-2 -left-2 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold z-10 ${idx === 0 ? "bg-[#C9A227] text-white" : idx === 1 ? "bg-gray-400 text-white" : "bg-amber-600 text-white"}`}>
                    {idx + 1}
                  </div>
                )}
                {isFavori(reco.projet.id) && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rounded-full bg-red-500 text-white z-10">
                    <i className="ri-heart-fill text-xs" />
                  </div>
                )}

                {/* Image */}
                <div className="w-full h-32 overflow-hidden rounded-t-xl">
                  <img src={reco.projet.image} alt={reco.projet.nom} className="w-full h-full object-cover object-top" />
                </div>

                <div className="p-3">
                  {/* Score badge */}
                  <div className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full mb-2 border ${bg} ${color}`}>
                    <i className="ri-flashlight-line text-xs" />
                    {reco.score}% de match
                  </div>
                  <p className="font-bold text-[#0A2342] text-sm leading-tight mb-1 line-clamp-1">{reco.projet.nom}</p>
                  <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                    <i className="ri-map-pin-line" />
                    {reco.projet.wilaya} · {reco.projet.commune}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#C9A227]">{formatPrix(reco.projet.prixMin)}</span>
                    <div className="flex items-center gap-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${reco.projet.disponibilite === "Disponible" ? "bg-green-50 text-green-700" : "bg-orange-50 text-orange-700"}`}>
                        {reco.projet.disponibilite}
                      </span>
                    </div>
                  </div>

                  {/* Mini progress bar */}
                  <div className="mt-2.5 h-1.5 bg-gray-100 rounded-full">
                    <div
                      className={`h-1.5 rounded-full transition-all ${reco.score >= 75 ? "bg-green-500" : reco.score >= 55 ? "bg-[#C9A227]" : "bg-orange-400"}`}
                      style={{ width: `${reco.score}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Détail score (expanded) */}
        {selectedReco && (
          <div className="bg-[#F8F8F8] rounded-xl p-4 mb-4 border border-gray-100">
            <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <ScoreRing score={selectedReco.score} />
                <div>
                  <p className="font-bold text-[#0A2342] text-sm">{selectedReco.projet.nom}</p>
                  <p className="text-xs text-gray-400">{selectedReco.projet.wilaya} · {selectedReco.projet.type} · {selectedReco.projet.gamme}</p>
                </div>
              </div>
              <Link
                to={`/projet/${selectedReco.projet.id}`}
                className="flex items-center gap-2 px-4 py-2 bg-[#0A2342] text-white text-xs font-bold rounded-lg hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-eye-line" />
                Voir le projet
              </Link>
            </div>

            <div className="space-y-2">
              {selectedReco.criteria.map((c) => (
                <div key={c.label} className="flex items-center gap-3">
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <i className={`${c.icon} text-[#C9A227] text-xs`} />
                  </div>
                  <span className="text-xs text-gray-500 w-36 shrink-0">{c.label}</span>
                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all ${c.score >= c.max * 0.75 ? "bg-green-500" : c.score >= c.max * 0.5 ? "bg-[#C9A227]" : "bg-orange-400"}`}
                      style={{ width: `${(c.score / c.max) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#0A2342] w-12 text-right shrink-0">{c.score}/{c.max}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Show more */}
        {recommendations.length > 3 && (
          <button
            onClick={() => { setShowAll((v) => !v); setSelected(null); }}
            className="w-full py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:border-[#C9A227] hover:text-[#C9A227] transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <i className={showAll ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"} />
            {showAll ? "Réduire" : `Voir ${recommendations.length - 3} autres suggestions`}
          </button>
        )}
      </div>
    </section>
  );
}
