import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

interface Transaction {
  id: string;
  type: "versement" | "quittance" | "frais" | "remboursement";
  label: string;
  montant: number;
  date: string;
  statut: "validé" | "en_attente" | "rejeté";
  reference: string;
  projet: string;
  bien: string;
  modePaiement: "Virement bancaire" | "Chèque" | "Espèces" | "CCP";
  banque?: string;
  numeroCheque?: string;
  quittanceUrl?: string;
}

const TRANSACTIONS: Transaction[] = [
  {
    id: "t1",
    type: "versement",
    label: "Apport initial (10%)",
    montant: 3600000,
    date: "2025-11-15",
    statut: "validé",
    reference: "VRS-2025-001",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Virement bancaire",
    banque: "BNA Alger Centre",
    quittanceUrl: "#",
  },
  {
    id: "t2",
    type: "quittance",
    label: "Quittance de réservation",
    montant: 0,
    date: "2025-11-16",
    statut: "validé",
    reference: "QUI-2025-001",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Virement bancaire",
    quittanceUrl: "#",
  },
  {
    id: "t3",
    type: "versement",
    label: "1ère tranche (25%)",
    montant: 9000000,
    date: "2026-01-20",
    statut: "validé",
    reference: "VRS-2026-001",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Chèque",
    banque: "CPA Hydra",
    numeroCheque: "CHQ-00458712",
    quittanceUrl: "#",
  },
  {
    id: "t4",
    type: "frais",
    label: "Frais de dossier notaire",
    montant: 150000,
    date: "2026-01-22",
    statut: "validé",
    reference: "FRS-2026-001",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Espèces",
  },
  {
    id: "t5",
    type: "versement",
    label: "2ème tranche (25%)",
    montant: 9000000,
    date: "2026-05-15",
    statut: "en_attente",
    reference: "VRS-2026-002",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Virement bancaire",
    banque: "BNA Alger Centre",
  },
  {
    id: "t6",
    type: "versement",
    label: "3ème tranche (25%)",
    montant: 9000000,
    date: "2026-11-15",
    statut: "en_attente",
    reference: "VRS-2026-003",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Virement bancaire",
  },
  {
    id: "t7",
    type: "versement",
    label: "Solde final (15%)",
    montant: 5400000,
    date: "2027-11-15",
    statut: "en_attente",
    reference: "VRS-2027-001",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
    modePaiement: "Virement bancaire",
  },
];

