import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

const VISITES_KEY = "immopromdz_visites";

interface VisiteEntry {
  projetId: string;
  projetNom: string;
  date: string;
  statut: string;
}

function getVisites(): VisiteEntry[] {
  try {
    const raw = localStorage.getItem(VISITES_KEY);
    if (!raw) {
      return [
        { projetId: "1", projetNom: "Résidence Les Jasmin", date: "20/04/2026", statut: "Confirmée" },
        { projetId: "6", projetNom: "Résidence Annaba Bay", date: "25/04/2026", statut: "En attente" },
      ];
    }
    return JSON.parse(raw);
  } catch { return []; }
}

const STATUT_CFG: Record<string, { bg: string; text: string; icon: string }> = {
  "Confirmée": { bg: "bg-emerald-50", text: "text-emerald-600", icon: "ri-check-double-line" },
  "En attente": { bg: "bg-amber-50", text: "text-amber-600", icon: "ri-time-line" },
  "Annulée": { bg: "bg-rose-50", text: "text-rose-500", icon: "ri-close-circle-line" },
};

export default function MesVisites() {
  const { t } = useTranslation();
  const visites = getVisites();

  if (visites.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-[#0A2342]/5 rounded-2xl">
          <i className="ri-calendar-line text-[#0A2342]/30 text-3xl" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">{t("acquereur.visites.emptyTitle")}</p>
        <p className="text-xs text-gray-300 mb-4">{t("acquereur.visites.emptyDesc")}</p>
        <Link
          to="/promotions"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-search-line" /> {t("acquereur.visites.explore")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#0A2342]">
          {t("acquereur.visites.title")}
          <span className="ml-2 px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] text-xs rounded-full font-semibold">{visites.length}</span>
        </h3>
      </div>
      <div className="space-y-3">
        {visites.map((v, i) => {
          const projet = projets.find((p) => p.id === v.projetId);
          const cfg = STATUT_CFG[v.statut] ?? STATUT_CFG["En attente"];
          return (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4">
              {projet && (
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0A2342] truncate">{v.projetNom}</p>
                {projet && (
                  <p className="text-xs text-gray-400">{projet.commune}, {projet.wilaya}</p>
                )}
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                  <i className="ri-calendar-event-line text-[10px]" /> {t("acquereur.visites.planned")} {v.date}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                  <i className={cfg.icon} />
                  {v.statut}
                </span>
                {projet && (
                  <Link
                    to={`/projet/${projet.id}`}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] transition-colors cursor-pointer"
                  >
                    <i className="ri-eye-line text-sm" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
