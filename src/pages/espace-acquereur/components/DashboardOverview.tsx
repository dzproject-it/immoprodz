import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { useProjets } from "@/hooks/useProjets";

interface DashboardOverviewProps {
  nomUser: string;
  onTabChange: (tab: string) => void;
}

const BROCHURES_KEY = "immopromdz_brochures";
const ALERTES_KEY = "immopromdz_alertes";
const VISITES_KEY = "immopromdz_visites";

function getBrochures(): { projetId: string; projetNom: string; email: string; date: string }[] {
  try {
    const raw = localStorage.getItem(BROCHURES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function getAlertes(): string[] {
  try {
    const raw = localStorage.getItem(ALERTES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function getVisites(): { projetId: string; projetNom: string; date: string; statut: string }[] {
  try {
    const raw = localStorage.getItem(VISITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export default function DashboardOverview({ nomUser, onTabChange }: DashboardOverviewProps) {
  const { t } = useTranslation();
  const { favoris } = useFavoris();
  const { projets } = useProjets();
  const brochures = getBrochures();
  const alertes = getAlertes();
  const visites = getVisites();

  const projetsFavoris = projets.filter((p) => favoris.includes(p.id));
  const projetsAlertes = projets.filter((p) => alertes.includes(p.id));

  const kpis = [
    {
      label: t("acq.overview.kpi.favoris"),
      value: projetsFavoris.length,
      icon: "ri-heart-fill",
      color: "text-rose-500",
      bg: "bg-rose-50",
      tab: "favoris",
    },
    {
      label: t("acq.overview.kpi.alertes"),
      value: projetsAlertes.length,
      icon: "ri-notification-3-line",
      color: "text-amber-500",
      bg: "bg-amber-50",
      tab: "alertes",
    },
    {
      label: t("acq.overview.kpi.brochures"),
      value: brochures.length,
      icon: "ri-file-download-line",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      tab: "brochures",
    },
    {
      label: t("acq.overview.kpi.visites"),
      value: visites.length,
      icon: "ri-calendar-check-line",
      color: "text-[#0A2342]",
      bg: "bg-[#0A2342]/5",
      tab: "visites",
    },
    {
      label: t("acq.overview.kpi.live"),
      value: null,
      icon: "ri-live-line",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      tab: "historique-live",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-r from-[#0A2342] to-[#0d2d54] rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-48 opacity-5">
          <i className="ri-building-2-line text-[180px] absolute -right-8 -top-4" />
        </div>
        <p className="text-white/50 text-xs mb-1">{t("acq.overview.greeting")}</p>
        <h2 className="text-xl font-bold mb-1">{nomUser}</h2>
        <p className="text-white/60 text-sm">{t("acq.overview.summary")}</p>
        <Link
          to="/promotions"
          className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-[#C9A227] text-[#0A2342] font-bold text-sm rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-search-line" />
          {t("acq.overview.explore")}
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.tab}
            onClick={() => onTabChange(kpi.tab)}
            className="bg-white rounded-2xl border border-gray-100 p-5 text-left hover:border-[#C9A227]/30 transition-all cursor-pointer group"
          >
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} mb-3`}>
              <i className={`${kpi.icon} ${kpi.color} text-lg`} />
            </div>
            {kpi.value !== null ? (
              <p className="text-2xl font-bold text-[#0A2342] mb-1">{kpi.value}</p>
            ) : (
              <div className="flex items-center gap-1.5 mb-1">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span className="text-sm font-bold text-emerald-600">Live</span>
              </div>
            )}
            <p className="text-xs text-gray-400">{kpi.label}</p>
          </button>
        ))}
      </div>

      {/* Favoris récents */}
      {projetsFavoris.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
              <i className="ri-heart-fill text-rose-500" />
              {t("acq.overview.favoris.title")}
            </h3>
            <button
              onClick={() => onTabChange("favoris")}
              className="text-xs text-[#C9A227] font-semibold hover:underline cursor-pointer"
            >
              {t("acq.overview.favoris.seeAll")}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {projetsFavoris.slice(0, 3).map((p) => (
              <Link
                key={p.id}
                to={`/projet/${p.id}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F8F8] hover:bg-[#C9A227]/5 transition-colors cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                  <img src={p.image} alt={p.nom} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                  <p className="text-[10px] text-gray-400">{p.wilaya} · {p.gamme}</p>
                </div>
                <i className="ri-arrow-right-s-line text-gray-300 text-sm shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Alertes actives */}
      {projetsAlertes.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
              <i className="ri-notification-3-fill text-amber-500" />
              {t("acq.overview.alertes.title")}
            </h3>
            <button
              onClick={() => onTabChange("alertes")}
              className="text-xs text-[#C9A227] font-semibold hover:underline cursor-pointer"
            >
              {t("acq.overview.alertes.manage")}
            </button>
          </div>
          <div className="space-y-2">
            {projetsAlertes.slice(0, 3).map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-amber-100 shrink-0">
                  <i className="ri-bell-line text-amber-600 text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#0A2342] truncate">{p.nom}</p>
                  <p className="text-[10px] text-amber-600">{t("acq.overview.alertes.active")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state si rien */}
      {projetsFavoris.length === 0 && projetsAlertes.length === 0 && brochures.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
            <i className="ri-building-2-line text-gray-300 text-3xl" />
          </div>
          <p className="text-sm font-semibold text-gray-400 mb-1">{t("acq.overview.empty.title")}</p>
          <p className="text-xs text-gray-300 mb-4">{t("acq.overview.empty.desc")}</p>
          <Link
            to="/promotions"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-search-line" />
            {t("acq.overview.explore")}
          </Link>
        </div>
      )}
    </div>
  );
}
