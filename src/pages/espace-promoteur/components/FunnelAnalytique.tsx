import { useState } from "react";

type Period = "7j" | "30j" | "90j";
type ViewMode = "funnel" | "heatmap" | "tendances";

const FUNNEL_DATA: Record<Period, { vues: number; contacts: number; visites: number; reservations: number; signatures: number }> = {
  "7j":  { vues: 1840, contacts: 312, visites: 98, reservations: 34, signatures: 12 },
  "30j": { vues: 7420, contacts: 1180, visites: 387, reservations: 142, signatures: 51 },
  "90j": { vues: 21600, contacts: 3540, visites: 1124, reservations: 418, signatures: 157 },
};

const HEATMAP_BIENS = [
  { ref: "JAS-DUP-701", nom: "Duplex T7 Étage 7", type: "Duplex", superficie: 210, prix: 65000000, vues: 892, contacts: 87, dispo: "Disponible" },
  { ref: "JAS-F4-301", nom: "F4 Étage 3", type: "F4", superficie: 135, prix: 36000000, vues: 743, contacts: 64, dispo: "Disponible" },
  { ref: "TC-DUP-901", nom: "Duplex Penthouse Constantine", type: "Duplex", superficie: 240, prix: 90000000, vues: 698, contacts: 58, dispo: "Disponible" },
  { ref: "ABY-F4-401", nom: "F4 Vue mer Annaba", type: "F4", superficie: 128, prix: 38000000, vues: 612, contacts: 51, dispo: "Disponible" },
  { ref: "JAS-F3-201", nom: "F3 Étage 2", type: "F3", superficie: 105, prix: 28000000, vues: 589, contacts: 48, dispo: "Disponible" },
  { ref: "ELA-F4-301", nom: "F4 Oran Bir El Djir", type: "F4", superficie: 108, prix: 22000000, vues: 534, contacts: 42, dispo: "Réservé" },
  { ref: "TBS-LOC-1201", nom: "Local Étage 12 Sétif", type: "Local", superficie: 200, prix: 55000000, vues: 487, contacts: 38, dispo: "Disponible" },
  { ref: "JAS-F2-101", nom: "F2 Étage 1", type: "F2", superficie: 78, prix: 22000000, vues: 431, contacts: 35, dispo: "Disponible" },
  { ref: "TC-F4-501", nom: "F4 Constantine Étage 5", type: "F4", superficie: 148, prix: 45000000, vues: 398, contacts: 29, dispo: "Disponible" },
  { ref: "ELA-F3-201", nom: "F3 Oran Étage 2", type: "F3", superficie: 88, prix: 16500000, vues: 356, contacts: 26, dispo: "Disponible" },
];

const TENDANCES_DATA = [
  { label: "Jan", vues: 4200, contacts: 680, reservations: 38 },
  { label: "Fév", vues: 5100, contacts: 820, reservations: 47 },
  { label: "Mar", vues: 6800, contacts: 1100, reservations: 62 },
  { label: "Avr", vues: 7420, contacts: 1180, reservations: 51 },
  { label: "Mai", vues: 8900, contacts: 1420, reservations: 78 },
  { label: "Juin", vues: 9600, contacts: 1540, reservations: 88 },
];

function formatNombre(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return n.toString();
}

function getHeatColor(vues: number, max: number): string {
  const ratio = vues / max;
  if (ratio >= 0.8) return "bg-red-500";
  if (ratio >= 0.6) return "bg-orange-400";
  if (ratio >= 0.4) return "bg-[#C9A227]";
  if (ratio >= 0.2) return "bg-yellow-200";
  return "bg-gray-100";
}

function getHeatTextColor(vues: number, max: number): string {
  const ratio = vues / max;
  if (ratio >= 0.4) return "text-white";
  return "text-gray-700";
}

