import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

// ─── Données promoteur (ses propres projets) ──────────────────────────────────
const MES_PROJETS_IDS = ["1", "3"]; // Simule les projets du promoteur connecté

function formatM(n: number) {
  return `${(n / 1_000_000).toFixed(1)} M DA`;
}
function formatK(n: number) {
  return `${(n / 1000).toFixed(0)}k DA/m²`;
}

// ─── Composant score bar ─────────────────────────────────────────────────────

function ScoreBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%`, transition: "width 0.6s ease" }} />
      </div>
      <span className="text-[10px] font-bold text-gray-500 w-6 text-right">{pct}%</span>
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

type MetriqueKey = "prix" | "avancement" | "dispo" | "superficie";

const METRIQUES: { key: MetriqueKey; label: string; icon: string }[] = [
  { key: "prix",        label: "Prix moyen/m²",        icon: "ri-price-tag-3-line" },
  { key: "avancement",  label: "Avancement travaux",   icon: "ri-hammer-line" },
  { key: "dispo",       label: "Taux de disponibilité",icon: "ri-key-line" },
  { key: "superficie",  label: "Superficie moyenne",   icon: "ri-ruler-2-line" },
];

export default function AnalyseConcurrence() {
  const { t } = useTranslation();
  const [selectedProjetId, setSelectedProjetId] = useState<string>(MES_PROJETS_IDS[0]);
  const [metrique, setMetrique] = useState<MetriqueKey>("prix");
  const [filterWilaya, setFilterWilaya] = useState(true);

  const monProjet = useMemo(() => projets.find((p) => p.id === selectedProjetId)!, [selectedProjetId]);

  // Concurrents : même wilaya ou même type, hors mes projets
  const concurrents = useMemo(() => {
    return projets.filter((p) => {
      if (MES_PROJETS_IDS.includes(p.id)) return false;
      if (filterWilaya) return p.wilaya === monProjet.wilaya || p.type === monProjet.type;
      return p.type === monProjet.type;
    });
  }, [monProjet, filterWilaya]);

  // Calcul des métriques pour chaque projet
  const calcMetrique = (p: typeof projets[0], key: MetriqueKey): number => {
    const biens = p.biens.filter((b) => b.superficie > 0 && b.prix > 0);
    switch (key) {
      case "prix":
        return biens.length ? Math.round(biens.reduce((s, b) => s + b.prix / b.superficie, 0) / biens.length) : 0;
      case "avancement":
        return p.avancement;
      case "dispo":
        return p.biens.length ? Math.round((p.biens.filter((b) => b.disponibilite === "Disponible").length / p.biens.length) * 100) : 0;
      case "superficie":
        return biens.length ? Math.round(biens.reduce((s, b) => s + b.superficie, 0) / biens.length) : 0;
    }
  };

  const monScore = calcMetrique(monProjet, metrique);
  const allScores = [monProjet, ...concurrents].map((p) => calcMetrique(p, metrique));
  const maxScore = Math.max(...allScores, 1);
  const avgScore = Math.round(allScores.reduce((s, v) => s + v, 0) / allScores.length);

  const rank = [...allScores].sort((a, b) => {
    // Pour dispo et avancement, plus haut = meilleur. Pour prix, plus bas = plus accessible
    return metrique === "prix" ? a - b : b - a;
  }).indexOf(monScore) + 1;

  // Comparaison multi-critères de mon projet vs marché
  const multiMetrics = METRIQUES.map(({ key, label, icon }) => {
    const myVal = calcMetrique(monProjet, key);
    const concVals = concurrents.map((p) => calcMetrique(p, key));
    const moy = concVals.length ? Math.round(concVals.reduce((s, v) => s + v, 0) / concVals.length) : 0;
    const diff = moy > 0 ? ((myVal - moy) / moy) * 100 : 0;
    const isPositif = key === "prix" ? diff < 0 : diff >= 0;
    return { key, label, icon, myVal, moy, diff, isPositif };
  });

  const formatVal = (v: number, key: MetriqueKey) => {
    if (key === "prix") return formatK(v);
    if (key === "avancement" || key === "dispo") return `${v}%`;
    return `${v} m²`;
  };

  return (
    <div className="space-y-6" style={{ fontFamily: "'Poppins', sans-serif" }}>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-spy-line text-[#C9A227]" />
            {t("promo.concurrence.title")}
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">{t("promo.concurrence.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Filtre wilaya */}
          <button
            onClick={() => setFilterWilaya((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              filterWilaya ? "bg-[#0A2342] text-white border-[#0A2342]" : "bg-white text-gray-500 border-gray-200 hover:border-[#C9A227]/40"
            }`}
          >
            <i className="ri-map-pin-line" />
            {t("promo.concurrence.sameWilaya")}
          </button>
        </div>
      </div>

      {/* Sélection projet */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t("promo.concurrence.analyzeMyProject")}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MES_PROJETS_IDS.map((id) => {
            const p = projets.find((x) => x.id === id)!;
            const isSelected = selectedProjetId === id;
            return (
              <button
                key={id}
                onClick={() => setSelectedProjetId(id)}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  isSelected ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-[#C9A227]/30"
                }`}
              >
                <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                  <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${isSelected ? "text-[#C9A227]" : "text-[#0A2342]"}`}>{p.nom}</p>
                  <p className="text-[10px] text-gray-400">{p.commune}, {p.wilaya}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-bold text-[#C9A227]">{formatM(p.prixMin)}</span>
                    <span className="text-[9px] text-gray-400">{p.avancement}% {t("promo.concurrence.advanced")}</span>
                  </div>
                </div>
                {isSelected && <i className="ri-checkbox-circle-fill text-[#C9A227] text-lg shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Synthèse positionnement */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 reveal">
        <div className="bg-[#0A2342] rounded-2xl p-4 text-center">
          <p className="text-[10px] text-white/50 uppercase mb-1">{t("promo.concurrence.rank")}</p>
          <p className="text-3xl font-bold text-[#C9A227]">#{rank}</p>
          <p className="text-[9px] text-white/40 mt-1">{t("promo.concurrence.outOf")} {allScores.length} {t("promo.concurrence.projects")}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
          <p className="text-[10px] text-gray-400 uppercase mb-1">{t("promo.concurrence.myScore")}</p>
          <p className="text-2xl font-bold text-[#0A2342]">{formatVal(monScore, metrique)}</p>
          <p className="text-[9px] text-gray-300 mt-1">{t("promo.concurrence.currentValue")}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
          <p className="text-[10px] text-gray-400 uppercase mb-1">{t("promo.concurrence.competitorAvg")}</p>
          <p className="text-2xl font-bold text-[#0A2342]">{formatVal(avgScore, metrique)}</p>
          <p className="text-[9px] text-gray-300 mt-1">{t("promo.concurrence.marketAvg")}</p>
        </div>
        <div className={`rounded-2xl p-4 text-center ${
          metrique === "prix"
            ? monScore < avgScore ? "bg-emerald-50" : "bg-rose-50"
            : monScore >= avgScore ? "bg-emerald-50" : "bg-amber-50"
        }`}>
          <p className="text-[10px] text-gray-400 uppercase mb-1">{t("promo.concurrence.position")}</p>
          {(() => {
            const isGood = metrique === "prix" ? monScore <= avgScore : monScore >= avgScore;
            const diffPct = avgScore > 0 ? ((monScore - avgScore) / avgScore * 100) : 0;
            return (
              <>
                <p className={`text-2xl font-bold ${isGood ? "text-emerald-600" : "text-rose-500"}`}>
                  {diffPct >= 0 ? "+" : ""}{diffPct.toFixed(1)}%
                </p>
                <p className={`text-[9px] mt-1 ${isGood ? "text-emerald-500" : "text-rose-400"}`}>
                  {isGood ? t("promo.concurrence.advantage") : t("promo.concurrence.toImprove")}
                </p>
              </>
            );
          })()}
        </div>
      </div>

      {/* Sélection métrique */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t("promo.concurrence.metricToAnalyze")}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {METRIQUES.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setMetrique(key)}
              className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                metrique === key ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-gray-200"
              }`}
            >
              <div className={`w-7 h-7 flex items-center justify-center rounded-lg ${metrique === key ? "bg-[#C9A227]/20" : "bg-gray-50"}`}>
                <i className={`${icon} ${metrique === key ? "text-[#C9A227]" : "text-gray-400"} text-sm`} />
              </div>
              <span className={`text-xs font-semibold ${metrique === key ? "text-[#0A2342]" : "text-gray-500"}`}>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Classement visuel */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
          <i className="ri-bar-chart-grouped-line text-[#C9A227] text-base" />
          <h3 className="text-sm font-bold text-[#0A2342]">{t("promo.concurrence.ranking")} — {METRIQUES.find((m) => m.key === metrique)?.label}</h3>
          <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-auto">{concurrents.length + 1} {t("promo.concurrence.projectsCompared")}</span>
        </div>

        <div className="p-5 space-y-3">
          {[monProjet, ...concurrents]
            .map((p) => ({ projet: p, val: calcMetrique(p, metrique) }))
            .sort((a, b) => metrique === "prix" ? a.val - b.val : b.val - a.val)
            .map(({ projet, val }, idx) => {
              const isMe = MES_PROJETS_IDS.includes(projet.id);
              const pct = maxScore > 0 ? Math.round((val / maxScore) * 100) : 0;
              return (
                <div key={projet.id} className={`rounded-xl p-3 ${isMe ? "bg-[#C9A227]/5 border-2 border-[#C9A227]/30" : "bg-gray-50"}`}>
                  <div className="flex items-center gap-3 mb-2">
                    {/* Rang */}
                    <span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                      idx === 0 ? "bg-[#C9A227] text-[#0A2342]" :
                      idx === 1 ? "bg-gray-300 text-gray-700" :
                      isMe ? "bg-[#0A2342] text-white" :
                      "bg-gray-200 text-gray-500"
                    }`}>
                      {idx + 1}
                    </span>

                    {/* Info projet */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={`text-xs font-bold truncate ${isMe ? "text-[#C9A227]" : "text-[#0A2342]"}`}>
                          {projet.nom}
                          {isMe && <span className="ml-2 text-[9px] bg-[#C9A227]/20 text-[#C9A227] px-1.5 py-0.5 rounded-full font-bold">{t("promo.concurrence.myProject")}</span>}
                        </p>
                      </div>
                      <p className="text-[9px] text-gray-400">{projet.commune}, {projet.wilaya} · {projet.type}</p>
                    </div>

                    {/* Valeur */}
                    <span className={`text-sm font-bold shrink-0 ${isMe ? "text-[#C9A227]" : "text-[#0A2342]"}`}>
                      {formatVal(val, metrique)}
                    </span>
                  </div>

                  {/* Barre */}
                  <div className="h-2.5 bg-white rounded-full overflow-hidden border border-gray-100">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-700 ${
                        isMe ? "bg-[#C9A227]" :
                        idx === 0 && !isMe ? "bg-emerald-400" :
                        "bg-gray-300"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Analyse multi-critères */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
          <i className="ri-radar-line text-[#C9A227] text-base" />
          <h3 className="text-sm font-bold text-[#0A2342]">{t("promo.concurrence.multiCriteria")}</h3>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {multiMetrics.map(({ key, label, icon, myVal, moy, diff, isPositif }) => (
              <div key={key} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shrink-0">
                    <i className={`${icon} text-[#C9A227] text-sm`} />
                  </div>
                  <p className="text-xs font-bold text-[#0A2342]">{label}</p>
                  <span className={`ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    isPositif ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"
                  }`}>
                    {diff >= 0 ? "+" : ""}{diff.toFixed(1)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-white rounded-lg p-2.5 border border-[#C9A227]/20">
                    <p className="text-[9px] text-[#C9A227] font-bold uppercase">{t("promo.concurrence.myProject")}</p>
                    <p className="text-sm font-bold text-[#0A2342] mt-0.5">{formatVal(myVal, key)}</p>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-gray-100">
                    <p className="text-[9px] text-gray-400 uppercase">{t("promo.concurrence.marketAvg")}</p>
                    <p className="text-sm font-bold text-gray-500 mt-0.5">{formatVal(moy, key)}</p>
                  </div>
                </div>

                <ScoreBar
                  value={myVal}
                  max={maxScore}
                  color={isPositif ? "bg-emerald-400" : "bg-rose-400"}
                />
              </div>
            ))}
          </div>

          {/* Recommandations */}
          <div className="mt-5 p-4 bg-[#0A2342]/5 rounded-xl">
            <p className="text-xs font-bold text-[#0A2342] mb-3 flex items-center gap-1.5">
              <i className="ri-lightbulb-line text-[#C9A227]" />
              {t("promo.concurrence.recommendations")}
            </p>
            <div className="space-y-2">
              {multiMetrics
                .filter((m) => !m.isPositif)
                .slice(0, 3)
                .map((m) => (
                  <div key={m.key} className="flex items-start gap-2 text-xs">
                    <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                      <i className="ri-arrow-right-s-line text-[#C9A227]" />
                    </div>
                    <p className="text-gray-600 leading-relaxed">
                      {m.key === "prix" && t("promo.concurrence.rec.prix", { diff: Math.abs(m.diff).toFixed(1) })}
                      {m.key === "avancement" && t("promo.concurrence.rec.avancement", { my: m.myVal, avg: m.moy })}
                      {m.key === "dispo" && t("promo.concurrence.rec.dispo", { my: m.myVal, avg: m.moy })}
                      {m.key === "superficie" && t("promo.concurrence.rec.superficie")}
                    </p>
                  </div>
                ))}
              {multiMetrics.filter((m) => !m.isPositif).length === 0 && (
                <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
                  <i className="ri-checkbox-circle-line" />
                  {t("promo.concurrence.allGood")}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau comparatif détaillé */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
          <i className="ri-table-line text-[#C9A227] text-base" />
          <h3 className="text-sm font-bold text-[#0A2342]">{t("promo.concurrence.detailedTable")}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.project")}</th>
                <th className="text-center py-3 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.wilaya")}</th>
                <th className="text-center py-3 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.minPrice")}</th>
                <th className="text-center py-3 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.priceM2")}</th>
                <th className="text-center py-3 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.progress")}</th>
                <th className="text-center py-3 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.availability")}</th>
                <th className="text-center py-3 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{t("promo.concurrence.col.range")}</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[monProjet, ...concurrents].map((p) => {
                const isMe = MES_PROJETS_IDS.includes(p.id);
                const prixM2 = calcMetrique(p, "prix");
                const dispo = calcMetrique(p, "dispo");
                return (
                  <tr key={p.id} className={`transition-colors ${isMe ? "bg-[#C9A227]/5" : "hover:bg-gray-50/50"}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-8 rounded-lg overflow-hidden shrink-0">
                          <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${isMe ? "text-[#C9A227]" : "text-[#0A2342]"} truncate max-w-[130px]`}>{p.nom}</p>
                          {isMe && <span className="text-[8px] bg-[#C9A227]/10 text-[#C9A227] px-1.5 py-0.5 rounded font-bold">{t("promo.concurrence.myProject")}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-[10px] bg-[#0A2342]/5 text-[#0A2342] px-2 py-0.5 rounded-md font-medium whitespace-nowrap">{p.wilaya}</span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-xs font-bold ${isMe ? "text-[#C9A227]" : "text-[#0A2342]"}`}>{formatM(p.prixMin)}</span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-xs font-semibold text-gray-600">{formatK(prixM2)}</span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-col items-center gap-1 min-w-[70px]">
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${p.avancement >= 80 ? "bg-emerald-500" : p.avancement >= 50 ? "bg-[#C9A227]" : "bg-amber-400"}`}
                            style={{ width: `${p.avancement}%` }}
                          />
                        </div>
                        <span className="text-[9px] text-gray-500 font-semibold">{p.avancement}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-xs font-bold ${dispo >= 60 ? "text-emerald-600" : dispo >= 30 ? "text-amber-600" : "text-rose-500"}`}>
                        {dispo}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        p.gamme === "Haut standing" ? "bg-[#C9A227]/10 text-[#C9A227]" :
                        p.gamme === "Promotionnel" ? "bg-emerald-100 text-emerald-700" :
                        "bg-gray-100 text-gray-500"
                      }`}>{p.gamme}</span>
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        to={`/projet/${p.id}`}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#C9A227]/10 text-gray-300 hover:text-[#C9A227] transition-colors cursor-pointer"
                        title={t("promo.concurrence.viewSheet")}
                      >
                        <i className="ri-external-link-line text-sm" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
