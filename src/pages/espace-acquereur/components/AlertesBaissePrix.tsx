import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";
import { sendBaissePrix } from "@/services/emailService";

const STORAGE_KEY = "immopromdz_alertes_baisse_prix";

interface AlerteBaisse {
  projetId: string;
  projetNom: string;
  prixSuivi: number; // prix au moment de l'ajout
  prixActuel: number;
  dateAjout: string;
  active: boolean;
  historique: { date: string; prix: number; variation: number }[];
}

function getAlertes(): AlerteBaisse[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* empty */ }
  // Données mock par défaut
  return [
    {
      projetId: "1",
      projetNom: "Résidence Les Jasmin",
      prixSuivi: 30000000,
      prixActuel: 28000000,
      dateAjout: "01/03/2026",
      active: true,
      historique: [
        { date: "01/03/2026", prix: 30000000, variation: 0 },
        { date: "15/03/2026", prix: 29500000, variation: -1.67 },
        { date: "01/04/2026", prix: 29000000, variation: -1.69 },
        { date: "15/04/2026", prix: 28000000, variation: -3.45 },
      ],
    },
    {
      projetId: "3",
      projetNom: "Les Terrasses de Constantine",
      prixSuivi: 45000000,
      prixActuel: 45000000,
      dateAjout: "10/03/2026",
      active: true,
      historique: [
        { date: "10/03/2026", prix: 45000000, variation: 0 },
        { date: "25/03/2026", prix: 45000000, variation: 0 },
        { date: "10/04/2026", prix: 45000000, variation: 0 },
      ],
    },
    {
      projetId: "6",
      projetNom: "Résidence Annaba Bay",
      prixSuivi: 38000000,
      prixActuel: 40000000,
      dateAjout: "05/04/2026",
      active: true,
      historique: [
        { date: "05/04/2026", prix: 38000000, variation: 0 },
        { date: "15/04/2026", prix: 39000000, variation: 2.63 },
        { date: "22/04/2026", prix: 40000000, variation: 2.56 },
      ],
    },
  ];
}

