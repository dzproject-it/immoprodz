import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export type DashSection = "dashboard" | "projets" | "biens" | "reservations" | "messages" | "stats-messages" | "clients" | "statistiques" | "documents" | "planning" | "rapports" | "paiements" | "avis" | "promotions" | "concurrence" | "performance" | "objectifs" | "analytique" | "parametres" | "timeline";

interface Props {
  active: DashSection;
  onChange: (s: DashSection) => void;
  messagesNonLus: number;
  reservationsAttente: number;
}

export const analyticsLink = "/analytics-promoteur";

export default function DashboardSidebar({ active, onChange, messagesNonLus, reservationsAttente }: Props) {
  const { t } = useTranslation();

  const items: { id: DashSection; labelKey: string; icon: string }[] = [
    { id: "dashboard", labelKey: "promo.section.dashboard", icon: "ri-dashboard-3-line" },
    { id: "projets", labelKey: "promo.section.projets", icon: "ri-building-2-line" },
    { id: "biens", labelKey: "promo.section.biens", icon: "ri-home-gear-line" },
    { id: "reservations", labelKey: "promo.section.reservations", icon: "ri-calendar-check-line" },
    { id: "messages", labelKey: "promo.section.messages", icon: "ri-message-3-line" },
    { id: "stats-messages", labelKey: "promo.section.statsMessages", icon: "ri-bar-chart-box-line" },
    { id: "timeline", labelKey: "promo.section.timeline", icon: "ri-time-line" },
    { id: "clients", labelKey: "promo.section.clients", icon: "ri-user-3-line" },
    { id: "documents", labelKey: "promo.section.documents", icon: "ri-folder-3-line" },
    { id: "planning", labelKey: "promo.section.planning", icon: "ri-calendar-2-line" },
    { id: "statistiques", labelKey: "promo.section.statistiques", icon: "ri-bar-chart-2-line" },
    { id: "rapports", labelKey: "promo.section.rapports", icon: "ri-file-chart-line" },
    { id: "paiements", labelKey: "promo.section.paiements", icon: "ri-money-dollar-circle-line" },
    { id: "avis", labelKey: "promo.section.avis", icon: "ri-star-line" },
    { id: "promotions", labelKey: "promo.section.promotions", icon: "ri-coupon-3-line" },
    { id: "concurrence", labelKey: "promo.section.concurrence", icon: "ri-spy-line" },
    { id: "performance", labelKey: "promo.section.performance", icon: "ri-bar-chart-grouped-line" },
    { id: "objectifs", labelKey: "promo.section.objectifs", icon: "ri-trophy-line" },
    { id: "analytique", labelKey: "promo.section.analytique", icon: "ri-pie-chart-2-line" },
    { id: "parametres", labelKey: "promo.section.parametres", icon: "ri-settings-3-line" },
  ];

  return (
    <aside className="w-64 shrink-0 bg-[#0A2342] min-h-screen flex flex-col">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#C9A227]">
            <i className="ri-building-2-fill text-white text-lg" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none" style={{ fontFamily: "'Poppins', sans-serif" }}>ImmoPromDZ</p>
            <p className="text-white/50 text-xs mt-0.5">Espace Promoteur</p>
          </div>
        </Link>
      </div>

      {/* Promoteur Info */}
      <div className="px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#C9A227]/20 flex items-center justify-center shrink-0">
            <i className="ri-user-3-line text-[#C9A227] text-lg" />
          </div>
          <div>
            <p className="text-white text-sm font-semibold">Groupe IMMOTEC</p>
            <p className="text-white/40 text-xs">promoteur@immotec.dz</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => {
          const badge = item.id === "messages" ? messagesNonLus : item.id === "reservations" ? reservationsAttente : 0;
          const label = item.id === "timeline" ? t("promo.sidebar.timeline") : t(item.labelKey);
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                active === item.id
                  ? "bg-[#C9A227] text-[#0A2342]"
                  : "text-white/70 hover:text-white hover:bg-white/8"
              }`}
            >
              <i className={`${item.icon} text-lg shrink-0`} />
              <span className="flex-1 text-left">{label}</span>
              {badge > 0 && (
                <span className="relative flex items-center justify-center">
                  <span className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${active === item.id ? "bg-[#0A2342]" : "bg-rose-400"}`} />
                  <span className={`relative text-xs font-bold px-2 py-0.5 rounded-full ${active === item.id ? "bg-[#0A2342] text-[#C9A227]" : "bg-rose-500 text-white"}`}>
                    {badge > 9 ? "9+" : badge}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/10 space-y-2">
        <Link
          to="/analytics-promoteur"
          className="flex items-center gap-2 text-[#C9A227] hover:text-[#C9A227]/80 transition-colors text-sm cursor-pointer"
        >
          <i className="ri-bar-chart-grouped-line" />
          <span>{t("promo.sidebar.analytics")}</span>
          <i className="ri-external-link-line text-xs" />
        </Link>
        <Link to="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm cursor-pointer">
          <i className="ri-arrow-left-line" />
          <span>{t("promo.sidebar.backToSite")}</span>
        </Link>
      </div>
    </aside>
  );
}
