import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParrainage, NIVEAUX, type Filleul, type BadgeNiveau } from "@/hooks/useParrainage";
import { useAuth } from "@/contexts/AuthContext";
import PointsWallet from "./PointsWallet";
import RecompensesPhysiques from "./RecompensesPhysiques";

const NIVEAU_ORDER: BadgeNiveau[] = ["Bronze", "Argent", "Or", "Platine"];

function BadgeNiveauCard({
  niveau,
  actif,
  count,
  t,
}: {
  niveau: typeof NIVEAUX[0];
  actif: boolean;
  count: number;
  t: (key: string) => string;
}) {
  return (
    <div
      className={`relative rounded-2xl border-2 p-5 transition-all duration-300 ${
        actif ? `${niveau.border} ${niveau.bg}` : "border-gray-100 bg-white opacity-60"
      }`}
    >
      {actif && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
          <span className={`text-[10px] font-black px-3 py-0.5 rounded-full ${niveau.bg} ${niveau.couleur} border ${niveau.border} whitespace-nowrap`}>
            {t("parr.dash.niveauActuel")}
          </span>
        </div>
      )}
      <div className="flex flex-col items-center text-center gap-3 pt-2">
        <div className={`w-14 h-14 flex items-center justify-center rounded-2xl ${actif ? niveau.bg : "bg-gray-50"} border ${actif ? niveau.border : "border-gray-100"}`}>
          <i className={`${niveau.icon} text-2xl ${actif ? niveau.couleur : "text-gray-300"}`} />
        </div>
        <div>
          <p className={`text-base font-black ${actif ? niveau.couleur : "text-gray-300"}`}>{niveau.niveau}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">
            {niveau.max ? `${niveau.min}–${niveau.max} ${t("parr.dash.kpiFilleulsLabel")}` : `${niveau.min}+ ${t("parr.dash.kpiFilleulsLabel")}`}
          </p>
        </div>
        <div className="w-full space-y-1">
          {niveau.avantages.map((a) => (
            <div key={a} className="flex items-center gap-1.5">
              <i className={`ri-check-line text-xs ${actif ? niveau.couleur : "text-gray-300"}`} />
              <span className={`text-[10px] ${actif ? "text-gray-600" : "text-gray-300"}`}>{a}</span>
            </div>
          ))}
        </div>
        {!actif && count < niveau.min && (
          <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {niveau.min - count} {niveau.min - count > 1 ? t("parr.dash.manquants") : t("parr.dash.manquant")}
          </span>
        )}
      </div>
    </div>
  );
}

