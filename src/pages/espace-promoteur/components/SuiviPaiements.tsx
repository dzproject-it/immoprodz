import { useState } from "react";
import { reservations, type Reservation } from "@/mocks/dashboard";

/* ─── Relance email simulée ──────────────────────────────────────────────── */
interface RelancePreviewProps {
  dossier: PaiementDossier;
  echeance: Echeance;
  onClose: () => void;
  onSend: () => void;
  sent: boolean;
}

function RelancePreview({ dossier, echeance, onClose, onSend, sent }: RelancePreviewProps) {
  const body = `Madame / Monsieur ${dossier.client.split(" ").slice(-1)[0]},

Nous vous contactons au sujet de votre dossier de réservation.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ RELANCE DE PAIEMENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Référence dossier : ${dossier.reservationId}
Projet             : ${dossier.projet}
Bien               : ${dossier.bien}
Échéance           : ${echeance.label}
Montant dû         : ${formatDZD(echeance.montant)}
Date d'échéance    : ${echeance.dateEcheance}
Statut             : ❌ ${echeance.statut}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Nous vous rappelons que le règlement de cette échéance était attendu
le ${echeance.dateEcheance}. Nous vous demandons de régulariser votre
situation dans les plus brefs délais.

Pour toute question, contactez notre service commercial :
📞 0550 000 000
📧 commercial@immotec.dz

Cordialement,
Service Paiements — Groupe IMMOTEC`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.4)" }}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 overflow-hidden" style={{ boxShadow: "0 12px 48px rgba(10,35,66,0.22)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-rose-600">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10">
              <i className="ri-mail-send-line text-white text-sm" />
            </div>
            <div>
              <p className="text-sm font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Email de relance</p>
              <p className="text-xs text-white/60">{dossier.client} · {echeance.label}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer">
            <i className="ri-close-line text-white/70" />
          </button>
        </div>
        <div className="px-5 py-3 border-b border-gray-100 bg-rose-50 flex items-center gap-2">
          <i className="ri-alarm-warning-line text-rose-500" />
          <span className="text-xs font-semibold text-rose-700">Paiement en retard — Montant : {formatDZD(echeance.montant)}</span>
        </div>
        <div className="px-5 py-4 max-h-72 overflow-y-auto">
          <pre className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">{body}</pre>
        </div>
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap">
            Fermer
          </button>
          {!sent ? (
            <button
              onClick={onSend}
              className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
            >
              <i className="ri-send-plane-line" />
              Envoyer la relance
            </button>
          ) : (
            <div className="flex-1 py-2.5 bg-emerald-50 rounded-lg flex items-center justify-center gap-2">
              <i className="ri-check-double-line text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-600">Relance envoyée !</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(2)} M DA`;
}

function formatPct(n: number) {
  return `${n.toFixed(1)}%`;
}

type EcheanceStatut = "Payée" | "En attente" | "En retard" | "À venir";

interface Echeance {
  id: string;
  numero: number;
  label: string;
  montant: number;
  dateEcheance: string;
  datePaiement?: string;
  statut: EcheanceStatut;
  pourcentage: number;
}

interface PaiementDossier {
  reservationId: string;
  client: string;
  projet: string;
  bien: string;
  montantTotal: number;
  montantVerse: number;
  echeances: Echeance[];
}

const STATUT_ECH: Record<EcheanceStatut, { bg: string; text: string; icon: string }> = {
  "Payée": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "En retard": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-alarm-warning-line" },
  "À venir": { bg: "bg-gray-50", text: "text-gray-500", icon: "ri-calendar-2-line" },
};

function buildEcheances(r: Reservation): Echeance[] {
  const base = r.montant;
  return [
    { id: `${r.id}-1`, numero: 1, label: "Apport initial (10%)", montant: base * 0.1, dateEcheance: r.date, datePaiement: r.date, statut: "Payée", pourcentage: 10 },
    { id: `${r.id}-2`, numero: 2, label: "1ère tranche (25%)", montant: base * 0.25, dateEcheance: addMonths(r.date, 2), datePaiement: r.statut === "Confirmée" ? addMonths(r.date, 2) : undefined, statut: r.statut === "Confirmée" ? "Payée" : r.statut === "En attente" ? "En attente" : "À venir", pourcentage: 25 },
    { id: `${r.id}-3`, numero: 3, label: "2ème tranche (25%)", montant: base * 0.25, dateEcheance: addMonths(r.date, 6), statut: r.statut === "Confirmée" ? "En attente" : "À venir", pourcentage: 25 },
    { id: `${r.id}-4`, numero: 4, label: "3ème tranche (25%)", montant: base * 0.25, dateEcheance: addMonths(r.date, 12), statut: "À venir", pourcentage: 25 },
    { id: `${r.id}-5`, numero: 5, label: "Solde final (15%)", montant: base * 0.15, dateEcheance: addMonths(r.date, 24), statut: "À venir", pourcentage: 15 },
  ];
}

function addMonths(dateStr: string, months: number): string {
  const parts = dateStr.split("/");
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  d.setMonth(d.getMonth() + months);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function buildDossiers(): PaiementDossier[] {
  return reservations
    .filter((r) => r.statut !== "Annulée")
    .map((r) => {
      const echeances = buildEcheances(r);
      const verse = echeances.filter((e) => e.statut === "Payée").reduce((s, e) => s + e.montant, 0);
      return {
        reservationId: r.id,
        client: r.client,
        projet: r.projet,
        bien: r.bien,
        montantTotal: r.montant,
        montantVerse: verse,
        echeances,
      };
    });
}

const DOSSIERS = buildDossiers();

function EcheanceTimeline({
  echeances,
  onUpdate,
  onRelance,
  relancesSent,
}: {
  echeances: Echeance[];
  onUpdate: (id: string, statut: EcheanceStatut) => void;
  onRelance: (ech: Echeance) => void;
  relancesSent: Set<string>;
}) {
  return (
    <div className="space-y-3">
      {echeances.map((ech, idx) => {
        const cfg = STATUT_ECH[ech.statut];
        const canMarkPaid = ech.statut === "En attente" || ech.statut === "En retard";
        const isRetard = ech.statut === "En retard";
        const relanceDone = relancesSent.has(ech.id);

        return (
          <div key={ech.id} className="flex items-start gap-3">
            {/* Timeline indicator */}
            <div className="flex flex-col items-center shrink-0 mt-1">
              <div className={`w-7 h-7 flex items-center justify-center rounded-full text-sm ${cfg.bg} ${cfg.text} ${isRetard ? "animate-pulse" : ""}`}>
                <i className={cfg.icon} />
              </div>
              {idx < echeances.length - 1 && (
                <div className={`w-0.5 h-8 mt-1 ${ech.statut === "Payée" ? "bg-emerald-200" : "bg-gray-100"}`} />
              )}
            </div>
            {/* Content */}
            <div className={`flex-1 min-w-0 bg-white border rounded-xl p-3 ${isRetard ? "border-rose-200" : "border-gray-100"}`}>
              {isRetard && (
                <div className="flex items-center gap-2 mb-2 px-2 py-1.5 bg-rose-50 rounded-lg">
                  <i className="ri-alarm-warning-line text-rose-500 text-xs" />
                  <span className="text-xs font-semibold text-rose-600">
                    Paiement en retard de {Math.abs(Math.round((new Date().getTime() - new Date(ech.dateEcheance.split("/").reverse().join("-")).getTime()) / 86400000))} jours
                  </span>
                  {relanceDone && (
                    <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <i className="ri-send-plane-line" /> Relance envoyée
                    </span>
                  )}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#0A2342]">{ech.label}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text} whitespace-nowrap`}>
                      {ech.statut}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-sm font-bold text-[#C9A227]">{formatDZD(ech.montant)}</span>
                    <span className="text-xs text-gray-400">
                      <i className="ri-calendar-line mr-1" />
                      {ech.statut === "Payée" ? `Payée le ${ech.datePaiement}` : `Échéance : ${ech.dateEcheance}`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {isRetard && !relanceDone && (
                    <button
                      onClick={() => onRelance(ech)}
                      className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-mail-send-line" />
                      Envoyer relance
                    </button>
                  )}
                  {canMarkPaid && (
                    <button
                      onClick={() => onUpdate(ech.id, "Payée")}
                      className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-check-line" />
                      Marquer payée
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function SuiviPaiements() {
  const [dossiers, setDossiers] = useState(DOSSIERS);
  const [selected, setSelected] = useState<string | null>(DOSSIERS[0]?.reservationId ?? null);
  const [filterStatut, setFilterStatut] = useState<"Tous" | EcheanceStatut>("Tous");
  const [relanceModal, setRelanceModal] = useState<{ dossier: PaiementDossier; echeance: Echeance } | null>(null);
  const [relancesSent, setRelancesSent] = useState<Set<string>>(new Set());

  const selectedDossier = dossiers.find((d) => d.reservationId === selected);

  const handleSendRelance = () => {
    if (!relanceModal) return;
    setRelancesSent((prev) => new Set(prev).add(relanceModal.echeance.id));
    setTimeout(() => setRelanceModal(null), 2000);
  };

  const handleUpdateEcheance = (dossierId: string, echeanceId: string, statut: EcheanceStatut) => {
    setDossiers((prev) =>
      prev.map((d) => {
        if (d.reservationId !== dossierId) return d;
        const updated = d.echeances.map((e) =>
          e.id === echeanceId
            ? { ...e, statut, datePaiement: statut === "Payée" ? new Date().toLocaleDateString("fr-DZ") : undefined }
            : e
        );
        const verse = updated.filter((e) => e.statut === "Payée").reduce((s, e) => s + e.montant, 0);
        return { ...d, echeances: updated, montantVerse: verse };
      })
    );
  };

  // Global stats
  const totalVerse = dossiers.reduce((s, d) => s + d.montantVerse, 0);
  const totalAttente = dossiers.reduce((s, d) => s + d.echeances.filter((e) => e.statut === "En attente" || e.statut === "En retard").reduce((a, e) => a + e.montant, 0), 0);
  const totalDossiers = dossiers.length;
  const enRetard = dossiers.reduce((s, d) => s + d.echeances.filter((e) => e.statut === "En retard").length, 0);

  const filteredEcheances = selectedDossier?.echeances.filter((e) =>
    filterStatut === "Tous" ? true : e.statut === filterStatut
  ) ?? [];

  return (
    <div className="flex gap-6 min-h-0">
      {/* Left panel — dossiers */}
      <div className="w-80 shrink-0 flex flex-col gap-4">
        {/* Global KPIs */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Total versé", value: formatDZD(totalVerse), icon: "ri-money-dollar-circle-line", color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "En attente", value: formatDZD(totalAttente), icon: "ri-time-line", color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Dossiers actifs", value: String(totalDossiers), icon: "ri-folder-open-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
            { label: "En retard", value: String(enRetard), icon: "ri-alarm-warning-line", color: "text-rose-600", bg: "bg-rose-50" },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-3">
              <div className={`w-7 h-7 flex items-center justify-center rounded-lg ${kpi.bg} mb-2`}>
                <i className={`${kpi.icon} text-sm ${kpi.color}`} />
              </div>
              <p className={`text-lg font-bold leading-tight ${kpi.color}`}>{kpi.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{kpi.label}</p>
            </div>
          ))}
        </div>

        {/* Dossier list */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden flex-1">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>Dossiers de paiement</p>
          </div>
          <div className="divide-y divide-gray-50 overflow-y-auto max-h-80">
            {dossiers.map((d) => {
              const pct = (d.montantVerse / d.montantTotal) * 100;
              const hasRetard = d.echeances.some((e) => e.statut === "En retard");
              const nbRelancesNonEnvoyees = d.echeances.filter((e) => e.statut === "En retard" && !relancesSent.has(e.id)).length;
              return (
                <button
                  key={d.reservationId}
                  onClick={() => setSelected(d.reservationId)}
                  className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${selected === d.reservationId ? "bg-[#0A2342]/5" : "hover:bg-gray-50"} ${hasRetard ? "border-l-2 border-l-rose-400" : ""}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0A2342] truncate">{d.client}</p>
                      <p className="text-xs text-gray-400 truncate">{d.projet}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {hasRetard && (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-rose-100 rounded-full">
                          <i className="ri-alarm-warning-line text-rose-500 text-[10px]" />
                          {nbRelancesNonEnvoyees > 0 && (
                            <span className="text-[10px] font-bold text-rose-600">{nbRelancesNonEnvoyees}</span>
                          )}
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#C9A227]">{formatPct(pct)}</span>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all ${pct >= 100 ? "bg-emerald-500" : hasRetard ? "bg-rose-400" : "bg-[#C9A227]"}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-gray-400">{formatDZD(d.montantVerse)} versé</span>
                    <span className="text-[10px] text-gray-400">{formatDZD(d.montantTotal)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right panel — écheancier détail */}
      <div className="flex-1 min-w-0">
        {!selectedDossier ? (
          <div className="h-full flex items-center justify-center bg-white rounded-2xl border border-dashed border-gray-200">
            <div className="text-center">
              <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mx-auto mb-3">
                <i className="ri-calendar-schedule-line text-2xl text-gray-300" />
              </div>
              <p className="text-sm text-gray-400">Sélectionnez un dossier pour voir l&apos;échéancier</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    {selectedDossier.client}
                  </h3>
                  <span className="text-xs font-mono bg-gray-100 text-[#0A2342] px-2 py-0.5 rounded font-semibold">
                    {selectedDossier.reservationId}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{selectedDossier.projet} · {selectedDossier.bien}</p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="text-right">
                  <p className="text-xs text-gray-400">Total versé</p>
                  <p className="text-sm font-bold text-emerald-600">{formatDZD(selectedDossier.montantVerse)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Montant total</p>
                  <p className="text-sm font-bold text-[#0A2342]">{formatDZD(selectedDossier.montantTotal)}</p>
                </div>
              </div>
            </div>

            {/* Progress global */}
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500">Progression du paiement</span>
                <span className="text-sm font-bold text-[#C9A227]">
                  {formatPct((selectedDossier.montantVerse / selectedDossier.montantTotal) * 100)}
                </span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-2 bg-[#C9A227] rounded-full transition-all duration-700"
                  style={{ width: `${Math.min((selectedDossier.montantVerse / selectedDossier.montantTotal) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between mt-1.5">
                {selectedDossier.echeances.map((e) => (
                  <div key={e.id} className="flex flex-col items-center" style={{ width: `${e.pourcentage}%` }}>
                    <div className={`w-2 h-2 rounded-full ${e.statut === "Payée" ? "bg-emerald-500" : e.statut === "En retard" ? "bg-rose-500" : e.statut === "En attente" ? "bg-amber-400" : "bg-gray-200"}`} />
                    <span className="text-[9px] text-gray-400 mt-0.5 whitespace-nowrap">{e.pourcentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filter tabs */}
            <div className="px-6 py-3 border-b border-gray-100 flex gap-2 flex-wrap">
              {(["Tous", "Payée", "En attente", "En retard", "À venir"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterStatut(f)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filterStatut === f ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Timeline */}
            <div className="px-6 py-5">
              {filteredEcheances.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">Aucune échéance dans cette catégorie</div>
              ) : (
                <EcheanceTimeline
                  echeances={filteredEcheances}
                  onUpdate={(echeanceId, statut) => handleUpdateEcheance(selectedDossier.reservationId, echeanceId, statut)}
                  onRelance={(ech) => setRelanceModal({ dossier: selectedDossier, echeance: ech })}
                  relancesSent={relancesSent}
                />
              )}
            </div>

            {/* Export */}
            <div className="px-6 pb-5 flex gap-3">
              <button
                onClick={() => {
                  const rows = [["N°", "Libellé", "Montant", "Échéance", "Statut"]];
                  selectedDossier.echeances.forEach((e) => {
                    rows.push([String(e.numero), e.label, formatDZD(e.montant), e.dateEcheance, e.statut]);
                  });
                  const csv = rows.map((r) => r.join(";")).join("\n");
                  const blob = new Blob([csv], { type: "text/csv" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `echeancier-${selectedDossier.reservationId}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-download-2-line" />
                Exporter l&apos;échéancier CSV
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-printer-line" />
                Imprimer
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Relance email modal */}
      {relanceModal && (
        <RelancePreview
          dossier={relanceModal.dossier}
          echeance={relanceModal.echeance}
          onClose={() => setRelanceModal(null)}
          onSend={handleSendRelance}
          sent={relancesSent.has(relanceModal.echeance.id)}
        />
      )}
    </div>
  );
}
