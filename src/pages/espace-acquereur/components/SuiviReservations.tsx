import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";
import { reservations } from "@/mocks/dashboard";

interface SuiviReservationsProps {
  nomUser: string;
  onTabChange: (tab: string) => void;
}

type Visite = {
  projetId: string;
  projetNom: string;
  date: string;
  statut: string;
  heure: string;
  type: string;
};

const STATUT_CFG: Record<string, { bg: string; text: string; icon: string; dot: string }> = {
  "Confirmée": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line", dot: "bg-emerald-500" },
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line", dot: "bg-amber-400" },
  "Annulée": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line", dot: "bg-rose-400" },
  "En cours": { bg: "bg-sky-50", text: "text-sky-700", icon: "ri-loader-4-line", dot: "bg-sky-500" },
};

const VISITE_CFG: Record<string, { bg: string; text: string; icon: string }> = {
  "Confirmée": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "Annulée": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line" },
};

function getVisites(): Visite[] {
  try {
    const raw = localStorage.getItem("immopromdz_visites");
    if (!raw) {
      return [
        { projetId: "1", projetNom: "Résidence Les Jasmin", date: "20/04/2026", statut: "Confirmée", heure: "10h00", type: "Visite sur site" },
        { projetId: "6", projetNom: "Résidence Annaba Bay", date: "25/04/2026", statut: "En attente", heure: "14h30", type: "Visite virtuelle" },
        { projetId: "3", projetNom: "Les Terrasses de Constantine", date: "02/05/2026", statut: "En attente", heure: "11h00", type: "Visite sur site" },
      ];
    }
    return JSON.parse(raw).map((v: { projetId: string; projetNom: string; date: string; statut: string }) => ({
      ...v,
      heure: "10h00",
      type: "Visite sur site",
    }));
  } catch {
    return [];
  }
}

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

