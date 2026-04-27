import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Projet } from "@/mocks/projets";

interface HistoriquePrixProps {
  projet: Projet;
}

interface PrixEntry {
  date: string;
  dateLabel: string;
  prixMin: number;
  prixMax: number;
  event?: string;
  type: "baisse" | "hausse" | "stable" | "initial";
}

function buildHistorique(projet: Projet): PrixEntry[] {
  // Simulation d'un historique réaliste basé sur les données du projet
  const baseMin = projet.prixMin;
  const baseMax = projet.prixMax;
  const avancement = projet.avancement;

  // Générer 6 à 8 entrées sur 12 mois
  const entries: PrixEntry[] = [];
  const now = new Date();

  // Prix initial (lancement)
  const initOffset = avancement >= 80 ? 14 : avancement >= 50 ? 10 : 6;
  const initMin = Math.round(baseMin * (avancement >= 50 ? 0.85 : 0.9));
  const initMax = Math.round(baseMax * (avancement >= 50 ? 0.87 : 0.91));

  for (let i = initOffset; i >= 0; i -= 2) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - i);
    const label = d.toLocaleDateString("fr-DZ", { month: "long", year: "numeric" });
    const iso = d.toISOString().slice(0, 7);

    let pMin: number;
    let pMax: number;
    let event: string | undefined;
    let type: PrixEntry["type"];

    if (i === initOffset) {
      pMin = initMin;
      pMax = initMax;
      event = "Lancement commercial";
      type = "initial";
    } else if (i === initOffset - 2) {
      pMin = Math.round(initMin * 1.03);
      pMax = Math.round(initMax * 1.03);
      event = `Avancement travaux ${Math.max(10, avancement - 40)}%`;
      type = "hausse";
    } else if (i === initOffset - 4) {
      pMin = Math.round(initMin * 1.06);
      pMax = Math.round(initMax * 1.06);
      type = "hausse";
    } else if (i === initOffset - 6 && initOffset >= 8) {
      pMin = Math.round(initMin * 1.04);
      pMax = Math.round(initMax * 1.04);
      event = "Révision tarifaire semestrielle";
      type = "baisse";
    } else if (i === 2) {
      pMin = Math.round(baseMin * 0.97);
      pMax = Math.round(baseMax * 0.97);
      event = "Offre promotionnelle -3%";
      type = "baisse";
    } else if (i === 0) {
      pMin = baseMin;
      pMax = baseMax;
      event = "Prix actuel";
      type = baseMin < Math.round(baseMin * 0.97) * 1.01 ? "baisse" : "stable";
    } else {
      pMin = Math.round(baseMin * (0.94 + (initOffset - i) * 0.01));
      pMax = Math.round(baseMax * (0.94 + (initOffset - i) * 0.01));
      type = "hausse";
    }

    entries.push({ date: iso, dateLabel: label, prixMin: pMin, prixMax: pMax, event, type });
  }

  return entries;
}