function FilleulRow({ filleul, t }: { filleul: Filleul; t: (key: string) => string }) {
  const initiales = `${filleul.prenom.charAt(0)}${filleul.nom.charAt(0)}`.toUpperCase();
  const roleColors = {
    acquereur: { bg: "bg-[#0A2342]/8", text: "text-[#0A2342]", label: t("parr.dash.roleAcquereur") },
    promoteur: { bg: "bg-[#C9A227]/12", text: "text-[#C9A227]", label: t("parr.dash.rolePromoteur") },
  };
  const rc = roleColors[filleul.role];
  const statutColors = {
    actif: { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-checkbox-circle-fill", label: t("parr.dash.statutActif") },
    en_attente: { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line", label: t("parr.dash.statutAttente") },
  };
  const sc = statutColors[filleul.statut];

  return (
    <div className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/80 transition-colors group">
      <div className="w-9 h-9 rounded-full bg-[#0A2342] flex items-center justify-center shrink-0">
        <span className="text-[#C9A227] text-xs font-black">{initiales}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-[#0A2342] truncate">
            {filleul.prenom} {filleul.nom}
          </p>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${rc.bg} ${rc.text}`}>
            {rc.label}
          </span>
        </div>
        <p className="text-xs text-gray-400 truncate">{filleul.email}</p>
      </div>
      <div className="hidden sm:block text-right shrink-0">
        <p className="text-xs text-gray-400">{t("parr.dash.inscritLe")}</p>
        <p className="text-xs font-semibold text-[#0A2342]">
          {new Date(filleul.inscritLe).toLocaleDateString("fr-DZ", { day: "2-digit", month: "short", year: "numeric" })}
        </p>
      </div>
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${sc.bg} shrink-0`}>
        <i className={`${sc.icon} ${sc.text} text-xs`} />
        <span className={`text-[10px] font-bold ${sc.text}`}>{sc.label}</span>
      </div>
      <div className="shrink-0">
        {filleul.recompenseDebloquee ? (
          <div className="w-7 h-7 flex items-center justify-center rounded-full bg-[#C9A227]/12">
            <i className="ri-gift-2-line text-[#C9A227] text-sm" />
          </div>
        ) : (
          <div className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100">
            <i className="ri-time-line text-gray-300 text-sm" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function ParrainageDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    filleuls,
    loading,
    activeCount,
    totalCount,
    niveauActuel,
    prochainNiveau,
    recompenses,
    progressVersProchain,
  } = useParrainage(user?.id);

  const [activeTab, setActiveTab] = useState<"filleuls" | "recompenses" | "niveaux" | "points" | "physiques">("filleuls");
  const [filterStatut, setFilterStatut] = useState<"tous" | "actif" | "en_attente">("tous");

  const filteredFilleuls = filleuls.filter((f) =>
    filterStatut === "tous" ? true : f.statut === filterStatut
  );

  const recompensesDebloquees = recompenses.filter((r) => r.debloquee);
  const recompensesVerrouillees = recompenses.filter((r) => !r.debloquee);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: t("parr.dash.kpiFilleuls"),
            value: loading ? "—" : String(activeCount),
            icon: "ri-user-follow-line",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            sub: `${t("parr.dash.kpiSur")} ${totalCount} ${t("parr.dash.kpiInscrits")}`,
          },
          {
            label: t("parr.dash.kpiNiveau"),
            value: niveauActuel.niveau,
            icon: niveauActuel.icon,
            color: niveauActuel.couleur,
            bg: niveauActuel.bg,
            sub: `${niveauActuel.min}+ ${t("parr.dash.kpiFilleulsLabel")}`,
          },
          {
            label: t("parr.dash.kpiRecompenses"),
            value: String(recompensesDebloquees.length),
            icon: "ri-gift-2-line",
            color: "text-[#C9A227]",
            bg: "bg-[#C9A227]/10",
            sub: `${t("parr.dash.kpiSur")} ${recompenses.length} ${t("parr.dash.recompensesDebloquees")}`,
          },
          {
            label: t("parr.dash.kpiProchain"),
            value: prochainNiveau ? prochainNiveau.niveau : t("parr.dash.kpiMax"),
            icon: prochainNiveau ? prochainNiveau.icon : "ri-trophy-line",
            color: prochainNiveau ? prochainNiveau.couleur : "text-[#C9A227]",
            bg: prochainNiveau ? prochainNiveau.bg : "bg-[#C9A227]/10",
            sub: prochainNiveau
              ? `${prochainNiveau.min - activeCount} ${prochainNiveau.min - activeCount > 1 ? t("parr.dash.kpiRestants") : t("parr.dash.kpiRestant")} ${t("parr.dash.kpiPourAtteindre")} ${prochainNiveau.niveau}`
              : t("parr.dash.kpiNiveauMax"),
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={`w-11 h-11 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
              <i className={`${kpi.icon} text-xl ${kpi.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-400 truncate">{kpi.label}</p>
              <p className={`text-lg font-black ${kpi.color} leading-tight`}>{kpi.value}</p>
              <p className="text-[10px] text-gray-400 truncate">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Progression vers prochain niveau */}
      {prochainNiveau && (
        <div className={`rounded-2xl border-2 ${niveauActuel.border} ${niveauActuel.bg} p-5`}>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${niveauActuel.bg} border ${niveauActuel.border}`}>
                <i className={`${niveauActuel.icon} text-lg ${niveauActuel.couleur}`} />
              </div>
              <div>
                <p className={`text-sm font-black ${niveauActuel.couleur}`}>{niveauActuel.niveau}</p>
                <p className="text-xs text-gray-500">{activeCount} {activeCount > 1 ? t("parr.dash.kpiFilleulsLabel") : t("parr.rewards.filleul")} {t("parr.dash.statutActif")}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-xs text-gray-400">{t("parr.dash.prochainNiveau")}</p>
                <p className={`text-sm font-black ${prochainNiveau.couleur}`}>{prochainNiveau.niveau}</p>
              </div>
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${prochainNiveau.bg} border ${prochainNiveau.border}`}>
                <i className={`${prochainNiveau.icon} text-lg ${prochainNiveau.couleur}`} />
              </div>
            </div>
          </div>
          <div className="h-2.5 bg-white/60 rounded-full overflow-hidden">
            <div
              className="h-2.5 rounded-full transition-all duration-700"
              style={{
                width: `${progressVersProchain}%`,
                background: `linear-gradient(90deg, ${niveauActuel.couleur.includes("C9A227") ? "#C9A227" : niveauActuel.couleur.includes("0A2342") ? "#0A2342" : "#94a3b8"} 0%, ${prochainNiveau.couleur.includes("C9A227") ? "#C9A227" : prochainNiveau.couleur.includes("0A2342") ? "#0A2342" : "#94a3b8"} 100%)`,
              }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[10px] text-gray-500">{progressVersProchain}% {t("parr.dash.progressLabel")}</span>
            <span className="text-[10px] text-gray-500">
              {prochainNiveau.min - activeCount} {prochainNiveau.min - activeCount > 1 ? t("parr.dash.kpiRestants") : t("parr.dash.kpiRestant")} {t("parr.dash.kpiPourAtteindre")} {prochainNiveau.niveau}
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {[
            { key: "filleuls", label: t("parr.dash.tabFilleuls"), icon: "ri-team-line", count: totalCount },
            { key: "recompenses", label: t("parr.dash.tabRecompenses"), icon: "ri-gift-2-line", count: recompensesDebloquees.length },
            { key: "niveaux", label: t("parr.dash.tabNiveaux"), icon: "ri-medal-line", count: null },
            { key: "points", label: t("parr.dash.tabPoints"), icon: "ri-coins-line", count: null },
            { key: "physiques", label: t("parr.dash.tabPhysiques"), icon: "ri-shopping-bag-3-line", count: null },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab.key ? "text-[#C9A227] border-b-2 border-[#C9A227] bg-[#C9A227]/5" : "text-gray-400 hover:text-[#0A2342]"}`}
            >
              <i className={tab.icon} />
              {tab.label}
              {tab.count !== null && tab.count > 0 && (
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-500"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Filleuls */}
        {activeTab === "filleuls" && (
          <div>
            <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-50">
              {[
                { key: "tous", label: t("parr.dash.filterTous"), count: filleuls.length },
                { key: "actif", label: t("parr.dash.filterActifs"), count: filleuls.filter((f) => f.statut === "actif").length },
                { key: "en_attente", label: t("parr.dash.filterAttente"), count: filleuls.filter((f) => f.statut === "en_attente").length },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilterStatut(f.key as typeof filterStatut)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filterStatut === f.key ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {f.label}
                  <span className={`text-[9px] px-1 rounded-full ${filterStatut === f.key ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"}`}>
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex flex-col gap-3 p-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredFilleuls.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
                <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                  <i className="ri-user-add-line text-2xl text-gray-300" />
                </div>
                <p className="text-sm font-semibold text-gray-400">{t("parr.dash.noFilleuls")}</p>
                <p className="text-xs text-gray-300 mt-1">{t("parr.dash.noFilleulsDesc")}</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filteredFilleuls.map((f) => (
                  <FilleulRow key={f.id} filleul={f} t={t} />
                ))}
              </div>
            )}

            {!loading && filleuls.length > 0 && (
              <div className="px-5 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs text-gray-500">{filleuls.filter((f) => f.statut === "actif").length} {t("parr.dash.statutActif")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="text-xs text-gray-500">{filleuls.filter((f) => f.statut === "en_attente").length} {t("parr.dash.statutAttente")}</span>
                  </div>
                </div>
                <span className="text-xs text-gray-400">
                  {filleuls.filter((f) => f.recompenseDebloquee).length} {t("parr.dash.recompensesDebloquees")}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Récompenses */}
        {activeTab === "recompenses" && (
          <div className="p-5 space-y-4">
            {recompensesDebloquees.length > 0 && (
              <div>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <i className="ri-checkbox-circle-fill" /> {t("parr.dash.recompensesDebloquees")} ({recompensesDebloquees.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recompensesDebloquees.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 shrink-0">
                        <i className={`${r.icon} text-emerald-600 text-lg`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#0A2342] truncate">{r.label}</p>
                        <p className="text-xs text-gray-500 truncate">{r.description}</p>
                      </div>
                      <i className="ri-checkbox-circle-fill text-emerald-500 text-lg shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recompensesVerrouillees.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <i className="ri-lock-line" /> {t("parr.dash.recompensesVerrouillees")} ({recompensesVerrouillees.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recompensesVerrouillees.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-100 rounded-xl opacity-70">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 shrink-0">
                        <i className={`${r.icon} text-gray-300 text-lg`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-400 truncate">{r.label}</p>
                        <p className="text-xs text-gray-400 truncate">{r.description}</p>
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                        {r.seuilFilleuls} {t("parr.dash.kpiFilleulsLabel")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Niveaux */}
        {activeTab === "niveaux" && (
          <div className="p-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {NIVEAU_ORDER.map((n) => {
                const niveauData = NIVEAUX.find((nv) => nv.niveau === n)!;
                const actif = niveauActuel.niveau === n;
                return (
                  <BadgeNiveauCard
                    key={n}
                    niveau={niveauData}
                    actif={actif}
                    count={activeCount}
                    t={t}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Points & Crédits */}
        {activeTab === "points" && <PointsWallet />}

        {/* Récompenses physiques */}
        {activeTab === "physiques" && <RecompensesPhysiques />}
      </div>
    </div>
  );
}