function saveAlertes(list: AlerteBaisse[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(1)} M DA`;
}

function MiniChart({ historique }: { historique: AlerteBaisse["historique"] }) {
  if (historique.length < 2) return null;
  const prices = historique.map((h) => h.prix);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const w = 120;
  const h = 40;
  const pts = historique.map((item, i) => {
    const x = (i / (historique.length - 1)) * w;
    const y = h - ((item.prix - min) / range) * (h - 8) - 4;
    return `${x},${y}`;
  });
  const lastPrix = historique[historique.length - 1].prix;
  const firstPrix = historique[0].prix;
  const isDown = lastPrix < firstPrix;
  const color = isDown ? "#10b981" : lastPrix > firstPrix ? "#ef4444" : "#C9A227";

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {historique.map((item, i) => {
        const x = (i / (historique.length - 1)) * w;
        const y = h - ((item.prix - min) / range) * (h - 8) - 4;
        return (
          <circle key={i} cx={x} cy={y} r="3" fill={color} />
        );
      })}
    </svg>
  );
}

export default function AlertesBaissePrix() {
  const { t } = useTranslation();
  const [alertes, setAlertes] = useState<AlerteBaisse[]>(getAlertes);
  const [selectedAlerte, setSelectedAlerte] = useState<AlerteBaisse | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addProjetId, setAddProjetId] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    saveAlertes(alertes);
  }, [alertes]);

  const projetsDisponibles = projets.filter(
    (p) => !alertes.some((a) => a.projetId === p.id)
  );

  const handleAdd = () => {
    if (!addProjetId) return;
    const projet = projets.find((p) => p.id === addProjetId);
    if (!projet) return;
    const prixRef = projet.prixMin;
    const nouvelle: AlerteBaisse = {
      projetId: projet.id,
      projetNom: projet.nom,
      prixSuivi: prixRef,
      prixActuel: prixRef,
      dateAjout: new Date().toLocaleDateString("fr-DZ"),
      active: true,
      historique: [{ date: new Date().toLocaleDateString("fr-DZ"), prix: prixRef, variation: 0 }],
    };
    setAlertes((prev) => [nouvelle, ...prev]);
    setShowAddModal(false);
    setAddProjetId("");
    setToastMsg(`Alerte ajoutée pour ${projet.nom}`);
    setShowToast(true);
    
    // Envoi email de confirmation
    sendBaissePrix({
      nom: "Kamel",
      projet: projet.nom,
      bien: "Appartement F3",
      ancienPrix: formatDZD(prixRef),
      nouveauPrix: formatDZD(prixRef),
      reduction: "0%",
      wilaya: projet.wilaya,
      lien: `${window.location.origin}/projet/${projet.id}`,
    }, "kamel@exemple.dz").then((res) => {
      if (res.success) {
        setToastMsg(`Alerte activée + email envoyé`);
      }
    });
    
    setTimeout(() => setShowToast(false), 3000);
  };

  const toggleActive = (projetId: string) => {
    setAlertes((prev) => prev.map((a) => a.projetId === projetId ? { ...a, active: !a.active } : a));
  };

  const removeAlerte = (projetId: string) => {
    setAlertes((prev) => prev.filter((a) => a.projetId !== projetId));
    if (selectedAlerte?.projetId === projetId) setSelectedAlerte(null);
  };

  const baisses = alertes.filter((a) => a.prixActuel < a.prixSuivi);
  const hausses = alertes.filter((a) => a.prixActuel > a.prixSuivi);
  const stables = alertes.filter((a) => a.prixActuel === a.prixSuivi);

  return (
    <div className="space-y-6">

      {/* Toast */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 bg-[#0A2342] text-white rounded-xl animate-fade-in">
          <i className="ri-notification-badge-line text-[#C9A227]" />
          <span className="text-sm font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-arrow-down-line text-emerald-500" />
            {t("acq.baisse.title")}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("acq.baisse.subtitle")}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-add-line" />
          {t("acq.baisse.follow")}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("acq.baisse.kpi.drops"), value: baisses.length, icon: "ri-arrow-down-line", color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: t("acq.baisse.kpi.stable"), value: stables.length, icon: "ri-subtract-line", color: "text-gray-500", bg: "bg-gray-50" },
          { label: t("acq.baisse.kpi.rises"), value: hausses.length, icon: "ri-arrow-up-line", color: "text-rose-500", bg: "bg-rose-50" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} mx-auto mb-2`}>
              <i className={`${kpi.icon} ${kpi.color} text-lg`} />
            </div>
            <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Bannière baisses */}
      {baisses.length > 0 && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-100 shrink-0">
              <i className="ri-arrow-down-circle-line text-emerald-600 text-lg" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-800">
                {baisses.length} {t("acq.baisse.detected")}
              </p>
              <p className="text-xs text-emerald-600 mt-0.5">
                {baisses.map((b) => {
                  const diff = ((b.prixActuel - b.prixSuivi) / b.prixSuivi * 100).toFixed(1);
                  return `${b.projetNom} (${diff}%)`;
                }).join(" · ")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Liste des alertes */}
      {alertes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
            <i className="ri-line-chart-line text-gray-300 text-3xl" />
          </div>
          <p className="text-sm font-semibold text-gray-400 mb-1">{t("acq.baisse.empty.title")}</p>
          <p className="text-xs text-gray-300 mb-4">{t("acq.baisse.empty.desc")}</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap hover:bg-[#b8911e] transition-colors"
          >
            <i className="ri-add-line" /> {t("acq.baisse.empty.cta")}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {alertes.map((alerte) => {
            const variation = ((alerte.prixActuel - alerte.prixSuivi) / alerte.prixSuivi) * 100;
            const isDown = variation < 0;
            const isUp = variation > 0;
            const isSelected = selectedAlerte?.projetId === alerte.projetId;
            const projet = projets.find((p) => p.id === alerte.projetId);

            return (
              <div key={alerte.projetId} className={`bg-white rounded-2xl border-2 overflow-hidden transition-all ${isSelected ? "border-[#C9A227]" : "border-gray-100"} ${!alerte.active ? "opacity-60" : ""}`}>
                <div
                  className="flex items-center gap-4 p-5 cursor-pointer"
                  onClick={() => setSelectedAlerte(isSelected ? null : alerte)}
                >
                  {/* Image projet */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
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
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-bold text-[#0A2342] truncate">{alerte.projetNom}</p>
                      {isDown && (
                        <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full">
                          <i className="ri-arrow-down-line" /> {t("acq.baisse.badge.drop")}
                        </span>
                      )}
                      {isUp && (
                        <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-full">
                          <i className="ri-arrow-up-line" /> {t("acq.baisse.badge.rise")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs text-gray-400">
                        {t("acq.baisse.trackedFrom")} : <strong className="text-[#0A2342]">{formatDZD(alerte.prixSuivi)}</strong>
                      </span>
                      <span className="text-xs text-gray-300">→</span>
                      <span className={`text-xs font-bold ${isDown ? "text-emerald-600" : isUp ? "text-rose-500" : "text-gray-500"}`}>
                        {formatDZD(alerte.prixActuel)}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">{t("acq.baisse.addedOn")} {alerte.dateAjout}</p>
                  </div>

                  {/* Variation + mini chart */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className={`px-3 py-1.5 rounded-xl text-sm font-bold ${isDown ? "bg-emerald-50 text-emerald-700" : isUp ? "bg-rose-50 text-rose-600" : "bg-gray-50 text-gray-500"}`}>
                      {variation === 0 ? t("acq.baisse.stable") : `${variation > 0 ? "+" : ""}${variation.toFixed(1)}%`}
                    </div>
                    <MiniChart historique={alerte.historique} />
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleActive(alerte.projetId)}
                      className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${alerte.active ? "bg-[#C9A227]" : "bg-gray-200"}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${alerte.active ? "translate-x-4" : "translate-x-0.5"}`} />
                    </button>
                    <button
                      onClick={() => removeAlerte(alerte.projetId)}
                      className="w-9 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <i className="ri-delete-bin-line text-sm" />
                    </button>
                  </div>
                </div>

                {/* Détail historique */}
                {isSelected && (
                  <div className="border-t border-gray-100 p-5 bg-gray-50/50">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider flex items-center gap-1.5">
                        <i className="ri-history-line text-[#C9A227]" />
                        {t("acq.baisse.history")}
                      </h4>
                      {projet && (
                        <Link
                          to={`/projet/${projet.id}`}
                          className="flex items-center gap-1.5 text-xs text-[#C9A227] font-semibold hover:underline"
                        >
                          <i className="ri-external-link-line" />
                          {t("acq.baisse.viewProject")}
                        </Link>
                      )}
                    </div>

                    {/* Timeline prix */}
                    <div className="space-y-2">
                      {alerte.historique.map((h, i) => {
                        const isLast = i === alerte.historique.length - 1;
                        const varPct = h.variation;
                        return (
                          <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${isLast ? "bg-white border border-[#C9A227]/20" : "bg-white/60"}`}>
                            <div className={`w-2 h-2 rounded-full shrink-0 ${varPct < 0 ? "bg-emerald-500" : varPct > 0 ? "bg-rose-500" : "bg-gray-300"}`} />
                            <span className="text-xs text-gray-400 w-24 shrink-0">{h.date}</span>
                            <span className="text-xs font-bold text-[#0A2342] flex-1">{formatDZD(h.prix)}</span>
                            {varPct !== 0 && (
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${varPct < 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                                {varPct > 0 ? "+" : ""}{varPct.toFixed(2)}%
                              </span>
                            )}
                            {isLast && <span className="text-[10px] text-[#C9A227] font-bold">{t("acq.baisse.current")}</span>}
                          </div>
                        );
                      })}
                    </div>

                    {/* Économie potentielle */}
                    {isDown && (
                      <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                        <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-1">
                          <i className="ri-money-dollar-circle-line" />
                          {t("acq.baisse.savings")}
                        </p>
                        <p className="text-lg font-bold text-emerald-700">
                          {formatDZD(alerte.prixSuivi - alerte.prixActuel)}
                        </p>
                        <p className="text-xs text-emerald-600 mt-0.5">
                          {t("acq.baisse.savingsDesc")} ({formatDZD(alerte.prixSuivi)})
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Info */}
      <div className="flex items-start gap-3 p-4 bg-[#0A2342]/5 rounded-xl">
        <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
          <i className="ri-information-line text-[#0A2342] text-sm" />
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          {t("acq.baisse.info")}
        </p>
      </div>

      {/* Modal ajout */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                <i className="ri-add-circle-line text-[#C9A227]" />
                {t("acq.baisse.follow")}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-2">{t("acq.baisse.modal.select")}</label>
                {projetsDisponibles.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">{t("acq.baisse.modal.allFollowed")}</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {projetsDisponibles.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setAddProjetId(p.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer text-left ${addProjetId === p.id ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-[#C9A227]/30"}`}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                          <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#0A2342] truncate">{p.nom}</p>
                          <p className="text-xs text-gray-400">{p.commune}, {p.wilaya}</p>
                          <p className="text-xs font-semibold text-[#C9A227] mt-0.5">
                            {t("acq.baisse.modal.from")} {(p.prixMin / 1_000_000).toFixed(0)} M DA
                          </p>
                        </div>
                        {addProjetId === p.id && (
                          <div className="w-6 h-6 flex items-center justify-center rounded-full bg-[#C9A227] shrink-0">
                            <i className="ri-check-line text-white text-xs" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t("acq.baisse.modal.cancel")}
                </button>
                <button
                  onClick={handleAdd}
                  disabled={!addProjetId}
                  className="flex-1 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                >
                  <i className="ri-notification-line mr-1" />
                  {t("acq.baisse.modal.activate")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