export default function SuiviReservations({ nomUser, onTabChange }: SuiviReservationsProps) {
  const { t } = useTranslation();
  const visites = getVisites();

  const mesReservations = reservations.filter(
    (r) => r.client.toLowerCase().startsWith(nomUser.split(" ")[0].toLowerCase())
  );
  const allReservations = mesReservations.length > 0 ? mesReservations : reservations.slice(0, 3);

  return (
    <div className="space-y-8">

      {/* Header KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: t("acq.suivi.kpi.reservations"),
            value: allReservations.length,
            icon: "ri-key-2-line",
            color: "text-[#0A2342]",
            bg: "bg-[#0A2342]/5",
            tab: "suivi",
          },
          {
            label: t("acq.suivi.kpi.visites"),
            value: visites.length,
            icon: "ri-calendar-check-line",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            tab: "visites",
          },
          {
            label: t("acq.suivi.kpi.confirmed"),
            value: allReservations.filter((r) => r.statut === "Confirmée").length,
            icon: "ri-check-double-line",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            tab: "suivi",
          },
          {
            label: t("acq.suivi.kpi.pending"),
            value: allReservations.filter((r) => r.statut === "En attente").length + visites.filter((v) => v.statut === "En attente").length,
            icon: "ri-time-line",
            color: "text-amber-600",
            bg: "bg-amber-50",
            tab: "visites",
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            onClick={() => onTabChange(kpi.tab)}
            className="bg-white rounded-2xl border border-gray-100 p-5 text-left hover:border-[#C9A227]/30 transition-all cursor-pointer"
          >
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} mb-3`}>
              <i className={`${kpi.icon} ${kpi.color} text-lg`} />
            </div>
            <p className="text-2xl font-bold text-[#0A2342]">{kpi.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{kpi.label}</p>
          </button>
        ))}
      </div>

      {/* ─── Réservations ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-key-2-line text-[#C9A227]" />
            {t("acq.suivi.reservations.title")}
            <span className="ml-1 px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] text-xs rounded-full">{allReservations.length}</span>
          </h3>
          <button
            onClick={() => onTabChange("suivi")}
            className="text-xs font-semibold text-[#C9A227] hover:underline cursor-pointer whitespace-nowrap"
          >
            {t("acq.suivi.reservations.viewContract")}
          </button>
        </div>

        <div className="divide-y divide-gray-50">
          {allReservations.map((r) => {
            const cfg = STATUT_CFG[r.statut] ?? STATUT_CFG["En attente"];
            const projet = projets.find((p) => p.nom === r.projet || p.biens.some((b) => b.id === r.bien));
            return (
              <div key={r.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/60 transition-colors">
                {/* Projet image */}
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  {projet ? (
                    <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover object-top" />
                  ) : (
                    <div className="w-full h-full bg-[#0A2342]/10 flex items-center justify-center">
                      <i className="ri-building-2-line text-[#0A2342]/30 text-xl" />
                    </div>
                  )}
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`w-2 h-2 rounded-full ${cfg.dot} shrink-0`} />
                    <p className="text-sm font-bold text-[#0A2342] truncate">{r.bien}</p>
                  </div>
                  <p className="text-xs text-gray-400 flex items-center gap-1 truncate">
                    <i className="ri-building-2-line text-[10px]" />{r.projet}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <i className="ri-calendar-line text-[10px]" /> {t("acq.suivi.reservations.reservedOn")} {r.date}
                  </p>
                </div>

                {/* Prix */}
                <div className="text-right shrink-0 hidden sm:block">
                  <p className="text-sm font-bold text-[#C9A227]">{formatDZD(r.montant)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{t("acq.suivi.reservations.totalAmount")}</p>
                </div>

                {/* Statut */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${cfg.bg} ${cfg.text} whitespace-nowrap`}>
                    <i className={cfg.icon} />
                    {r.statut}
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

      {/* ─── Demandes de visite ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-calendar-check-line text-[#C9A227]" />
            {t("acq.suivi.visites.title")}
            <span className="ml-1 px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] text-xs rounded-full">{visites.length}</span>
          </h3>
          <button
            onClick={() => onTabChange("visites")}
            className="text-xs font-semibold text-[#C9A227] hover:underline cursor-pointer whitespace-nowrap"
          >
            {t("acq.suivi.visites.manage")}
          </button>
        </div>

        {visites.length === 0 ? (
          <div className="py-10 text-center">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 rounded-xl bg-gray-50">
              <i className="ri-calendar-line text-gray-300 text-2xl" />
            </div>
            <p className="text-sm text-gray-400 mb-1">{t("acq.suivi.visites.empty")}</p>
            <Link to="/promotions" className="text-xs text-[#C9A227] font-semibold hover:underline">
              {t("acq.suivi.visites.explore")}
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {visites.map((v, i) => {
              const cfg = VISITE_CFG[v.statut] ?? VISITE_CFG["En attente"];
              const projet = projets.find((p) => p.id === v.projetId);
              const isUpcoming = v.statut !== "Annulée";
              return (
                <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/60 transition-colors">
                  {/* Date badge */}
                  <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0 ${isUpcoming ? "bg-[#0A2342]" : "bg-gray-100"}`}>
                    <span className={`text-xs font-bold ${isUpcoming ? "text-[#C9A227]" : "text-gray-400"}`}>
                      {v.date.split("/")[0]}
                    </span>
                    <span className={`text-[10px] ${isUpcoming ? "text-white/60" : "text-gray-300"}`}>
                      {["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"][Number(v.date.split("/")[1]) - 1]}
                    </span>
                    <span className={`text-[9px] font-semibold ${isUpcoming ? "text-[#C9A227]/80" : "text-gray-300"}`}>
                      {v.date.split("/")[2]}
                    </span>
                  </div>

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{v.projetNom}</p>
                    {projet && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        <i className="ri-map-pin-line text-[10px]" /> {projet.commune}, {projet.wilaya}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <i className="ri-time-line text-[10px]" />{(v as { heure?: string }).heure ?? "10h00"}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <i className="ri-eye-line text-[10px]" />{(v as { type?: string }).type ?? "Visite sur site"}
                      </span>
                    </div>
                  </div>

                  {/* Statut + lien */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${cfg.bg} ${cfg.text} whitespace-nowrap`}>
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
        )}

        {visites.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-50 bg-gray-50/40">
            <Link to="/promotions" className="text-xs text-[#C9A227] font-semibold hover:underline flex items-center gap-1">
              <i className="ri-add-line" /> {t("acq.suivi.visites.newRequest")}
            </Link>
          </div>
        )}
      </div>

      {/* CTA financement */}
      <div className="bg-gradient-to-r from-[#0A2342] to-[#112d55] rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
          <i className="ri-calculator-line text-[#C9A227] text-2xl" />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="text-white font-bold text-base mb-1">{t("acq.suivi.cta.title")}</p>
          <p className="text-white/50 text-xs">{t("acq.suivi.cta.desc")}</p>
        </div>
        <Link
          to="/financement"
          className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-calculator-line" />
          {t("acq.suivi.cta.btn")}
        </Link>
      </div>
    </div>
  );
}
