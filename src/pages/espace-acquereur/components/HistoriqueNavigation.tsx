import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

interface HistoriqueEntry {
  projetId: string;
  visitedAt: string;
  dureeMinutes: number;
  sectionsVues: string[];
  scroll: number;
  dernierSection: string;
}

const HISTORIQUE_MOCK: HistoriqueEntry[] = [
  {
    projetId: "1",
    visitedAt: "2026-04-22T10:32:00",
    dureeMinutes: 7,
    sectionsVues: ["Présentation", "Tableau des biens", "Galerie photos", "Financement"],
    scroll: 72,
    dernierSection: "Simulateur de financement",
  },
  {
    projetId: "6",
    visitedAt: "2026-04-21T16:14:00",
    dureeMinutes: 4,
    sectionsVues: ["Présentation", "Galerie photos", "Avis clients"],
    scroll: 55,
    dernierSection: "Avis clients",
  },
  {
    projetId: "3",
    visitedAt: "2026-04-20T09:48:00",
    dureeMinutes: 11,
    sectionsVues: ["Présentation", "Tableau des biens", "Plans & Documents", "Visite virtuelle", "Financement"],
    scroll: 88,
    dernierSection: "Plans & Documents",
  },
  {
    projetId: "2",
    visitedAt: "2026-04-19T14:25:00",
    dureeMinutes: 3,
    sectionsVues: ["Présentation", "Tableau des biens"],
    scroll: 40,
    dernierSection: "Tableau des biens",
  },
  {
    projetId: "5",
    visitedAt: "2026-04-18T11:07:00",
    dureeMinutes: 6,
    sectionsVues: ["Présentation", "Galerie photos", "Contact promoteur"],
    scroll: 60,
    dernierSection: "Contact promoteur",
  },
  {
    projetId: "4",
    visitedAt: "2026-04-16T15:50:00",
    dureeMinutes: 2,
    sectionsVues: ["Présentation"],
    scroll: 20,
    dernierSection: "Présentation",
  },
];

function formatDate(iso: string): { jour: string; heure: string; relatif: string } {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  const diffD = Math.floor(diffH / 24);

  let relatif = "";
  if (diffH < 1) relatif = "Il y a quelques minutes";
  else if (diffH < 24) relatif = `Il y a ${diffH}h`;
  else if (diffD === 1) relatif = "Hier";
  else if (diffD < 7) relatif = `Il y a ${diffD} jours`;
  else relatif = `Il y a ${Math.floor(diffD / 7)} sem.`;

  const jour = d.toLocaleDateString("fr-DZ", { weekday: "short", day: "numeric", month: "short" });
  const heure = d.toLocaleTimeString("fr-DZ", { hour: "2-digit", minute: "2-digit" });
  return { jour, heure, relatif };
}

