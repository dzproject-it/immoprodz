import { useState } from "react";
import { useTranslation } from "react-i18next";

const projetsData = [
  { id: "1", nom: "Résidence Les Jasmin", wilaya: "Alger", type: "Haut standing", visites: 312, reservations: 48, ventes: 32, prixMoyen: 42000000, delaiMoyen: 18, dispo: 8, total: 48, avancement: 75, mois: ["Jan","Fév","Mar","Avr","Mai","Jun"], visitesParMois: [38, 42, 55, 61, 72, 44], reservationsParMois: [4, 6, 8, 10, 12, 8] },
  { id: "2", nom: "Cité El Amal", wilaya: "Oran", type: "Promotionnel", visites: 218, reservations: 64, ventes: 58, prixMoyen: 16000000, delaiMoyen: 9, dispo: 14, total: 72, avancement: 90, mois: ["Jan","Fév","Mar","Avr","Mai","Jun"], visitesParMois: [28, 32, 40, 38, 48, 32], reservationsParMois: [8, 10, 12, 10, 14, 10] },
  { id: "3", nom: "Les Terrasses Constantine", wilaya: "Constantine", type: "Haut standing", visites: 156, reservations: 22, ventes: 12, prixMoyen: 55000000, delaiMoyen: 28, dispo: 48, total: 60, avancement: 55, mois: ["Jan","Fév","Mar","Avr","Mai","Jun"], visitesParMois: [18, 22, 28, 32, 38, 18], reservationsParMois: [2, 4, 4, 5, 5, 2] },
  { id: "4", nom: "Résidence Annaba Bay", wilaya: "Annaba", type: "Haut standing", visites: 98, reservations: 14, ventes: 8, prixMoyen: 38000000, delaiMoyen: 22, dispo: 34, total: 42, avancement: 65, mois: ["Jan","Fév","Mar","Avr","Mai","Jun"], visitesParMois: [10, 14, 18, 22, 20, 14], reservationsParMois: [1, 2, 3, 4, 3, 1] },
];

const evenements = [
  { date: "22 Avr", type: "reservation", texte: "Nouvelle réservation — Résidence Les Jasmin (F4, Hydra)", montant: "36 000 000 DA" },
  { date: "21 Avr", type: "visite", texte: "3 visites planifiées — Cité El Amal (Bir El Djir)", montant: null },
  { date: "20 Avr", type: "vente", texte: "Vente confirmée — Cité El Amal F3 référence ELA-F3-501", montant: "17 000 000 DA" },
  { date: "19 Avr", type: "baisse", texte: "Baisse de délai moyen — Les Terrasses Constantine (‑2j ce mois)", montant: null },
  { date: "18 Avr", type: "vente", texte: "Vente confirmée — Résidence Les Jasmin DUP-701", montant: "65 000 000 DA" },
  { date: "17 Avr", type: "reservation", texte: "Nouvelle réservation — Résidence Annaba Bay (F3)", montant: "25 000 000 DA" },
  { date: "16 Avr", type: "visite", texte: "8 visites — Résidence Les Jasmin (week-end)", montant: null },
];

const topProjectsConsultes = [
  { nom: "Résidence Les Jasmin", visites: 312, part: 100, wilaya: "Alger", tendance: "+12%" },
  { nom: "Cité El Amal", visites: 218, part: 70, wilaya: "Oran", tendance: "+8%" },
  { nom: "Les Terrasses Constantine", visites: 156, part: 50, wilaya: "Constantine", tendance: "-3%" },
  { nom: "Résidence Annaba Bay", visites: 98, part: 31, wilaya: "Annaba", tendance: "+18%" },
  { nom: "Tour Business Sétif", visites: 67, part: 21, wilaya: "Sétif", tendance: "+5%" },
];

type TabId = "overview" | "projets" | "funnel" | "actus";

