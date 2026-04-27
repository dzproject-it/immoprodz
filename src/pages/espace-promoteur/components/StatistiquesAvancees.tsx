import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { reservations, visitesStats } from "@/mocks/dashboard";
import { projets } from "@/mocks/projets";

function formatDZD(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} Mrd DA`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

/* ─── Export helpers ─────────────────────────────────────────────────── */
function exportCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportReservationsCSV() {
  exportCSV(
    "reservations_immotec.csv",
    ["ID", "Client", "Téléphone", "Projet", "Bien", "Date", "Statut", "Montant (DA)"],
    reservations.map((r) => [r.id, r.client, r.telephone, r.projet, r.bien, r.date, r.statut, r.montant.toString()])
  );
}

function exportProjetsCSV() {
  exportCSV(
    "projets_immotec.csv",
    ["ID", "Nom", "Wilaya", "Commune", "Type", "Gamme", "Avancement (%)", "Prix min (DA)", "Prix max (DA)", "Livraison"],
    projets.map((p) => [p.id, p.nom, p.wilaya, p.commune, p.type, p.gamme, p.avancement.toString(), p.prixMin.toString(), p.prixMax.toString(), p.datelivraison])
  );
}

function exportVisitesCSV() {
  exportCSV(
    "visites_immotec.csv",
    ["Mois", "Visites"],
    visitesStats.map((v) => [v.mois, v.visites.toString()])
  );
}

/* ─── Bar chart visites ──────────────────────────────────────────────── */
function BarVisites() {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...visitesStats.map((v) => v.visites));
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Visites mensuelles — Histogramme
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">6 derniers mois</p>
        </div>
        <button
          onClick={exportVisitesCSV}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#C9A227] border border-[#C9A227]/30 bg-[#C9A227]/5 px-3 py-1.5 rounded-lg hover:bg-[#C9A227]/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-download-2-line" />
          Export CSV
        </button>
      </div>
      <div className="flex items-end gap-3 h-40">
        {visitesStats.map((v, i) => {
          const pct = (v.visites / max) * 100;
          return (
            <div
              key={v.mois}
              className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {hovered === i && (
                <span className="text-xs font-bold text-[#0A2342] bg-[#C9A227]/10 px-2 py-0.5 rounded-md">
                  {v.visites}
                </span>
              )}
              <div className="w-full flex items-end justify-center" style={{ height: 120 }}>
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    background: hovered === i ? "#C9A227" : "linear-gradient(to top, #0A2342, #1a3d6e)",
                    minHeight: 6,
                  }}
                />
              </div>
              <span className="text-xs text-gray-400">{v.mois}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Revenue par projet ─────────────────────────────────────────────── */
function RevenueParProjet() {
  const data = projets.map((p) => {
    const total = p.biens.reduce((acc, b) => acc + b.prix, 0);
    const vendu = p.biens.filter((b) => b.disponibilite === "Vendu").reduce((acc, b) => acc + b.prix, 0);
    const reserve = p.biens.filter((b) => b.disponibilite === "Réservé").reduce((acc, b) => acc + b.prix, 0);
    return { nom: p.nom.replace("Résidence ", "").replace("Lotissement ", "").replace("Tour ", ""), total, vendu, reserve };
  });
  const maxTotal = Math.max(...data.map((d) => d.total));

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Potentiel de revenus par projet
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Valeur totale des biens</p>
        </div>
        <button
          onClick={exportProjetsCSV}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#C9A227] border border-[#C9A227]/30 bg-[#C9A227]/5 px-3 py-1.5 rounded-lg hover:bg-[#C9A227]/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-download-2-line" />
          Export CSV
        </button>
      </div>
      <div className="space-y-4">
        {data.map((d) => (
          <div key={d.nom}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-[#0A2342] truncate max-w-[180px]">{d.nom}</span>
              <span className="text-xs font-bold text-[#0A2342]">{formatDZD(d.total)}</span>
            </div>
            <div className="relative h-5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-[#0A2342]/15"
                style={{ width: `${(d.total / maxTotal) * 100}%` }}
              />
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-[#10B981]"
                style={{ width: `${(d.vendu / maxTotal) * 100}%` }}
              />
              <div
                className="absolute top-0 h-full rounded-full bg-[#C9A227]"
                style={{ left: `${(d.vendu / maxTotal) * 100}%`, width: `${(d.reserve / maxTotal) * 100}%` }}
              />
            </div>
            <div className="flex items-center gap-4 mt-1">
              <span className="text-xs text-gray-400">Vendu : <span className="text-emerald-600 font-semibold">{formatDZD(d.vendu)}</span></span>
              <span className="text-xs text-gray-400">Réservé : <span className="text-[#C9A227] font-semibold">{formatDZD(d.reserve)}</span></span>
            </div>
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-5 mt-5 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-emerald-500" /><span className="text-xs text-gray-500">Vendu</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#C9A227]" /><span className="text-xs text-gray-500">Réservé</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-gray-200" /><span className="text-xs text-gray-500">Disponible</span></div>
      </div>
    </div>
  );
}

/* ─── Table réservations exportable ─────────────────────────────────── */
function TableReservations() {
  const [filter, setFilter] = useState<"Tous" | "En attente" | "Confirmée" | "Annulée">("Tous");
  const filtered = filter === "Tous" ? reservations : reservations.filter((r) => r.statut === filter);
  const total = filtered.reduce((acc, r) => acc + r.montant, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100">
        <div>
          <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Tableau des réservations
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{filtered.length} réservation(s) · Total : <span className="font-bold text-[#0A2342]">{formatDZD(total)}</span></p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(["Tous", "En attente", "Confirmée", "Annulée"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === s
                  ? "bg-[#0A2342] text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
          <button
            onClick={exportReservationsCSV}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#C9A227] border border-[#C9A227]/30 bg-[#C9A227]/5 px-3 py-1.5 rounded-lg hover:bg-[#C9A227]/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-excel-line" />
            Export Excel (CSV)
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#F5F5F5] border-b border-gray-100">
            <tr>
              {["Réf.", "Client", "Projet / Bien", "Date", "Montant", "Statut"].map((h) => (
                <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="py-3 px-4">
                  <span className="text-xs font-mono bg-gray-100 text-[#0A2342] px-2 py-0.5 rounded">{r.id}</span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-[#0A2342]/10 flex items-center justify-center shrink-0">
                      <span className="text-[#0A2342] text-xs font-bold">{r.client.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0A2342] whitespace-nowrap">{r.client}</p>
                      <p className="text-xs text-gray-400">{r.telephone}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <p className="text-sm text-[#0A2342] font-medium truncate max-w-[180px]">{r.projet}</p>
                  <p className="text-xs text-gray-400 truncate max-w-[180px]">{r.bien}</p>
                </td>
                <td className="py-3 px-4 text-sm text-gray-500 whitespace-nowrap">{r.date}</td>
                <td className="py-3 px-4">
                  <span className="text-sm font-bold text-[#0A2342] whitespace-nowrap">{formatDZD(r.montant)}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${
                    r.statut === "Confirmée" ? "bg-emerald-50 text-emerald-700" :
                    r.statut === "En attente" ? "bg-amber-50 text-amber-700" :
                    "bg-red-50 text-red-600"
                  }`}>
                    {r.statut}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-[#0A2342]/[0.03] border-t border-gray-100">
            <tr>
              <td colSpan={4} className="py-3 px-4 text-xs font-semibold text-gray-500">Total ({filtered.length} réservations)</td>
              <td className="py-3 px-4 text-sm font-bold text-[#0A2342]">{formatDZD(total)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

/* ─── KPIs synthèse ──────────────────────────────────────────────────── */
function SyntheseKPIs() {
  const totalBiens = projets.reduce((a, p) => a + p.biens.length, 0);
  const biensDispo = projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Disponible").length, 0);
  const biensReserve = projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Réservé").length, 0);
  const biensVendus = projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Vendu").length, 0);
  const caTotal = projets.reduce((a, p) => a + p.biens.reduce((s, b) => s + b.prix, 0), 0);
  const caVendu = projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Vendu").reduce((s, b) => s + b.prix, 0), 0);

  const cards = [
    { label: "Total biens", value: totalBiens, sub: "dans le parc", icon: "ri-home-4-line", color: "bg-[#0A2342]", dark: true },
    { label: "Disponibles", value: biensDispo, sub: `${Math.round((biensDispo / totalBiens) * 100)}% du parc`, icon: "ri-checkbox-circle-line", color: "bg-emerald-50", iconColor: "text-emerald-600" },
    { label: "Réservés", value: biensReserve, sub: `${Math.round((biensReserve / totalBiens) * 100)}% du parc`, icon: "ri-time-line", color: "bg-amber-50", iconColor: "text-amber-600" },
    { label: "Vendus", value: biensVendus, sub: formatDZD(caVendu), icon: "ri-trophy-line", color: "bg-rose-50", iconColor: "text-rose-500" },
    { label: "Valeur totale parc", value: formatDZD(caTotal), sub: "prix catalogue", icon: "ri-money-dollar-circle-line", color: "bg-[#C9A227]/10", iconColor: "text-[#C9A227]" },
    { label: "CA réalisé", value: formatDZD(caVendu), sub: `${Math.round((caVendu / caTotal) * 100)}% encaissé`, icon: "ri-bar-chart-2-line", color: "bg-indigo-50", iconColor: "text-indigo-500" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-xl p-5 border ${c.dark ? "bg-[#0A2342] border-transparent" : `${c.color} border-gray-100`}`}>
          <div className="flex items-start justify-between mb-3">
            <span className={`text-xs font-medium ${c.dark ? "text-white/60" : "text-gray-500"}`}>{c.label}</span>
            <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${c.dark ? "bg-white/10" : "bg-white"}`}>
              <i className={`${c.icon} ${c.dark ? "text-[#C9A227]" : c.iconColor ?? "text-gray-400"} text-base`} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${c.dark ? "text-white" : "text-[#0A2342]"}`}>{c.value}</p>
          <p className={`text-xs mt-1 ${c.dark ? "text-white/40" : "text-gray-400"}`}>{c.sub}</p>
        </div>
      ))}
    </div>
  );
}

/* ─── Ventes par mois ───────────────────────────────────────────────── */
const VENTES_MOIS = [
  { mois: "Oct", vendus: 2, reserves: 3, ca: 74000000 },
  { mois: "Nov", vendus: 1, reserves: 4, ca: 52000000 },
  { mois: "Déc", vendus: 3, reserves: 2, ca: 98000000 },
  { mois: "Jan", vendus: 4, reserves: 5, ca: 136000000 },
  { mois: "Fév", vendus: 2, reserves: 3, ca: 76000000 },
  { mois: "Mar", vendus: 5, reserves: 4, ca: 162000000 },
  { mois: "Avr", vendus: 3, reserves: 6, ca: 124000000 },
];

function VentesParMois() {
  const [mode, setMode] = useState<"biens" | "ca">("biens");
  const [hovered, setHovered] = useState<number | null>(null);

  const maxBiens = Math.max(...VENTES_MOIS.map((v) => v.vendus + v.reserves));
  const maxCA = Math.max(...VENTES_MOIS.map((v) => v.ca));

  const totalVendus = VENTES_MOIS.reduce((s, v) => s + v.vendus, 0);
  const totalReserves = VENTES_MOIS.reduce((s, v) => s + v.reserves, 0);
  const totalCA = VENTES_MOIS.reduce((s, v) => s + v.ca, 0);

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Ventes & réservations par mois
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">7 derniers mois · {totalVendus} ventes · {totalReserves} réservations</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {(["biens", "ca"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${mode === m ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-[#0A2342]"}`}>
                {m === "biens" ? "Biens" : "CA (DA)"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-[#0A2342]/5 rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-[#0A2342]">{totalVendus}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Biens vendus</p>
        </div>
        <div className="bg-amber-50 rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-amber-600">{totalReserves}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Réservés</p>
        </div>
        <div className="bg-[#C9A227]/10 rounded-xl p-3 text-center">
          <p className="text-sm font-bold text-[#C9A227]">{formatDZD(totalCA)}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">CA total</p>
        </div>
      </div>

      {/* Graphique */}
      <div className="flex items-end gap-3 h-44">
        {VENTES_MOIS.map((v, i) => {
          const max = mode === "biens" ? maxBiens : maxCA;
          const val = mode === "biens" ? v.vendus + v.reserves : v.ca;
          const valVendus = mode === "biens" ? v.vendus : v.ca * 0.6;
          const pctTotal = (val / max) * 100;
          const pctVendus = (valVendus / val) * 100;

          return (
            <div
              key={v.mois}
              className="flex-1 flex flex-col items-center gap-1 cursor-pointer"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {hovered === i && (
                <div className="absolute -translate-y-full bg-[#0A2342] text-white text-[10px] font-bold px-2 py-1 rounded-md whitespace-nowrap z-10">
                  {mode === "biens" ? `${v.vendus}V + ${v.reserves}R` : formatDZD(v.ca)}
                </div>
              )}
              <div className="relative w-full flex items-end justify-center" style={{ height: 128 }}>
                {/* Base bar (total) */}
                <div
                  className="w-full rounded-t-md overflow-hidden transition-all duration-300 relative"
                  style={{ height: `${Math.max(pctTotal, 4)}%`, background: hovered === i ? "#e5e7eb" : "#f3f4f6", minHeight: 4 }}
                >
                  {/* Vendus portion */}
                  <div
                    className="absolute bottom-0 w-full rounded-t-md transition-all duration-500"
                    style={{ height: `${pctVendus}%`, background: hovered === i ? "#0A2342" : "linear-gradient(to top, #0A2342, #1a3d6e)" }}
                  />
                </div>
              </div>
              <span className="text-[10px] text-gray-400">{v.mois}</span>
            </div>
          );
        })}
      </div>

      {/* Légende */}
      <div className="flex items-center gap-5 mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#0A2342]" /><span className="text-xs text-gray-500">Vendus</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-gray-200" /><span className="text-xs text-gray-500">Réservés</span></div>
      </div>
    </div>
  );
}

/* ─── Évolution prix moyen ───────────────────────────────────────────── */
const PRIX_EVOL = [
  { mois: "Oct", prix: 235000 },
  { mois: "Nov", prix: 241000 },
  { mois: "Déc", prix: 238000 },
  { mois: "Jan", prix: 248000 },
  { mois: "Fév", prix: 256000 },
  { mois: "Mar", prix: 263000 },
  { mois: "Avr", prix: 271000 },
];

function EvolutionPrix() {
  const min = Math.min(...PRIX_EVOL.map((p) => p.prix));
  const max = Math.max(...PRIX_EVOL.map((p) => p.prix));
  const range = max - min || 1;
  const W = 100 / (PRIX_EVOL.length - 1);

  const points = PRIX_EVOL.map((p, i) => {
    const x = i * W;
    const y = 100 - ((p.prix - min) / range) * 80 - 10;
    return `${x},${y}`;
  }).join(" ");

  const areaPoints = `0,100 ${points} 100,100`;

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="mb-4">
        <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>Évolution du prix moyen/m²</h3>
        <p className="text-xs text-gray-400 mt-0.5">
          <span className="text-emerald-600 font-bold">+{Math.round(((PRIX_EVOL[PRIX_EVOL.length - 1].prix - PRIX_EVOL[0].prix) / PRIX_EVOL[0].prix) * 100)}%</span> sur 7 mois
        </p>
      </div>
      <div className="relative" style={{ height: 120 }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A227" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={areaPoints} fill="url(#grad)" />
          <polyline points={points} fill="none" stroke="#C9A227" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {PRIX_EVOL.map((p, i) => (
            <circle key={p.mois} cx={i * W} cy={100 - ((p.prix - min) / range) * 80 - 10} r="2.5" fill="#C9A227" stroke="white" strokeWidth="1" />
          ))}
        </svg>
      </div>
      <div className="flex justify-between mt-2">
        {PRIX_EVOL.map((p) => (
          <span key={p.mois} className="text-[9px] text-gray-400">{p.mois}</span>
        ))}
      </div>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <span className="text-xs text-gray-400">Actuel</span>
        <span className="text-sm font-bold text-[#0A2342]">{PRIX_EVOL[PRIX_EVOL.length - 1].prix.toLocaleString("fr-DZ")} DA/m²</span>
      </div>
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────────── */
export default function StatistiquesAvancees() {
  const { t } = useTranslation();

  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.stats.title")}
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">{t("promo.stats.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-white border border-gray-100 px-3 py-2 rounded-lg">
            <i className="ri-calendar-line text-[#C9A227]" />
            <span>{t("promo.stats.period")}</span>
          </div>
        </div>
      </div>

      {/* Synthèse KPIs */}
      <div className="reveal delay-100"><SyntheseKPIs /></div>

      {/* Ventes par mois + évolution prix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 reveal delay-200">
        <div className="lg:col-span-2">
          <VentesParMois />
        </div>
        <EvolutionPrix />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 reveal delay-300">
        <BarVisites />
        <RevenueParProjet />
      </div>

      {/* Table réservations */}
      <div className="reveal delay-400"><TableReservations /></div>
    </div>
  );
}
