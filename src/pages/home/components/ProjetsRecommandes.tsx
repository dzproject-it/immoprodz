import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatPrix } from "./ProjetCard";
import { useProjets } from "@/hooks/useProjets";

const ALERTES_KEY = "immopromdz_alertes_prix";
const HISTORY_KEY = "immopromdz_nav_history";

interface AlertePrix {
  id: string;
  budgetMax: number;
  superficieMin: number;
  typeBien: string;
  wilaya: string;
  active: boolean;
}

function getAlertes(): AlertePrix[] {
  try {
    const raw = localStorage.getItem(ALERTES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function getNavHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function scoreProjet(projetId: string, alertes: AlertePrix[], history: string[], projets: ReturnType<typeof useProjets>["projets"]): number {
  let score = 0;
  const p = projets.find((proj) => proj.id === projetId);
  if (!p) return 0;
  const histIdx = history.indexOf(projetId);
  if (histIdx !== -1) score += Math.max(0, 10 - histIdx * 2);
  for (const a of alertes) {
    if (!a.active) continue;
    if (a.wilaya && p.wilaya !== a.wilaya) continue;
    const biensMatch = p.biens.filter((b) => {
      if (b.disponibilite !== "Disponible") return false;
      if (a.typeBien && a.typeBien !== "tous" && b.type !== a.typeBien) return false;
      if (b.prix > a.budgetMax) return false;
      if (b.superficie < a.superficieMin) return false;
      return true;
    });
    if (biensMatch.length > 0) score += 15 + biensMatch.length * 3;
  }
  if (p.isNew) score += 5;
  if (p.disponibilite === "Disponible") score += 3;
  return score;
}

export default function ProjetsRecommandes() {
  const { t } = useTranslation();
  const { projets } = useProjets();
  const alertes = useMemo(() => getAlertes(), []);
  const history = useMemo(() => getNavHistory(), []);

  const hasPersonalization = alertes.some((a) => a.active) || history.length > 0;

  const recommandes = useMemo(() => {
    const scored = projets.map((p) => ({
      projet: p,
      score: scoreProjet(p.id, alertes, history, projets),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4).map((s) => s.projet);
  }, [alertes, history, projets]);

  const raisons = useMemo(() => {
    return recommandes.map((p) => {
      const reasons: string[] = [];
      if (history.includes(p.id)) reasons.push(t("home.recommended.recentlyViewed"));
      const matchingAlertes = alertes.filter((a) => {
        if (!a.active) return false;
        if (a.wilaya && p.wilaya !== a.wilaya) return false;
        return p.biens.some((b) =>
          b.disponibilite === "Disponible" &&
          (a.typeBien === "tous" || !a.typeBien || b.type === a.typeBien) &&
          b.prix <= a.budgetMax &&
          b.superficie >= a.superficieMin
        );
      });
      if (matchingAlertes.length > 0) reasons.push(t("home.recommended.matchesAlert", { count: matchingAlertes.length }));
      if (p.isNew) reasons.push(t("home.recommended.new"));
      if (p.disponibilite === "Disponible") reasons.push(t("home.recommended.available"));
      return reasons.slice(0, 2);
    });
  }, [recommandes, history, alertes, t]);

  const disponiblesCount = (p: typeof projets[0]) =>
    p.biens.filter((b) => b.disponibilite === "Disponible").length;

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest">
                {hasPersonalization ? t("home.recommended.personalized") : t("home.recommended.featured")}
              </p>
              {hasPersonalization && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C9A227]/10 text-[#C9A227] flex items-center gap-1">
                  <i className="ri-magic-line text-[9px]" /> {t("home.recommended.personalized")}
                </span>
              )}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] leading-tight">
              {t("home.recommended.heading")}
            </h2>
            {hasPersonalization && (
              <p className="text-sm text-gray-400 mt-1.5 flex items-center gap-1.5">
                <i className="ri-radar-line text-[#C9A227]" />
                {t("home.recommended.basedOn")}
              </p>
            )}
          </div>
          <Link
            to="/promotions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2342] hover:text-[#C9A227] transition-colors whitespace-nowrap"
          >
            {t("home.recommended.seeAll")}
            <i className="ri-arrow-right-line" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommandes.map((projet, idx) => {
            const dispo = disponiblesCount(projet);
            const tags = raisons[idx];
            return (
              <Link
                key={projet.id}
                to={`/projet/${projet.id}`}
                className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer block"
              >
                {/* Image */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={projet.image}
                    alt={projet.nom}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/60 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {projet.isNew && (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342] flex items-center gap-1 whitespace-nowrap">
                        ✦ {t("home.recommended.new")}
                      </span>
                    )}
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                      projet.disponibilite === "Disponible"
                        ? "bg-emerald-500 text-white"
                        : "bg-gray-600 text-white"
                    }`}>
                      {projet.disponibilite}
                    </span>
                  </div>

                  {/* Avancement */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] text-white/70">{t("home.new.progress")}</span>
                      <span className="text-[9px] font-bold text-[#C9A227]">{projet.avancement}%</span>
                    </div>
                    <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                      <div className="h-1 bg-[#C9A227] rounded-full" style={{ width: `${projet.avancement}%` }} />
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-sm font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors mb-0.5">
                    {projet.nom}
                  </h3>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mb-3">
                    <i className="ri-map-pin-line text-[#C9A227] text-xs" />
                    {projet.commune}, {projet.wilaya}
                  </p>

                  {/* Raisons recommandation */}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {tags.map((tag) => (
                        <span key={tag} className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-[#0A2342]/5 text-[#0A2342] flex items-center gap-1 whitespace-nowrap">
                          <i className="ri-check-line text-[#C9A227]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">{t("home.recommended.from")}</p>
                      <p className="text-sm font-bold text-[#C9A227]">{formatPrix(projet.prixMin)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{t("home.recommended.availableCount")}</p>
                      <p className="text-sm font-bold text-emerald-600">{dispo} bien{dispo > 1 ? "s" : ""}</p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Footer info */}
        {hasPersonalization && (
          <div className="mt-6 flex items-center gap-2 text-xs text-gray-400 justify-center">
            <i className="ri-information-line text-[#C9A227]" />
            {t("home.recommended.privacyNote")}
          </div>
        )}
      </div>
    </section>
  );
}