function formatDZD(n: number): string {
  if (n === 0) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${Math.round(n).toLocaleString("fr-DZ")} DA`;
}

function formatDate(d: string): string {
  const parts = d.split("-");
  if (parts.length !== 3) return d;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

const TYPE_CONFIG = {
  versement: { label: "Versement", icon: "ri-arrow-up-circle-line", bg: "bg-[#0A2342]/5", text: "text-[#0A2342]", dot: "bg-[#0A2342]" },
  quittance: { label: "Quittance", icon: "ri-file-text-line", bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  frais: { label: "Frais", icon: "ri-money-cny-circle-line", bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  remboursement: { label: "Remboursement", icon: "ri-arrow-down-circle-line", bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500" },
};

const STATUT_CONFIG = {
  validé: { label: "Validé", bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  en_attente: { label: "En attente", bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  rejeté: { label: "Rejeté", bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line" },
};

export default function HistoriqueTransactions() {
  const { t } = useTranslation();
  const [filterType, setFilterType] = useState<"all" | "versement" | "quittance" | "frais" | "remboursement">("all");
  const [filterStatut, setFilterStatut] = useState<"all" | "validé" | "en_attente" | "rejeté">("all");
  const [search, setSearch] = useState("");
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [exportToast, setExportToast] = useState(false);

  const filtered = useMemo(() => {
    return TRANSACTIONS.filter((t) => {
      if (filterType !== "all" && t.type !== filterType) return false;
      if (filterStatut !== "all" && t.statut !== filterStatut) return false;
      if (search && !t.label.toLowerCase().includes(search.toLowerCase()) && !t.reference.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [filterType, filterStatut, search]);

  const totalVerse = TRANSACTIONS.filter((t) => t.statut === "validé" && t.type === "versement").reduce((s, t) => s + t.montant, 0);
  const totalFrais = TRANSACTIONS.filter((t) => t.statut === "validé" && t.type === "frais").reduce((s, t) => s + t.montant, 0);
  const totalRestant = TRANSACTIONS.filter((t) => t.statut === "en_attente" && t.type === "versement").reduce((s, t) => s + t.montant, 0);
  const nbQuittances = TRANSACTIONS.filter((t) => t.type === "quittance" && t.statut === "validé").length;

  const handleExport = () => {
    setExportToast(true);
    setTimeout(() => setExportToast(false), 3000);
  };

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: t("acq.transactions.kpi.paid"), val: formatDZD(totalVerse), icon: "ri-arrow-up-circle-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
          { label: t("acq.transactions.kpi.fees"), val: formatDZD(totalFrais), icon: "ri-money-cny-circle-line", color: "text-amber-600", bg: "bg-amber-50" },
          { label: t("acq.transactions.kpi.remaining"), val: formatDZD(totalRestant), icon: "ri-time-line", color: "text-rose-500", bg: "bg-rose-50" },
          { label: t("acq.transactions.kpi.receipts"), val: `${nbQuittances} ${t("acq.transactions.kpi.docs")}`, icon: "ri-file-text-line", color: "text-emerald-600", bg: "bg-emerald-50" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl shrink-0 ${kpi.bg}`}>
              <i className={`${kpi.icon} ${kpi.color} text-base`} />
            </div>
            <div>
              <p className="text-xs text-gray-400">{kpi.label}</p>
              <p className={`text-sm font-bold ${kpi.color}`}>{kpi.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Barre d'outils */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("acq.transactions.search")}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as typeof filterType)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
        >
          <option value="all">{t("acq.transactions.filter.allTypes")}</option>
          <option value="versement">{t("acq.transactions.filter.versements")}</option>
          <option value="quittance">{t("acq.transactions.filter.quittances")}</option>
          <option value="frais">{t("acq.transactions.filter.frais")}</option>
          <option value="remboursement">{t("acq.transactions.filter.remboursements")}</option>
        </select>

        <select
          value={filterStatut}
          onChange={(e) => setFilterStatut(e.target.value as typeof filterStatut)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
        >
          <option value="all">{t("acq.transactions.filter.allStatuts")}</option>
          <option value="validé">{t("acq.transactions.filter.valides")}</option>
          <option value="en_attente">{t("acq.transactions.filter.enAttente")}</option>
          <option value="rejeté">{t("acq.transactions.filter.rejetes")}</option>
        </select>

        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-file-pdf-line" /> {t("acq.transactions.exportPdf")}
        </button>
      </div>

      {/* Toast export */}
      {exportToast && (
        <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <i className="ri-check-double-line text-emerald-600" />
          <p className="text-sm text-emerald-700 font-semibold">{t("acq.transactions.exportSuccess")}</p>
        </div>
      )}

      {/* Timeline transactions */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <i className="ri-file-list-3-line text-gray-200 text-4xl" />
            <p className="text-sm text-gray-400 mt-2">{t("acq.transactions.empty")}</p>
          </div>
        )}

        {filtered.map((tx) => {
          const typeCfg = TYPE_CONFIG[tx.type];
          const statutCfg = STATUT_CONFIG[tx.statut];
          return (
            <div
              key={tx.id}
              onClick={() => setSelectedTx(tx)}
              className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 hover:border-[#C9A227]/30 transition-all cursor-pointer"
            >
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${typeCfg.bg}`}>
                <i className={`${typeCfg.icon} ${typeCfg.text} text-base`} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-[#0A2342]">{tx.label}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeCfg.bg} ${typeCfg.text}`}>{typeCfg.label}</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{tx.projet} · {tx.reference}</p>
                <p className="text-[10px] text-gray-300 mt-0.5">{formatDate(tx.date)} · {tx.modePaiement}</p>
              </div>

              <div className="text-right shrink-0">
                {tx.montant > 0 && (
                  <p className={`text-sm font-bold ${tx.type === "remboursement" ? "text-emerald-600" : "text-[#0A2342]"}`}>
                    {tx.type === "remboursement" ? "+" : ""}{formatDZD(tx.montant)}
                  </p>
                )}
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statutCfg.bg} ${statutCfg.text}`}>
                  <i className={`${statutCfg.icon} mr-0.5`} />{statutCfg.label}
                </span>
              </div>

              {tx.quittanceUrl && tx.statut === "validé" && (
                <button
                  onClick={(e) => { e.stopPropagation(); }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] transition-colors cursor-pointer shrink-0"
                  title={t("acq.transactions.downloadReceipt")}
                >
                  <i className="ri-download-2-line text-sm" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Récapitulatif annuel */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h4 className="text-sm font-bold text-[#0A2342] mb-4 flex items-center gap-2">
          <i className="ri-bar-chart-line text-[#C9A227]" /> {t("acq.transactions.yearSummary")}
        </h4>
        <div className="space-y-3">
          {["2025", "2026", "2027"].map((year) => {
            const yearTxs = TRANSACTIONS.filter((t) => t.date.startsWith(year) && t.type === "versement");
            const yearTotal = yearTxs.reduce((s, t) => s + t.montant, 0);
            const yearPaid = yearTxs.filter((t) => t.statut === "validé").reduce((s, t) => s + t.montant, 0);
            if (yearTotal === 0) return null;
            return (
              <div key={year} className="flex items-center gap-4">
                <span className="text-xs font-bold text-gray-400 w-10 shrink-0">{year}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-[#C9A227] transition-all"
                    style={{ width: `${yearTotal > 0 ? (yearPaid / yearTotal) * 100 : 0}%` }}
                  />
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-[#0A2342]">{formatDZD(yearPaid)}</span>
                  <span className="text-[10px] text-gray-400 ml-1">/ {formatDZD(yearTotal)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal détail transaction */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-base font-bold text-[#0A2342]">{t("acq.transactions.detail.title")}</h3>
              <button onClick={() => setSelectedTx(null)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Badge type */}
              <div className={`flex items-center gap-3 p-3 rounded-xl ${TYPE_CONFIG[selectedTx.type].bg}`}>
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/60 shrink-0">
                  <i className={`${TYPE_CONFIG[selectedTx.type].icon} ${TYPE_CONFIG[selectedTx.type].text} text-lg`} />
                </div>
                <div>
                  <p className={`text-sm font-bold ${TYPE_CONFIG[selectedTx.type].text}`}>{selectedTx.label}</p>
                  <p className={`text-xs ${TYPE_CONFIG[selectedTx.type].text} opacity-70`}>{TYPE_CONFIG[selectedTx.type].label}</p>
                </div>
                {selectedTx.montant > 0 && (
                  <p className={`ml-auto text-lg font-bold ${TYPE_CONFIG[selectedTx.type].text}`}>{formatDZD(selectedTx.montant)}</p>
                )}
              </div>

              {/* Infos */}
              <div className="space-y-2">
                {[
                  { label: t("acq.transactions.detail.ref"), val: selectedTx.reference },
                  { label: t("acq.transactions.detail.date"), val: formatDate(selectedTx.date) },
                  { label: t("acq.transactions.detail.project"), val: selectedTx.projet },
                  { label: t("acq.transactions.detail.bien"), val: selectedTx.bien },
                  { label: t("acq.transactions.detail.payment"), val: selectedTx.modePaiement },
                  ...(selectedTx.banque ? [{ label: t("acq.transactions.detail.bank"), val: selectedTx.banque }] : []),
                  ...(selectedTx.numeroCheque ? [{ label: t("acq.transactions.detail.cheque"), val: selectedTx.numeroCheque }] : []),
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-xs py-2 border-b border-gray-50">
                    <span className="text-gray-400">{row.label}</span>
                    <span className="font-semibold text-[#0A2342] text-right max-w-[60%]">{row.val}</span>
                  </div>
                ))}
                <div className="flex justify-between text-xs py-2">
                  <span className="text-gray-400">{t("acq.transactions.detail.statut")}</span>
                  <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${STATUT_CONFIG[selectedTx.statut].bg} ${STATUT_CONFIG[selectedTx.statut].text}`}>
                    <i className={`${STATUT_CONFIG[selectedTx.statut].icon} mr-0.5`} />
                    {STATUT_CONFIG[selectedTx.statut].label}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                {selectedTx.quittanceUrl && selectedTx.statut === "validé" && (
                  <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap transition-colors">
                    <i className="ri-download-2-line" /> {t("acq.transactions.detail.downloadReceipt")}
                  </button>
                )}
                <button
                  onClick={handleExport}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap transition-colors"
                >
                  <i className="ri-file-pdf-line" /> {t("acq.transactions.exportPdf")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