const EVENT_STYLE: Record<string, { bg: string; icon: string; color: string }> = {
  reservation: { bg: "bg-[#C9A227]/10", icon: "ri-calendar-check-line", color: "text-[#C9A227]" },
  visite: { bg: "bg-[#0A2342]/8", icon: "ri-eye-line", color: "text-[#0A2342]" },
  vente: { bg: "bg-emerald-50", icon: "ri-check-double-line", color: "text-emerald-600" },
  baisse: { bg: "bg-orange-50", icon: "ri-arrow-down-line", color: "text-orange-500" },
};

function MiniBarChart({ data, max, color }: { data: number[]; max: number; color: string }) {
  return (
    <div className="flex items-end gap-0.5 h-10">
      {data.map((v, i) => (
        <div
          key={i}
          className={`flex-1 rounded-sm ${color} opacity-80`}
          style={{ height: `${(v / max) * 100}%`, minHeight: 2 }}
        />
      ))}
    </div>
  );
}

function StatCard({ icon, label, value, sub, trend, color }: { icon: string; label: string; value: string; sub?: string; trend?: string; color: string }) {
  const isPos = trend?.startsWith("+");
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${color}`}>
          <i className={`${icon} text-lg text-white`} />
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${isPos ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function PerformanceCommerciale() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [selectedProjet, setSelectedProjet] = useState(projetsData[0]);
  const [periode, setPeriode] = useState<"6m" | "3m" | "1m">("6m");

  const totalVisites = projetsData.reduce((a, p) => a + p.visites, 0);
  const totalRes = projetsData.reduce((a, p) => a + p.reservations, 0);
  const totalVentes = projetsData.reduce((a, p) => a + p.ventes, 0);
  const tauxConversion = ((totalRes / totalVisites) * 100).toFixed(1);
  const delaiMoyenGlobal = Math.round(projetsData.reduce((a, p) => a + p.delaiMoyen, 0) / projetsData.length);
  const CATotal = projetsData.reduce((a, p) => a + p.ventes * p.prixMoyen, 0);

  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: "overview", label: t("promo.perf.tab.overview"), icon: "ri-dashboard-3-line" },
    { id: "projets", label: t("promo.perf.tab.projets"), icon: "ri-building-2-line" },
    { id: "funnel", label: t("promo.perf.tab.funnel"), icon: "ri-filter-3-line" },
    { id: "actus", label: t("promo.perf.tab.actus"), icon: "ri-history-line" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("promo.perf.title")}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{t("promo.perf.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          {(["1m", "3m", "6m"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriode(p)}
              className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                periode === p ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
              }`}
            >
              {p === "1m" ? t("promo.perf.period.1m") : p === "3m" ? t("promo.perf.period.3m") : t("promo.perf.period.6m")}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="ri-eye-line" label={t("promo.perf.kpi.visits")} value={totalVisites.toLocaleString("fr")} sub={t("promo.perf.kpi.visitsSub")} trend="+11%" color="bg-[#0A2342]" />
        <StatCard icon="ri-percent-line" label={t("promo.perf.kpi.conversion")} value={`${tauxConversion}%`} sub={t("promo.perf.kpi.conversionSub")} trend="+1.8pt" color="bg-[#C9A227]" />
        <StatCard icon="ri-timer-line" label={t("promo.perf.kpi.delay")} value={`${delaiMoyenGlobal}j`} sub={t("promo.perf.kpi.delaySub")} trend="-3j" color="bg-emerald-600" />
        <StatCard icon="ri-money-dollar-circle-line" label={t("promo.perf.kpi.ca")} value={`${(CATotal / 1_000_000).toFixed(0)} M DA`} sub={t("promo.perf.kpi.caSub")} trend="+22%" color="bg-orange-500" />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors border-b-2 ${
                activeTab === tab.id
                  ? "border-[#C9A227] text-[#0A2342]"
                  : "border-transparent text-gray-400 hover:text-[#0A2342]"
              }`}
            >
              <i className={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* === VUE GLOBALE === */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Projets les plus consultés */}
              <div>
                <h3 className="text-sm font-bold text-[#0A2342] mb-4">{t("promo.perf.overview.topProjects")}</h3>
                <div className="space-y-3">
                  {topProjectsConsultes.map((p, i) => {
                    const isPos = p.tendance.startsWith("+");
                    return (
                      <div key={p.nom} className="flex items-center gap-4">
                        <span className="text-xs font-bold text-gray-300 w-5 shrink-0">#{i + 1}</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-semibold text-[#0A2342]">{p.nom}</span>
                            <div className="flex items-center gap-3">
                              <span className={`text-xs font-bold ${isPos ? "text-emerald-600" : "text-red-500"}`}>{p.tendance}</span>
                              <span className="text-xs font-bold text-[#0A2342]">{p.visites.toLocaleString("fr")}</span>
                            </div>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{ width: `${p.part}%`, background: i === 0 ? "#0A2342" : i === 1 ? "#C9A227" : "#64748b" }}
                            />
                          </div>
                          <p className="text-[10px] text-gray-400 mt-0.5">{p.wilaya}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Stats grid par projet */}
              <div>
                <h3 className="text-sm font-bold text-[#0A2342] mb-4">{t("promo.perf.overview.conversionByProject")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {projetsData.map((p) => {
                    const taux = ((p.reservations / p.visites) * 100).toFixed(1);
                    const venteRate = ((p.ventes / p.total) * 100).toFixed(0);
                    return (
                      <div key={p.id} className="bg-[#F5F4F0] rounded-xl p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-bold text-[#0A2342]">{p.nom}</p>
                            <p className="text-xs text-gray-500">{p.wilaya} · {p.type}</p>
                          </div>
                          <span className="text-xs font-bold text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded-full whitespace-nowrap">{taux}%</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="bg-white rounded-lg p-2">
                            <p className="text-sm font-bold text-[#0A2342]">{p.visites}</p>
                            <p className="text-[10px] text-gray-400">{t("promo.perf.overview.visits")}</p>
                          </div>
                          <div className="bg-white rounded-lg p-2">
                            <p className="text-sm font-bold text-[#C9A227]">{p.reservations}</p>
                            <p className="text-[10px] text-gray-400">{t("promo.perf.overview.reservations")}</p>
                          </div>
                          <div className="bg-white rounded-lg p-2">
                            <p className="text-sm font-bold text-emerald-600">{p.ventes}</p>
                            <p className="text-[10px] text-gray-400">{t("promo.perf.overview.sales")}</p>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                            <span>{t("promo.perf.overview.saleRate")}</span>
                            <span className="font-semibold text-[#0A2342]">{venteRate}%</span>
                          </div>
                          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${venteRate}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === PAR PROJET === */}
          {activeTab === "projets" && (
            <div className="space-y-5">
              {/* Sélecteur projet */}
              <div className="flex flex-wrap gap-2">
                {projetsData.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProjet(p)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      selectedProjet.id === p.id
                        ? "bg-[#0A2342] text-white"
                        : "bg-white border border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
                    }`}
                  >
                    {p.nom}
                  </button>
                ))}
              </div>

              {/* Detail projet sélectionné */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: t("promo.perf.overview.visits"), value: selectedProjet.visites.toLocaleString("fr"), icon: "ri-eye-line", color: "text-[#0A2342]" },
                  { label: t("promo.perf.overview.reservations"), value: selectedProjet.reservations, icon: "ri-calendar-check-line", color: "text-[#C9A227]" },
                  { label: t("promo.perf.overview.sales"), value: selectedProjet.ventes, icon: "ri-check-double-line", color: "text-emerald-600" },
                  { label: t("promo.perf.kpi.delay"), value: `${selectedProjet.delaiMoyen}j`, icon: "ri-timer-line", color: "text-orange-500" },
                ].map((s) => (
                  <div key={s.label} className="bg-[#F5F4F0] rounded-xl p-4 text-center">
                    <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2">
                      <i className={`${s.icon} text-xl ${s.color}`} />
                    </div>
                    <p className="text-2xl font-bold text-[#0A2342]">{s.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Graphique visites vs réservations par mois */}
              <div className="bg-[#F5F4F0] rounded-xl p-5">
                <h4 className="text-sm font-bold text-[#0A2342] mb-4">{t("promo.perf.projets.monthlyEvolution")} — {selectedProjet.nom}</h4>
                <div className="flex items-end gap-3 h-36">
                  {selectedProjet.mois.map((m, i) => {
                    const maxV = Math.max(...selectedProjet.visitesParMois);
                    const vH = (selectedProjet.visitesParMois[i] / maxV) * 100;
                    const rH = (selectedProjet.reservationsParMois[i] / maxV) * 100;
                    return (
                      <div key={m} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full flex items-end justify-center gap-0.5 h-24">
                          <div className="w-[45%] bg-[#0A2342]/20 rounded-t" style={{ height: `${vH}%` }} title={`${selectedProjet.visitesParMois[i]} visites`} />
                          <div className="w-[45%] bg-[#C9A227] rounded-t" style={{ height: `${rH}%` }} title={`${selectedProjet.reservationsParMois[i]} rés.`} />
                        </div>
                        <p className="text-[10px] text-gray-400">{m}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-5 mt-3 justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-[#0A2342]/20" />
                    <span className="text-xs text-gray-500">{t("promo.perf.overview.visits")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-[#C9A227]" />
                    <span className="text-xs text-gray-500">{t("promo.perf.overview.reservations")}</span>
                  </div>
                </div>
              </div>

              {/* Infos dispo */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h4 className="text-sm font-bold text-[#0A2342] mb-3">{t("promo.perf.projets.availability")}</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-emerald-600">{selectedProjet.dispo}</p>
                    <p className="text-xs text-gray-400">{t("promo.perf.projets.available")}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#C9A227]">{selectedProjet.reservations}</p>
                    <p className="text-xs text-gray-400">{t("promo.perf.projets.reserved")}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#0A2342]">{selectedProjet.ventes}</p>
                    <p className="text-xs text-gray-400">{t("promo.perf.projets.sold")}</p>
                  </div>
                </div>
                <div className="mt-3 h-3 bg-gray-100 rounded-full overflow-hidden flex gap-px">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${(selectedProjet.dispo / selectedProjet.total) * 100}%` }} />
                  <div className="bg-[#C9A227] h-full transition-all" style={{ width: `${(selectedProjet.reservations / selectedProjet.total) * 100}%` }} />
                  <div className="bg-[#0A2342] h-full transition-all" style={{ width: `${(selectedProjet.ventes / selectedProjet.total) * 100}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>{t("promo.perf.projets.total")}: {selectedProjet.total} {t("promo.perf.projets.biens")}</span>
                  <span>{t("promo.perf.projets.progress")}: {selectedProjet.avancement}%</span>
                </div>
              </div>
            </div>
          )}

          {/* === ENTONNOIR === */}
          {activeTab === "funnel" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-[#0A2342] mb-1">{t("promo.perf.funnel.title")}</h3>
                <p className="text-xs text-gray-400 mb-5">{t("promo.perf.funnel.subtitle")}</p>
                <div className="space-y-3">
                  {[
                    { label: t("promo.perf.funnel.views"), value: totalVisites * 4, pct: 100, color: "bg-[#0A2342]", desc: t("promo.perf.funnel.viewsDesc") },
                    { label: t("promo.perf.funnel.qualified"), value: totalVisites, pct: 25, color: "bg-[#C9A227]", desc: t("promo.perf.funnel.qualifiedDesc") },
                    { label: t("promo.perf.funnel.contacts"), value: Math.round(totalVisites * 0.38), pct: 9.5, color: "bg-orange-400", desc: t("promo.perf.funnel.contactsDesc") },
                    { label: t("promo.perf.funnel.reservations"), value: totalRes, pct: parseFloat(tauxConversion), color: "bg-emerald-500", desc: t("promo.perf.funnel.reservationsDesc") },
                    { label: t("promo.perf.funnel.sales"), value: totalVentes, pct: ((totalVentes / totalVisites) * 100), color: "bg-emerald-700", desc: t("promo.perf.funnel.salesDesc") },
                  ].map((step, i, arr) => {
                    const dropPct = i > 0 ? (100 - (step.pct / arr[i - 1].pct) * 100).toFixed(0) : null;
                    return (
                      <div key={step.label} className="relative">
                        {dropPct && (
                          <div className="flex items-center gap-2 mb-1 pl-2">
                            <i className="ri-arrow-down-line text-gray-300 text-xs" />
                            <span className="text-[10px] text-red-400 font-semibold">-{dropPct}% {t("promo.perf.funnel.atStep")}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-4">
                          <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-bold text-gray-500">{i + 1}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-semibold text-[#0A2342]">{step.label}</span>
                              <div className="flex items-center gap-3">
                                <span className="text-xs text-gray-400">{step.desc}</span>
                                <span className="text-sm font-bold text-[#0A2342] w-12 text-right">{step.value.toLocaleString("fr")}</span>
                                <span className="text-xs font-bold text-gray-500 w-12 text-right">{step.pct.toFixed(1)}%</span>
                              </div>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full ${step.color} rounded-full transition-all duration-700`} style={{ width: `${step.pct}%` }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Délais */}
              <div className="bg-[#F5F4F0] rounded-xl p-5">
                <h4 className="text-sm font-bold text-[#0A2342] mb-4">{t("promo.perf.funnel.delayByProject")}</h4>
                <div className="space-y-3">
                  {[...projetsData].sort((a, b) => a.delaiMoyen - b.delaiMoyen).map((p) => (
                    <div key={p.id} className="flex items-center gap-4">
                      <span className="text-xs text-gray-500 w-40 truncate shrink-0">{p.nom}</span>
                      <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(p.delaiMoyen / 30) * 100}%`, background: p.delaiMoyen <= 12 ? "#10b981" : p.delaiMoyen <= 20 ? "#C9A227" : "#ef4444" }} />
                      </div>
                      <span className="text-xs font-bold text-[#0A2342] w-12 text-right shrink-0">{p.delaiMoyen}j</span>
                      <span className={`text-xs font-semibold w-16 text-right shrink-0 ${p.delaiMoyen <= 12 ? "text-emerald-600" : p.delaiMoyen <= 20 ? "text-[#C9A227]" : "text-red-500"}`}>
                        {p.delaiMoyen <= 12 ? t("promo.perf.funnel.fast") : p.delaiMoyen <= 20 ? t("promo.perf.funnel.medium") : t("promo.perf.funnel.slow")}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-3">{t("promo.perf.funnel.delayNote")}</p>
              </div>
            </div>
          )}

          {/* === ACTIVITÉ RÉCENTE === */}
          {activeTab === "actus" && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#0A2342] mb-2">{t("promo.perf.actus.title")}</h3>
              {evenements.map((ev, i) => {
                const s = EVENT_STYLE[ev.type] ?? EVENT_STYLE.visite;
                return (
                  <div key={i} className="flex items-start gap-4 p-4 bg-[#F5F4F0] rounded-xl">
                    <div className={`w-9 h-9 flex items-center justify-center rounded-lg shrink-0 ${s.bg}`}>
                      <i className={`${s.icon} text-base ${s.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#0A2342]">{ev.texte}</p>
                      {ev.montant && <p className="text-xs font-bold text-[#C9A227] mt-0.5">{ev.montant}</p>}
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{ev.date}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
