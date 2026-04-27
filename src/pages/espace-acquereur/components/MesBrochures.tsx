import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

const BROCHURES_KEY = "immopromdz_brochures";

interface BrochureEntry {
  projetId: string;
  projetNom: string;
  email: string;
  date: string;
}

function getBrochures(): BrochureEntry[] {
  try {
    const raw = localStorage.getItem(BROCHURES_KEY);
    if (!raw) {
      // données de démo
      return [
        { projetId: "1", projetNom: "Résidence Les Jasmin", email: "demo@exemple.dz", date: "14/04/2026" },
        { projetId: "3", projetNom: "Les Terrasses de Constantine", email: "demo@exemple.dz", date: "10/04/2026" },
      ];
    }
    return JSON.parse(raw);
  } catch { return []; }
}

export default function MesBrochures() {
  const { t } = useTranslation();
  const brochures = getBrochures();

  if (brochures.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-emerald-50 rounded-2xl">
          <i className="ri-file-download-line text-emerald-300 text-3xl" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">{t("acquereur.brochures.emptyTitle")}</p>
        <p className="text-xs text-gray-300 mb-4">{t("acquereur.brochures.emptyDesc")}</p>
        <Link
          to="/promotions"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-search-line" /> {t("acquereur.brochures.explore")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#0A2342]">
          {t("acquereur.brochures.title")}
          <span className="ml-2 px-2 py-0.5 bg-emerald-50 text-emerald-600 text-xs rounded-full font-semibold">{brochures.length}</span>
        </h3>
      </div>
      <div className="space-y-3">
        {brochures.map((b, i) => {
          const projet = projets.find((p) => p.id === b.projetId);
          return (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4">
              {projet && (
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0A2342] truncate">{b.projetNom}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <i className="ri-mail-line text-[10px]" /> {t("acquereur.brochures.sentTo")} {b.email}
                </p>
                <p className="text-[10px] text-gray-300 mt-0.5 flex items-center gap-1">
                  <i className="ri-calendar-line text-[10px]" /> {b.date}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {projet && (
                  <Link
                    to={`/projet/${projet.id}`}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-eye-line text-xs" /> {t("acquereur.brochures.viewProject")}
                  </Link>
                )}
                <div className="flex items-center gap-1 px-2 py-1 bg-emerald-50 rounded-lg">
                  <i className="ri-check-line text-emerald-600 text-xs" />
                  <span className="text-[10px] text-emerald-600 font-semibold">{t("acquereur.brochures.sent")}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