function getDureeLabel(min: number): string {
  if (min < 1) return "< 1 min";
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}h${min % 60 > 0 ? `${min % 60}` : ""}`;
}

function getEngagementColor(scroll: number): string {
  if (scroll >= 80) return "text-emerald-600 bg-emerald-50";
  if (scroll >= 50) return "text-amber-600 bg-amber-50";
  return "text-gray-500 bg-gray-100";
}

function getEngagementLabel(scroll: number): string {
  if (scroll >= 80) return "Intérêt fort";
  if (scroll >= 50) return "Intérêt moyen";
  return "Visite rapide";
}

export default function HistoriqueNavigation() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"tout" | "fort" | "recent">("tout");
  const [expanded, setExpanded] = useState<string | null>(null);

  const enriched = HISTORIQUE_MOCK.map((h) => ({
    ...h,
    projet: projets.find((p) => p.id === h.projetId),
  })).filter((h) => !!h.projet);

  const filtered = enriched.filter((h) => {
    if (filter === "fort") return h.scroll >= 80;
    if (filter === "recent") {
      const diffH = (Date.now() - new Date(h.visitedAt).getTime()) / 3600000;
      return diffH < 48;
    }
    return true;
  });

  const lastVisited = enriched[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]">{t("acq.histnav.title")}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{enriched.length} {t("acq.histnav.visited")} — {t("acq.histnav.resume")}</p>
        </div>
        <div className="flex items-center gap-2">
          {[
            { key: "tout", label: t("acq.histnav.filter.all"), icon: "ri-time-line" },
            { key: "recent", label: "48h", icon: "ri-flashlight-line" },
            { key: "fort", label: t("acq.histnav.filter.strong"), icon: "ri-heart-3-line" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key as typeof filter)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${filter === f.key ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
            >
              <i className={f.icon} />
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reprendre là où vous étiez */}
      {lastVisited?.projet && (
        <div className="bg-gradient-to-r from-[#0A2342] to-[#0d2d54] rounded-2xl p-5 flex items-center gap-4 flex-wrap">
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
            <img src={lastVisited.projet.image} alt={lastVisited.projet.nom} className="w-full h-full object-cover object-top" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold text-[#C9A227] bg-[#C9A227]/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{t("acq.histnav.resume")}</span>
            </div>
            <p className="text-white font-bold text-sm truncate">{lastVisited.projet.nom}</p>
            <p className="text-white/60 text-xs">{lastVisited.dernierSection} · {lastVisited.scroll}% {t("acq.histnav.consulted")}</p>
            <div className="w-full h-1.5 bg-white/20 rounded-full mt-2">
              <div
                className="h-1.5 rounded-full bg-[#C9A227] transition-all"
                style={{ width: `${lastVisited.scroll}%` }}
              />
            </div>
          </div>
          <Link
            to={`/projet/${lastVisited.projetId}`}
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-play-circle-line" />
            {t("acq.histnav.continue")}
          </Link>
        </div>
      )}

      {/* Stats globales */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: t("acq.histnav.stats.seen"), val: enriched.length, icon: "ri-eye-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
          { label: t("acq.histnav.stats.time"), val: getDureeLabel(enriched.reduce((s, h) => s + h.dureeMinutes, 0)), icon: "ri-timer-2-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
          { label: t("acq.histnav.stats.strong"), val: enriched.filter((h) => h.scroll >= 80).length, icon: "ri-heart-3-line", color: "text-rose-500", bg: "bg-rose-50" },
          { label: t("acq.histnav.stats.sections"), val: enriched.reduce((s, h) => s + h.sectionsVues.length, 0), icon: "ri-layout-grid-line", color: "text-emerald-600", bg: "bg-emerald-50" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
              <i className={`${kpi.icon} ${kpi.color} text-base`} />
            </div>
            <div>
              <p className="text-base font-bold text-[#0A2342]">{kpi.val}</p>
              <p className="text-[10px] text-gray-400">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className="space-y-1">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 mx-auto mb-3">
              <i className="ri-history-line text-xl text-gray-300" />
            </div>
            <p className="text-sm">{t("acq.histnav.empty")}</p>
          </div>
        )}

        {filtered.map((entry, idx) => {
          if (!entry.projet) return null;
          const { jour, heure, relatif } = formatDate(entry.visitedAt);
          const engagColor = getEngagementColor(entry.scroll);
          const engagLabel = getEngagementLabel(entry.scroll);
          const isExpanded = expanded === entry.projetId;

          return (
            <div key={entry.projetId} className="relative">
              {idx < filtered.length - 1 && (
                <div className="absolute left-5 top-[4.5rem] bottom-0 w-px bg-gray-100 z-0" />
              )}

              <div className={`relative z-10 bg-white border rounded-2xl transition-all cursor-pointer ${isExpanded ? "border-[#C9A227]/30" : "border-gray-100 hover:border-gray-200"}`}>
                <div
                  className="flex items-center gap-4 p-4"
                  onClick={() => setExpanded(isExpanded ? null : entry.projetId)}
                >
                  <div className={`w-10 h-10 rounded-full overflow-hidden border-2 ${isExpanded ? "border-[#C9A227]" : "border-gray-200"} shrink-0`}>
                    <img src={entry.projet.image} alt={entry.projet.nom} className="w-full h-full object-cover object-top" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#0A2342] truncate">{entry.projet.nom}</p>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${engagColor}`}>{engagLabel}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <i className="ri-map-pin-2-line text-[10px]" />
                        {entry.projet.wilaya}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <i className="ri-timer-2-line text-[10px]" />
                        {getDureeLabel(entry.dureeMinutes)}
                      </span>
                      <span className="text-xs text-gray-400">{relatif}</span>
                    </div>
                  </div>

                  <div className="hidden sm:flex flex-col items-center gap-1 shrink-0">
                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full transition-all ${entry.scroll >= 80 ? "bg-emerald-400" : entry.scroll >= 50 ? "bg-amber-400" : "bg-gray-300"}`}
                        style={{ width: `${entry.scroll}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400">{entry.scroll}%</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/projet/${entry.projetId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-external-link-line" />
                      {t("acq.histnav.view")}
                    </Link>
                    <button className="w-7 h-7 flex items-center justify-center text-gray-400">
                      <i className={`text-sm transition-transform ${isExpanded ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"}`} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-3">
                    <div className="flex items-start gap-6 flex-wrap">
                      <div className="flex-1 min-w-[180px]">
                        <p className="text-xs font-semibold text-gray-500 mb-2">{t("acq.histnav.sections")}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {entry.sectionsVues.map((s) => (
                            <span key={s} className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${s === entry.dernierSection ? "bg-[#C9A227]/15 text-[#C9A227] border border-[#C9A227]/30" : "bg-gray-100 text-gray-500"}`}>
                              {s === entry.dernierSection && <i className="ri-map-pin-2-fill mr-1 text-[8px]" />}
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="min-w-[140px]">
                        <p className="text-xs font-semibold text-gray-500 mb-2">{t("acq.histnav.details")}</p>
                        <div className="space-y-1">
                          {[
                            { icon: "ri-calendar-line", val: `${jour} à ${heure}` },
                            { icon: "ri-timer-2-line", val: `${t("acq.histnav.duration")} : ${getDureeLabel(entry.dureeMinutes)}` },
                            { icon: "ri-scroll-to-bottom-line", val: `Scroll : ${entry.scroll}%` },
                          ].map((d) => (
                            <div key={d.icon} className="flex items-center gap-2 text-xs text-gray-500">
                              <i className={`${d.icon} text-gray-400 text-[10px] shrink-0`} />
                              {d.val}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-[#0A2342]/4 rounded-xl p-3">
                      <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/15 shrink-0">
                        <i className="ri-lightbulb-line text-[#C9A227] text-sm" />
                      </div>
                      <p className="text-xs text-[#0A2342]/70 flex-1">
                        {t("acq.histnav.stoppedAt")} <strong className="text-[#0A2342]">{entry.dernierSection}</strong>.
                        {entry.scroll < 80 && ` ${t("acq.histnav.moreToExplore")}`}
                        {entry.scroll >= 80 && ` ${t("acq.histnav.wellExplored")}`}
                      </p>
                      <Link
                        to={`/projet/${entry.projetId}`}
                        className="shrink-0 text-xs font-bold text-[#C9A227] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {t("acq.histnav.continue")} →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Suggestion basée sur historique */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5">
            <i className="ri-magic-line text-[#0A2342] text-sm" />
          </div>
          <p className="text-sm font-bold text-[#0A2342]">{t("acq.histnav.basedOn")}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: "ri-building-line", label: "Alger & Annaba", sub: t("acq.histnav.mostVisited"), action: "/recherche?wilaya=Alger" },
            { icon: "ri-vip-crown-line", label: "Haut standing", sub: t("acq.histnav.preferredRange"), action: "/recherche?gamme=Haut+standing" },
            { icon: "ri-calculator-line", label: t("acq.histnav.simulate"), sub: t("acq.histnav.simulateDesc"), action: "/financement" },
          ].map((s) => (
            <Link
              key={s.label}
              to={s.action}
              className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F8F8] hover:bg-[#C9A227]/5 transition-colors cursor-pointer group"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
                <i className={`${s.icon} text-[#C9A227] text-sm`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0A2342] group-hover:text-[#C9A227] transition-colors">{s.label}</p>
                <p className="text-[10px] text-gray-400">{s.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
