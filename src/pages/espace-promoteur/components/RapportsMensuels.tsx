import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { reservations, messages, visitesStats } from "@/mocks/dashboard";
import { projets } from "@/mocks/projets";

const MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

function formatDZD(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} Mrd DA`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

interface RapportData {
  mois: string;
  annee: number;
  reservationsTotal: number;
  reservationsConfirmees: number;
  reservationsAnnulees: number;
  reservationsAttente: number;
  messagesTotal: number;
  messagesLus: number;
  visites: number;
  ca: number;
  biensVendus: number;
  tauxConversion: number;
  projetsActifs: number;
  highlights: string[];
  alertes: string[];
}

function generateRapport(moisIndex: number, annee: number): RapportData {
  // Simulated variation per month
  const seed = moisIndex + annee;
  const r = (base: number, variance: number) => Math.max(0, Math.round(base + ((seed * 17) % variance) - variance / 2));

  const reservationsTotal = r(8, 4);
  const confirmees = r(3, 2);
  const annulees = r(1, 1);
  const attente = reservationsTotal - confirmees - annulees;
  const visites = visitesStats[moisIndex % visitesStats.length]?.visites ?? r(900, 300);
  const ca = confirmees * r(25000000, 15000000);
  const biensVendus = r(3, 2);
  const msgs = r(6, 3);

  const highlights: string[] = [];
  if (confirmees >= 3) highlights.push(`${confirmees} réservations confirmées ce mois`);
  if (biensVendus > 0) highlights.push(`${biensVendus} bien(s) vendu(s) — ${formatDZD(ca)} encaissé`);
  if (visites > 1000) highlights.push(`Record de visites : ${visites.toLocaleString("fr-DZ")} profil consulté`);
  if (msgs > 5) highlights.push(`${msgs} messages reçus — forte demande client`);
  if (highlights.length === 0) highlights.push("Activité stable, aucun incident majeur");

  const alertes: string[] = [];
  if (annulees > 0) alertes.push(`${annulees} réservation(s) annulée(s) — suivi recommandé`);
  if (attente > 3) alertes.push(`${attente} réservations en attente à traiter en priorité`);
  if (visites < 800) alertes.push("Baisse de visibilité — envisager une campagne promotionnelle");

  return {
    mois: MOIS[moisIndex],
    annee,
    reservationsTotal,
    reservationsConfirmees: confirmees,
    reservationsAnnulees: annulees,
    reservationsAttente: Math.max(0, attente),
    messagesTotal: msgs,
    messagesLus: Math.max(0, msgs - r(2, 2)),
    visites,
    ca,
    biensVendus,
    tauxConversion: visites > 0 ? parseFloat(((reservationsTotal / visites) * 100).toFixed(2)) : 0,
    projetsActifs: projets.filter((p) => p.avancement < 100).length,
    highlights,
    alertes,
  };
}

function exportRapportCSV(rapport: RapportData) {
  const rows = [
    ["Indicateur", "Valeur"],
    ["Mois", `${rapport.mois} ${rapport.annee}`],
    ["Réservations total", rapport.reservationsTotal],
    ["Confirmées", rapport.reservationsConfirmees],
    ["En attente", rapport.reservationsAttente],
    ["Annulées", rapport.reservationsAnnulees],
    ["Messages reçus", rapport.messagesTotal],
    ["Visites profil", rapport.visites],
    ["CA potentiel (DA)", rapport.ca],
    ["Biens vendus", rapport.biensVendus],
    ["Taux conversion (%)", rapport.tauxConversion],
    ["Projets actifs", rapport.projetsActifs],
  ];
  const csv = "data:text/csv;charset=utf-8," + rows.map((r) => r.join(";")).join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csv));
  link.setAttribute("download", `rapport_${rapport.mois}_${rapport.annee}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportRapportPDF(rapport: RapportData, trendRapports: RapportData[]) {
  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return;

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Rapport ${rapport.mois} ${rapport.annee} — ImmoPromDZ</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Poppins', sans-serif; background: #fff; color: #0A2342; font-size: 13px; }
    .page { max-width: 800px; margin: 0 auto; padding: 40px; }
    /* Header */
    .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 24px; border-bottom: 3px solid #C9A227; margin-bottom: 28px; }
    .header-left h1 { font-size: 22px; font-weight: 800; color: #0A2342; }
    .header-left p { font-size: 12px; color: #888; margin-top: 4px; }
    .header-badge { background: #0A2342; color: #C9A227; padding: 8px 18px; border-radius: 12px; font-weight: 700; font-size: 14px; }
    /* KPI grid */
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 28px; }
    .kpi-card { border-radius: 12px; padding: 16px; }
    .kpi-card.dark { background: #0A2342; color: white; }
    .kpi-card.light { background: #F5F5F5; }
    .kpi-label { font-size: 10px; font-weight: 600; opacity: 0.6; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
    .kpi-value { font-size: 20px; font-weight: 800; }
    .kpi-sub { font-size: 10px; opacity: 0.5; margin-top: 3px; }
    /* Section */
    .section { margin-bottom: 24px; }
    .section-title { font-size: 13px; font-weight: 700; color: #0A2342; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1px solid #eee; }
    /* Breakdown */
    .breakdown-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .breakdown-label { width: 120px; font-size: 11px; color: #555; }
    .breakdown-bar-wrap { flex: 1; height: 8px; background: #eee; border-radius: 4px; overflow: hidden; }
    .breakdown-bar { height: 8px; border-radius: 4px; }
    .breakdown-val { width: 60px; text-align: right; font-size: 11px; font-weight: 700; color: #0A2342; }
    /* Trend */
    .trend-bars { display: flex; align-items: flex-end; gap: 6px; height: 48px; margin-top: 10px; }
    .trend-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; }
    .trend-bar { width: 100%; border-radius: 3px 3px 0 0; }
    .trend-label { font-size: 9px; color: #aaa; }
    /* Highlights */
    .highlight-item { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 8px; }
    .highlight-dot { width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; flex-shrink: 0; margin-top: 1px; }
    .highlight-dot.green { background: #d1fae5; color: #059669; }
    .highlight-dot.amber { background: #fef3c7; color: #d97706; }
    .highlight-text { font-size: 12px; color: #444; line-height: 1.5; }
    /* Executive summary */
    .exec-summary { background: #0A2342; color: white; border-radius: 16px; padding: 24px; margin-top: 24px; }
    .exec-summary h3 { font-size: 14px; font-weight: 700; color: #C9A227; margin-bottom: 10px; }
    .exec-summary p { font-size: 12px; color: rgba(255,255,255,0.75); line-height: 1.7; }
    .exec-summary strong { color: #C9A227; }
    /* Footer */
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #eee; display: flex; justify-content: space-between; font-size: 10px; color: #aaa; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
<div class="page">
  <!-- Header -->
  <div class="header">
    <div class="header-left">
      <h1>Rapport d'activité mensuel</h1>
      <p>Groupe IMMOTEC · ImmoPromDZ · Généré le ${new Date().toLocaleDateString("fr-DZ", { day: "2-digit", month: "long", year: "numeric" })}</p>
    </div>
    <div class="header-badge">${rapport.mois} ${rapport.annee}</div>
  </div>

  <!-- KPIs -->
  <div class="kpi-grid">
    <div class="kpi-card dark">
      <div class="kpi-label">Réservations</div>
      <div class="kpi-value">${rapport.reservationsTotal}</div>
      <div class="kpi-sub">${rapport.reservationsConfirmees} confirmées</div>
    </div>
    <div class="kpi-card light">
      <div class="kpi-label">Visites profil</div>
      <div class="kpi-value">${rapport.visites.toLocaleString("fr-DZ")}</div>
      <div class="kpi-sub">${rapport.tauxConversion}% conversion</div>
    </div>
    <div class="kpi-card light">
      <div class="kpi-label">CA potentiel</div>
      <div class="kpi-value" style="font-size:15px">${formatDZD(rapport.ca)}</div>
      <div class="kpi-sub">${rapport.biensVendus} bien(s) vendu(s)</div>
    </div>
    <div class="kpi-card light">
      <div class="kpi-label">Messages</div>
      <div class="kpi-value">${rapport.messagesTotal}</div>
      <div class="kpi-sub">${rapport.messagesLus} lus</div>
    </div>
  </div>

  <!-- Breakdown + Trend -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px">
    <div class="section">
      <div class="section-title">Répartition des réservations</div>
      ${[
        { label: "Confirmées", value: rapport.reservationsConfirmees, color: "#10B981" },
        { label: "En attente", value: rapport.reservationsAttente, color: "#C9A227" },
        { label: "Annulées", value: rapport.reservationsAnnulees, color: "#F43F5E" },
      ].map((row) => {
        const pct = rapport.reservationsTotal > 0 ? Math.round((row.value / rapport.reservationsTotal) * 100) : 0;
        return `<div class="breakdown-row">
          <div class="breakdown-label">${row.label}</div>
          <div class="breakdown-bar-wrap"><div class="breakdown-bar" style="width:${pct}%;background:${row.color}"></div></div>
          <div class="breakdown-val">${row.value} (${pct}%)</div>
        </div>`;
      }).join("")}
    </div>
    <div class="section">
      <div class="section-title">Tendance 6 mois</div>
      <div class="trend-bars">
        ${trendRapports.map((tr, i) => {
          const max = Math.max(...trendRapports.map((r) => r.reservationsTotal), 1);
          const h = Math.max(4, Math.round((tr.reservationsTotal / max) * 48));
          const isLast = i === trendRapports.length - 1;
          return `<div class="trend-bar-wrap">
            <div class="trend-bar" style="height:${h}px;background:${isLast ? "#C9A227" : "#0A2342"};opacity:${isLast ? 1 : 0.3}"></div>
            <div class="trend-label">${tr.mois.slice(0, 3)}</div>
          </div>`;
        }).join("")}
      </div>
    </div>
  </div>

  <!-- Highlights & Alertes -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px">
    <div class="section">
      <div class="section-title">Points forts du mois</div>
      ${rapport.highlights.map((h) => `<div class="highlight-item"><div class="highlight-dot green">✓</div><div class="highlight-text">${h}</div></div>`).join("")}
    </div>
    <div class="section">
      <div class="section-title">Alertes &amp; Recommandations</div>
      ${rapport.alertes.length === 0
        ? `<div class="highlight-item"><div class="highlight-dot green">✓</div><div class="highlight-text">Aucune alerte ce mois — excellente gestion !</div></div>`
        : rapport.alertes.map((a) => `<div class="highlight-item"><div class="highlight-dot amber">!</div><div class="highlight-text">${a}</div></div>`).join("")}
    </div>
  </div>

  <!-- Executive summary -->
  <div class="exec-summary">
    <h3>Résumé exécutif</h3>
    <p>Au cours du mois de <strong>${rapport.mois} ${rapport.annee}</strong>, le Groupe IMMOTEC a enregistré <strong>${rapport.reservationsTotal} réservation(s)</strong> dont <strong style="color:#6ee7b7">${rapport.reservationsConfirmees} confirmée(s)</strong>. Le profil a généré <strong>${rapport.visites.toLocaleString("fr-DZ")} visites</strong>, soit un taux de conversion de <strong>${rapport.tauxConversion}%</strong>. Le chiffre d'affaires potentiel du mois est estimé à <strong>${formatDZD(rapport.ca)}</strong>. ${rapport.alertes.length === 0 ? "Aucune alerte majeure — activité dans les objectifs." : `${rapport.alertes.length} point(s) d'attention identifié(s) nécessitant un suivi.`}</p>
  </div>

  <!-- Footer -->
  <div class="footer">
    <span>ImmoPromDZ · Groupe IMMOTEC · Rapport confidentiel</span>
    <span>Généré automatiquement le ${new Date().toLocaleDateString("fr-DZ")}</span>
  </div>

  <div class="no-print" style="text-align:center;margin-top:24px">
    <button onclick="window.print()" style="padding:12px 32px;background:#0A2342;color:#C9A227;border:none;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;font-family:Poppins,sans-serif">
      Imprimer / Enregistrer en PDF
    </button>
  </div>
</div>
</body>
</html>`;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 800);
}

/* ─── Mini sparkline bar ─────────────────────────────────────────────── */
function SparkBars({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-0.5 h-8">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm transition-all duration-300"
          style={{ height: `${(v / max) * 100}%`, backgroundColor: color, minHeight: 2, opacity: i === values.length - 1 ? 1 : 0.45 }}
        />
      ))}
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────────── */
export default function RapportsMensuels() {
  const { t } = useTranslation();
  const today = new Date();
  const [selectedMois, setSelectedMois] = useState(today.getMonth());
  const [selectedAnnee] = useState(today.getFullYear());
  const [printing, setPrinting] = useState(false);
  const [pdfExporting, setPdfExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const rapport = generateRapport(selectedMois, selectedAnnee);

  // Last 6 months trend
  const trendRapports = Array.from({ length: 6 }, (_, i) => {
    const monthBack = (selectedMois - 5 + i + 12) % 12;
    return generateRapport(monthBack, selectedAnnee);
  });

  const reservationsTrend = trendRapports.map((r) => r.reservationsTotal);
  const visiteTrend = trendRapports.map((r) => r.visites);
  const caTrend = trendRapports.map((r) => r.ca / 1_000_000);

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => { window.print(); setPrinting(false); }, 400);
  };

  const handlePDFExport = () => {
    setPdfExporting(true);
    setTimeout(() => {
      exportRapportPDF(rapport, trendRapports);
      setPdfExporting(false);
    }, 200);
  };

  const prevMois = () => setSelectedMois((m) => (m === 0 ? 11 : m - 1));
  const nextMois = () => setSelectedMois((m) => (m === 11 ? 0 : m + 1));

  return (
    <div className="space-y-6" ref={reportRef}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.rapports.title")}
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">{t("promo.rapports.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handlePrint}
            disabled={printing}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:border-[#C9A227] rounded-lg text-sm font-semibold text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-printer-line text-[#C9A227]" />
            {t("promo.rapports.print")}
          </button>
          <button
            onClick={() => exportRapportCSV(rapport)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:border-[#C9A227] rounded-lg text-sm font-semibold text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-excel-2-line text-emerald-600" />
            {t("promo.rapports.exportCsv")}
          </button>
          <button
            onClick={handlePDFExport}
            disabled={pdfExporting}
            className="flex items-center gap-2 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {pdfExporting ? (
              <><i className="ri-loader-4-line animate-spin" /> {t("promo.rapports.generating")}</>
            ) : (
              <><i className="ri-file-pdf-2-line text-rose-400" /> {t("promo.rapports.exportPdf")}</>
            )}
          </button>
        </div>
      </div>

      {/* Month selector */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between">
        <button onClick={prevMois} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
          <i className="ri-arrow-left-s-line text-gray-500" />
        </button>
        <div className="text-center">
          <p className="text-lg font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {rapport.mois} {rapport.annee}
          </p>
          <p className="text-xs text-gray-400">{t("promo.rapports.monthlyReport")}</p>
        </div>
        <button onClick={nextMois} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
          <i className="ri-arrow-right-s-line text-gray-500" />
        </button>
      </div>

      {/* Month tabs quick select */}
      <div className="flex gap-1.5 flex-wrap">
        {MOIS.map((m, i) => (
          <button
            key={m}
            onClick={() => setSelectedMois(i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              selectedMois === i
                ? "bg-[#0A2342] text-white"
                : "bg-white border border-gray-200 text-gray-500 hover:border-[#C9A227]/40"
            }`}
          >
            {m.slice(0, 4)}.
          </button>
        ))}
      </div>

      {/* KPIs grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t("promo.rapports.kpi.reservations"), value: rapport.reservationsTotal, sub: `${rapport.reservationsConfirmees} ${t("promo.rapports.kpi.confirmed")}`, icon: "ri-calendar-check-line", color: "bg-[#0A2342]", dark: true, trend: reservationsTrend },
          { label: t("promo.rapports.kpi.visits"), value: rapport.visites.toLocaleString("fr-DZ"), sub: `${rapport.tauxConversion}% ${t("promo.rapports.kpi.conversion")}`, icon: "ri-eye-line", color: "bg-amber-50", tc: "text-amber-600", trend: visiteTrend },
          { label: t("promo.rapports.kpi.ca"), value: formatDZD(rapport.ca), sub: `${rapport.biensVendus} ${t("promo.rapports.kpi.sold")}`, icon: "ri-money-dollar-circle-line", color: "bg-emerald-50", tc: "text-emerald-600", trend: caTrend },
          { label: t("promo.rapports.kpi.messages"), value: rapport.messagesTotal, sub: `${rapport.messagesLus} ${t("promo.rapports.kpi.read")}`, icon: "ri-message-3-line", color: "bg-indigo-50", tc: "text-indigo-500", trend: [rapport.messagesTotal] },
        ].map((c) => (
          <div key={c.label} className={`rounded-xl p-5 border ${c.dark ? "bg-[#0A2342] border-transparent" : `${c.color} border-gray-100`}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-medium ${c.dark ? "text-white/60" : "text-gray-500"}`}>{c.label}</span>
              <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${c.dark ? "bg-white/10" : "bg-white"}`}>
                <i className={`${c.icon} ${c.dark ? "text-[#C9A227]" : c.tc} text-base`} />
              </div>
            </div>
            <p className={`text-xl font-bold ${c.dark ? "text-white" : "text-[#0A2342]"}`}>{c.value}</p>
            <p className={`text-xs mt-0.5 mb-2 ${c.dark ? "text-white/40" : "text-gray-400"}`}>{c.sub}</p>
            {c.trend && c.trend.length > 1 && (
              <SparkBars values={c.trend} color={c.dark ? "#C9A227" : (c.tc?.replace("text-", "").includes("amber") ? "#F59E0B" : c.tc?.includes("emerald") ? "#10B981" : "#6366F1")} />
            )}
          </div>
        ))}
      </div>

      {/* Detail breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Réservations breakdown */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-bold text-[#0A2342] text-sm mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.rapports.breakdown.title")}
          </h3>
          <div className="space-y-3">
            {[
              { label: t("promo.rapports.breakdown.confirmed"), value: rapport.reservationsConfirmees, total: rapport.reservationsTotal, color: "bg-emerald-400" },
              { label: t("promo.rapports.breakdown.pending"), value: rapport.reservationsAttente, total: rapport.reservationsTotal, color: "bg-[#C9A227]" },
              { label: t("promo.rapports.breakdown.cancelled"), value: rapport.reservationsAnnulees, total: rapport.reservationsTotal, color: "bg-rose-400" },
            ].map((row) => {
              const pct = rapport.reservationsTotal > 0 ? Math.round((row.value / rapport.reservationsTotal) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-600">{row.label}</span>
                    <span className="text-xs font-bold text-[#0A2342]">{row.value} <span className="text-gray-400 font-normal">({pct}%)</span></span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full">
                    <div className={`h-2 rounded-full ${row.color} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-[#0A2342] mb-2">{t("promo.rapports.trend6m")}</p>
            <div className="flex items-end gap-1.5 h-12">
              {trendRapports.map((tr, i) => {
                const max = Math.max(...trendRapports.map((r) => r.reservationsTotal), 1);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t-sm"
                      style={{ height: `${(tr.reservationsTotal / max) * 100}%`, background: i === trendRapports.length - 1 ? "#C9A227" : "#0A2342", opacity: i === trendRapports.length - 1 ? 1 : 0.3, minHeight: 3 }}
                    />
                    <span className="text-[9px] text-gray-400">{tr.mois.slice(0, 3)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Activité en chiffres */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-bold text-[#0A2342] text-sm mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.rapports.activity.title")}
          </h3>
          <div className="space-y-3">
            {[
              { label: t("promo.rapports.activity.activeProjects"), value: rapport.projetsActifs, icon: "ri-building-2-line", color: "text-[#0A2342]" },
              { label: t("promo.rapports.activity.totalReservations"), value: reservations.length, icon: "ri-calendar-check-line", color: "text-amber-600" },
              { label: t("promo.rapports.activity.unreadMessages"), value: messages.filter((m) => !m.lu).length, icon: "ri-message-3-line", color: "text-indigo-500" },
              { label: t("promo.rapports.activity.available"), value: projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Disponible").length, 0), icon: "ri-home-4-line", color: "text-emerald-600" },
              { label: t("promo.rapports.activity.reserved"), value: projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Réservé").length, 0), icon: "ri-time-line", color: "text-[#C9A227]" },
              { label: t("promo.rapports.activity.sold"), value: projets.reduce((a, p) => a + p.biens.filter((b) => b.disponibilite === "Vendu").length, 0), icon: "ri-trophy-line", color: "text-rose-500" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F5F5F5] shrink-0">
                  <i className={`${row.icon} ${row.color} text-sm`} />
                </div>
                <span className="flex-1 text-sm text-gray-600">{row.label}</span>
                <span className="text-sm font-bold text-[#0A2342]">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Highlights & Alertes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Points forts */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-100">
              <i className="ri-star-line text-emerald-600 text-sm" />
            </div>
            <h3 className="font-bold text-[#0A2342] text-sm">{t("promo.rapports.highlights.title")}</h3>
          </div>
          <div className="space-y-2.5">
            {rapport.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-5 h-5 flex items-center justify-center rounded-full bg-emerald-100 shrink-0 mt-0.5">
                  <i className="ri-check-line text-emerald-600 text-xs" />
                </div>
                <p className="text-sm text-gray-600">{h}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Alertes & recommandations */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-amber-100">
              <i className="ri-alert-line text-amber-600 text-sm" />
            </div>
            <h3 className="font-bold text-[#0A2342] text-sm">{t("promo.rapports.alerts.title")}</h3>
          </div>
          {rapport.alertes.length === 0 ? (
            <div className="flex items-center gap-2.5 py-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-emerald-100 shrink-0">
                <i className="ri-check-double-line text-emerald-600 text-sm" />
              </div>
              <p className="text-sm text-gray-600">{t("promo.rapports.alerts.noAlerts")}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {rapport.alertes.map((a, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-amber-100 shrink-0 mt-0.5">
                    <i className="ri-alert-line text-amber-600 text-xs" />
                  </div>
                  <p className="text-sm text-gray-600">{a}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PDF Export CTA */}
      <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-[#0A2342] to-[#112d55] rounded-2xl">
        <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-500/20 shrink-0">
          <i className="ri-file-pdf-2-line text-rose-400 text-2xl" />
        </div>
        <div className="flex-1">
          <p className="text-white font-bold text-sm">{t("promo.rapports.pdfCta.title")}</p>
          <p className="text-white/50 text-xs mt-0.5">
            {t("promo.rapports.pdfCta.desc")} {rapport.mois} {rapport.annee}
          </p>
        </div>
        <button
          onClick={handlePDFExport}
          disabled={pdfExporting}
          className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          {pdfExporting ? (
            <><i className="ri-loader-4-line animate-spin" /> {t("promo.rapports.generating")}</>
          ) : (
            <><i className="ri-download-2-line" /> {t("promo.rapports.download")}</>
          )}
        </button>
      </div>

      {/* Résumé exécutif */}
      <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
            <i className="ri-file-text-line text-[#C9A227] text-lg" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-white text-base mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {t("promo.rapports.executive.title")} — {rapport.mois} {rapport.annee}
            </h3>
            <p className="text-white/70 text-sm leading-relaxed">
              {t("promo.rapports.executive.during")} <strong className="text-[#C9A227]">{rapport.mois} {rapport.annee}</strong>, {t("promo.rapports.executive.recorded")}{" "}
              <strong className="text-white">{rapport.reservationsTotal} {t("promo.rapports.executive.reservations")}</strong> {t("promo.rapports.executive.including")}{" "}
              <strong className="text-emerald-400">{rapport.reservationsConfirmees} {t("promo.rapports.executive.confirmed")}</strong>.{" "}
              {t("promo.rapports.executive.generated")} <strong className="text-white">{rapport.visites.toLocaleString("fr-DZ")} {t("promo.rapports.executive.visits")}</strong>,
              {t("promo.rapports.executive.conversionRate")} <strong className="text-[#C9A227]">{rapport.tauxConversion}%</strong>.{" "}
              {t("promo.rapports.executive.ca")}{" "}
              <strong className="text-[#C9A227]">{formatDZD(rapport.ca)}</strong>.{" "}
              {rapport.alertes.length === 0
                ? t("promo.rapports.executive.noAlerts")
                : `${rapport.alertes.length} ${t("promo.rapports.executive.alertsFound")}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