export default function FunnelAnalytique() {
  const [period, setPeriod] = useState<Period>("30j");
  const [view, setView] = useState<ViewMode>("funnel");
  const [heatSort, setHeatSort] = useState<"vues" | "contacts">("vues");

  const data = FUNNEL_DATA[period];
  const maxVues = HEATMAP_BIENS[0].vues;

  const funnelSteps = [
    { label: "Vues", value: data.vues, icon: "ri-eye-line", color: "bg-[#0A2342]", pct: 100 },
    { label: "Contacts", value: data.contacts, icon: "ri-phone-line", color: "bg-[#1d4380]", pct: Math.round((data.contacts / data.vues) * 100) },
    { label: "Visites", value: data.visites, icon: "ri-calendar-check-line", color: "bg-[#2e5d8a]", pct: Math.round((data.visites / data.vues) * 100) },
    { label: "Réservations", value: data.reservations, icon: "ri-file-text-line", color: "bg-[#C9A227]", pct: Math.round((data.reservations / data.vues) * 100) },
    { label: "Signatures", value: data.signatures, icon: "ri-pen-nib-line", color: "bg-green-500", pct: Math.round((data.signatures / data.vues) * 100) },
  ];

  const sortedBiens = [...HEATMAP_BIENS].sort((a, b) => b[heatSort] - a[heatSort]);
  const maxTend = Math.max(...TENDANCES_DATA.map((d) => d.vues));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Tableau de bord analytique
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">Performance commerciale et comportement des acquéreurs</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Period */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            {(["7j", "30j", "90j"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-all cursor-pointer whitespace-nowrap ${period === p ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-[#0A2342]"}`}
              >
                {p === "7j" ? "7 jours" : p === "30j" ? "30 jours" : "90 jours"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPIs rapides */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {funnelSteps.map((step) => (
          <div key={step.label} className="bg-white rounded-xl border border-gray-100 p-4 text-center">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 mx-auto mb-2">
              <i className={`${step.icon} text-[#0A2342] text-sm`} />
            </div>
            <p className="text-xl font-bold text-[#0A2342]">{formatNombre(step.value)}</p>
            <p className="text-xs text-gray-400 mt-0.5">{step.label}</p>
            {step.pct < 100 && (
              <p className="text-xs font-semibold text-[#C9A227] mt-1">{step.pct}% de conv.</p>
            )}
          </div>
        ))}
      </div>

      {/* View toggle */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex border-b border-gray-100">
          {([
            { key: "funnel", label: "Funnel de conversion", icon: "ri-filter-3-line" },
            { key: "heatmap", label: "Heatmap biens", icon: "ri-fire-line" },
            { key: "tendances", label: "Tendances", icon: "ri-line-chart-line" },
          ] as { key: ViewMode; label: string; icon: string }[]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setView(tab.key)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap border-b-2 ${view === tab.key ? "text-[#C9A227] border-[#C9A227] bg-[#C9A227]/5" : "text-gray-400 border-transparent hover:text-[#0A2342]"}`}
            >
              <i className={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* FUNNEL */}
          {view === "funnel" && (
            <div className="space-y-3">
              <p className="text-xs text-gray-400 mb-4">Suivi du parcours acquéreur de la découverte à la signature</p>
              {funnelSteps.map((step, idx) => {
                const convNext = idx < funnelSteps.length - 1
                  ? Math.round((funnelSteps[idx + 1].value / step.value) * 100)
                  : null;

                return (
                  <div key={step.label}>
                    <div className="flex items-center gap-3 mb-1.5">
                      <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${step.color} shrink-0`}>
                        <i className={`${step.icon} text-white text-sm`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-[#0A2342]">{step.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#0A2342]">{step.value.toLocaleString("fr-DZ")}</span>
                            <span className="text-xs text-gray-400">{step.pct}%</span>
                          </div>
                        </div>
                        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-2.5 rounded-full transition-all duration-700 ${step.color}`}
                            style={{ width: `${step.pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {convNext !== null && (
                      <div className="flex items-center gap-2 ml-11 mb-1">
                        <div className="h-4 w-px bg-gray-200 ml-3" />
                        <span className="text-xs text-gray-400">
                          Taux de conversion →{" "}
                          <span className={`font-bold ${convNext >= 30 ? "text-green-600" : convNext >= 15 ? "text-[#C9A227]" : "text-red-500"}`}>
                            {convNext}%
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Insights */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                  <div className="flex items-center gap-2 mb-1">
                    <i className="ri-arrow-up-line text-green-600" />
                    <span className="text-xs font-bold text-green-700">Point fort</span>
                  </div>
                  <p className="text-xs text-green-700">Taux de contact élevé : <strong>{Math.round((data.contacts / data.vues) * 100)}%</strong> des visiteurs prennent contact</p>
                </div>
                <div className="bg-[#C9A227]/5 rounded-xl p-4 border border-[#C9A227]/20">
                  <div className="flex items-center gap-2 mb-1">
                    <i className="ri-information-line text-[#C9A227]" />
                    <span className="text-xs font-bold text-[#C9A227]">À améliorer</span>
                  </div>
                  <p className="text-xs text-gray-600">Conversion visites → réservations : <strong>{Math.round((data.reservations / data.visites) * 100)}%</strong></p>
                </div>
                <div className="bg-[#0A2342]/5 rounded-xl p-4 border border-[#0A2342]/10">
                  <div className="flex items-center gap-2 mb-1">
                    <i className="ri-trophy-line text-[#0A2342]" />
                    <span className="text-xs font-bold text-[#0A2342]">Performance</span>
                  </div>
                  <p className="text-xs text-gray-600">Taux global : <strong>{Math.round((data.signatures / data.vues) * 100 * 10) / 10}%</strong> vues → signatures</p>
                </div>
              </div>
            </div>
          )}

          {/* HEATMAP */}
          {view === "heatmap" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-gray-400">Classement des biens par consultation et intérêt acquéreur</p>
                <div className="flex items-center bg-gray-100 rounded-lg p-1">
                  {(["vues", "contacts"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setHeatSort(s)}
                      className={`px-3 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer ${heatSort === s ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-[#0A2342]"}`}
                    >
                      {s === "vues" ? "Vues" : "Contacts"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-400">Intensité :</span>
                {[
                  { color: "bg-gray-100", label: "Faible" },
                  { color: "bg-yellow-200", label: "" },
                  { color: "bg-[#C9A227]", label: "" },
                  { color: "bg-orange-400", label: "" },
                  { color: "bg-red-500", label: "Élevée" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className={`w-4 h-4 rounded ${item.color}`} />
                    {item.label && <span className="text-xs text-gray-400">{item.label}</span>}
                  </div>
                ))}
              </div>

              {/* Heatmap grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {sortedBiens.map((bien) => {
                  const colorClass = getHeatColor(bien[heatSort], heatSort === "vues" ? maxVues : sortedBiens[0].contacts);
                  const textClass = getHeatTextColor(bien[heatSort], heatSort === "vues" ? maxVues : sortedBiens[0].contacts);

                  return (
                    <div key={bien.ref} className={`${colorClass} ${textClass} rounded-xl p-3 transition-all hover:scale-105 cursor-default`}>
                      <p className="text-xs font-bold truncate">{bien.nom}</p>
                      <p className="text-xs opacity-70 mt-0.5">{bien.ref}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div>
                          <p className="text-lg font-bold leading-none">{bien[heatSort]}</p>
                          <p className="text-xs opacity-70">{heatSort}</p>
                        </div>
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${bien.dispo === "Disponible" ? "bg-white/30" : "bg-black/10"}`}>
                          {bien.dispo === "Disponible" ? "Dispo" : "Rés."}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Top 3 détail */}
              <div className="mt-2 space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Top 3 biens les plus consultés</p>
                {sortedBiens.slice(0, 3).map((bien, idx) => (
                  <div key={bien.ref} className="flex items-center gap-3 bg-[#F8F8F8] rounded-xl p-3">
                    <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold shrink-0 ${idx === 0 ? "bg-[#C9A227] text-white" : idx === 1 ? "bg-gray-400 text-white" : "bg-amber-600 text-white"}`}>
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0A2342] truncate">{bien.nom}</p>
                      <p className="text-xs text-gray-400">{bien.ref} · {bien.type} · {(bien.prix / 1000000).toFixed(1)}M DA</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#0A2342]">{bien.vues}</p>
                      <p className="text-xs text-gray-400">{bien.contacts} contacts</p>
                    </div>
                    <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden shrink-0">
                      <div
                        className="h-1.5 bg-[#C9A227] rounded-full"
                        style={{ width: `${(bien.vues / maxVues) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TENDANCES */}
          {view === "tendances" && (
            <div className="space-y-4">
              <p className="text-xs text-gray-400">Évolution mensuelle des indicateurs clés — Jan à Juin 2026</p>

              {/* Graphique barres */}
              <div className="bg-[#F8F8F8] rounded-xl p-4">
                <div className="flex items-end justify-between gap-2 h-48">
                  {TENDANCES_DATA.map((d) => (
                    <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                      {/* Vues bar */}
                      <div className="w-full flex flex-col justify-end h-36 gap-0.5">
                        <div
                          className="w-full bg-[#0A2342]/20 rounded-t-sm"
                          style={{ height: `${(d.vues / maxTend) * 100}%` }}
                          title={`Vues : ${d.vues}`}
                        />
                      </div>
                      <div
                        className="w-full bg-[#C9A227] rounded-sm"
                        style={{ height: `${(d.contacts / maxTend) * 36}%`, minHeight: "4px" }}
                        title={`Contacts : ${d.contacts}`}
                      />
                      <div
                        className="w-full bg-green-500 rounded-sm"
                        style={{ height: `${(d.reservations / maxTend) * 36}%`, minHeight: "2px" }}
                        title={`Réservations : ${d.reservations}`}
                      />
                      <span className="text-xs text-gray-500 font-medium">{d.label}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 mt-3 flex-wrap">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#0A2342]/20" /><span className="text-xs text-gray-500">Vues</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#C9A227]" /><span className="text-xs text-gray-500">Contacts</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-green-500" /><span className="text-xs text-gray-500">Réservations</span></div>
                </div>
              </div>

              {/* Stats mensuelles */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Mois</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Vues</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Contacts</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Rés.</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Conv. %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {TENDANCES_DATA.map((d) => {
                      const conv = Math.round((d.reservations / d.vues) * 100 * 10) / 10;
                      return (
                        <tr key={d.label} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-[#0A2342]">{d.label}</td>
                          <td className="py-2.5 px-3 text-right text-gray-600">{d.vues.toLocaleString("fr-DZ")}</td>
                          <td className="py-2.5 px-3 text-right text-gray-600">{d.contacts.toLocaleString("fr-DZ")}</td>
                          <td className="py-2.5 px-3 text-right font-semibold text-[#C9A227]">{d.reservations}</td>
                          <td className="py-2.5 px-3 text-right">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${conv >= 1 ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>{conv}%</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