function formatPrix(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} Mrd`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

const TYPE_STYLE: Record<PrixEntry["type"], { dot: string; badge: string; icon: string }> = {
  initial: { dot: "bg-[#0A2342]",  badge: "bg-[#0A2342]/10 text-[#0A2342]",  icon: "ri-flag-line" },
  hausse:  { dot: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-700",  icon: "ri-arrow-up-line" },
  baisse:  { dot: "bg-rose-500",    badge: "bg-rose-100 text-rose-600",        icon: "ri-arrow-down-line" },
  stable:  { dot: "bg-amber-400",   badge: "bg-amber-100 text-amber-700",      icon: "ri-subtract-line" },
};

export default function HistoriquePrix({ projet }: HistoriquePrixProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"timeline" | "graphique">("graphique");

  const historique = useMemo(() => buildHistorique(projet), [projet.id]);

  const prixInitial = historique[0]?.prixMin ?? projet.prixMin;
  const prixActuel = projet.prixMin;
  const variation = ((prixActuel - prixInitial) / prixInitial) * 100;
  const baisseMax = useMemo(() => {
    let max = 0;
    for (let i = 1; i < historique.length; i++) {
      const diff = ((historique[i].prixMin - historique[i - 1].prixMin) / historique[i - 1].prixMin) * 100;
      if (diff < max) max = diff;
    }
    return Math.abs(max);
  }, [historique]);

  // Calcul des barres graphique
  const maxPrix = Math.max(...historique.map((h) => h.prixMax));
  const minPrix = Math.min(...historique.map((h) => h.prixMin));
  const range = maxPrix - minPrix || 1;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mt-4">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-rose-50 shrink-0">
            <i className="ri-price-tag-3-line text-rose-500 text-base" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">{t("promo.history.title")}</p>
            <p className="text-xs text-gray-400">{t("promo.history.subtitle")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
            variation < 0
              ? "bg-rose-100 text-rose-600"
              : variation > 5
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }`}>
            {variation >= 0 ? "+" : ""}{variation.toFixed(1)}% {t("promo.history.sinceLaunch")}
          </span>
          {baisseMax > 0 && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-500 whitespace-nowrap">
              -{baisseMax.toFixed(1)}% max
            </span>
          )}
          <i className={`ri-arrow-down-s-line text-gray-400 text-lg transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5 space-y-5">
          {/* Résumé KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-[9px] text-gray-400 uppercase mb-1">{t("promo.history.launchPrice")}</p>
              <p className="text-xs font-bold text-[#0A2342]">{formatPrix(prixInitial)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-[9px] text-gray-400 uppercase mb-1">{t("promo.history.currentPrice")}</p>
              <p className="text-xs font-bold text-[#C9A227]">{formatPrix(prixActuel)}</p>
            </div>
            <div className={`rounded-xl p-3 ${variation < 0 ? "bg-rose-50" : variation > 5 ? "bg-emerald-50" : "bg-amber-50"}`}>
              <p className="text-[9px] text-gray-400 uppercase mb-1">{t("promo.history.evolution")}</p>
              <p className={`text-xs font-bold ${variation < 0 ? "text-rose-600" : variation > 5 ? "text-emerald-600" : "text-amber-600"}`}>
                {variation >= 0 ? "+" : ""}{variation.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Switcher vue */}
          <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1 w-fit">
            {[
              { key: "graphique", label: t("promo.history.chart"), icon: "ri-bar-chart-2-line" },
              { key: "timeline", label: t("promo.history.timeline"), icon: "ri-timeline-view" },
            ].map((v) => (
              <button
                key={v.key}
                onClick={() => setView(v.key as typeof view)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  view === v.key ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <i className={v.icon} />
                {v.label}
              </button>
            ))}
          </div>

          {/* VUE GRAPHIQUE */}
          {view === "graphique" && (
            <div className="space-y-2">
              <div className="flex justify-between text-[9px] text-gray-300 mb-2">
                <span>{formatPrix(minPrix)}</span>
                <span>{formatPrix(maxPrix)}</span>
              </div>
              {historique.map((entry, i) => {
                const pctMin = ((entry.prixMin - minPrix) / range);
                const pctMax = ((entry.prixMax - minPrix) / range);
                const ts = TYPE_STYLE[entry.type];
                const isLast = i === historique.length - 1;
                const variation = i > 0
                  ? ((entry.prixMin - historique[i - 1].prixMin) / historique[i - 1].prixMin * 100)
                  : 0;

                return (
                  <div key={entry.date} className={`rounded-xl p-3 transition-colors ${isLast ? "bg-[#C9A227]/5 border border-[#C9A227]/20" : "bg-gray-50"}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${ts.badge}`}>
                        <i className={`${ts.icon} text-[9px]`} />
                        {entry.dateLabel}
                      </span>
                      {entry.event && (
                        <span className="text-[9px] text-gray-400 italic">{entry.event}</span>
                      )}
                      {i > 0 && (
                        <span className={`ml-auto text-[9px] font-bold ${variation < 0 ? "text-rose-500" : variation > 0 ? "text-emerald-500" : "text-gray-400"}`}>
                          {variation >= 0 ? "+" : ""}{variation.toFixed(1)}%
                        </span>
                      )}
                      {isLast && <span className="ml-auto text-[9px] font-bold text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded-full">{t("promo.history.current")}</span>}
                    </div>
                    {/* Barre prix min-max */}
                    <div className="relative h-4 bg-white rounded-full border border-gray-100 overflow-hidden">
                      <div
                        className={`absolute top-0 h-4 rounded-full ${isLast ? "bg-[#C9A227]" : "bg-[#0A2342]/20"}`}
                        style={{
                          left: `${pctMin * 90}%`,
                          width: `${Math.max(5, (pctMax - pctMin) * 90)}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-[9px] text-gray-500 font-semibold">{formatPrix(entry.prixMin)}</span>
                      <span className="text-[9px] text-gray-400">–</span>
                      <span className="text-[9px] text-gray-500 font-semibold">{formatPrix(entry.prixMax)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VUE TIMELINE */}
          {view === "timeline" && (
            <div className="relative">
              {/* Ligne verticale */}
              <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-gray-100" />

              <div className="space-y-4 relative">
                {historique.map((entry, i) => {
                  const ts = TYPE_STYLE[entry.type];
                  const isLast = i === historique.length - 1;
                  const varPct = i > 0
                    ? ((entry.prixMin - historique[i - 1].prixMin) / historique[i - 1].prixMin * 100)
                    : null;

                  return (
                    <div key={entry.date} className="flex gap-4 pl-0">
                      {/* Dot */}
                      <div className={`w-7 h-7 rounded-full shrink-0 z-10 flex items-center justify-center border-2 border-white ${ts.dot}`}>
                        <i className={`${ts.icon} text-white text-[9px]`} />
                      </div>

                      <div className={`flex-1 rounded-xl p-3 ${isLast ? "bg-[#C9A227]/5 border border-[#C9A227]/20" : "bg-gray-50"}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-[#0A2342]">{entry.dateLabel}</p>
                            {entry.event && (
                              <p className="text-[10px] text-gray-400 mt-0.5">{entry.event}</p>
                            )}
                          </div>
                          {varPct !== null && (
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                              varPct < 0 ? "bg-rose-100 text-rose-600" :
                              varPct > 0 ? "bg-emerald-100 text-emerald-700" :
                              "bg-gray-100 text-gray-500"
                            }`}>
                              {varPct >= 0 ? "+" : ""}{varPct.toFixed(1)}%
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] font-bold text-[#C9A227]">{formatPrix(entry.prixMin)}</span>
                          <span className="text-[9px] text-gray-300">→</span>
                          <span className="text-[10px] text-gray-400">{formatPrix(entry.prixMax)}</span>
                          {isLast && (
                            <span className="ml-auto text-[9px] font-bold text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded-full">{t("promo.history.current")}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <p className="text-[9px] text-gray-300 italic border-t border-gray-50 pt-3">
            {t("promo.history.disclaimer")}
          </p>
        </div>
      )}
    </div>
  );
}
