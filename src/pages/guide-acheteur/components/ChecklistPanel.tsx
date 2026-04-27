import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface CheckItem {
  id: string;
  label: string;
  priority?: "high" | "medium" | "low";
}

interface CheckCategory {
  titre: string;
  stepId: number;
  icon: string;
  items: CheckItem[];
}

const CHECKLIST: CheckCategory[] = [
  {
    titre: "Avant la visite",
    stepId: 1,
    icon: "ri-search-eye-line",
    items: [
      { id: "c1", label: "Définir mon budget total (apport + crédit)", priority: "high" },
      { id: "c2", label: "Lister mes critères prioritaires (surface, étage, wilaya)", priority: "high" },
      { id: "c3", label: "Vérifier mon éligibilité CNL ou LPA", priority: "high" },
      { id: "c4", label: "Prendre contact avec une banque pour simulation préliminaire", priority: "medium" },
      { id: "c5", label: "Visiter au moins 3 projets différents", priority: "medium" },
      { id: "c6", label: "Sauvegarder mes favoris sur la plateforme", priority: "low" },
    ],
  },
  {
    titre: "Due diligence",
    stepId: 2,
    icon: "ri-shield-check-line",
    items: [
      { id: "c7", label: "Demander le permis de construire (PC)", priority: "high" },
      { id: "c8", label: "Vérifier l'extrait cadastral auprès de l'APC", priority: "high" },
      { id: "c9", label: "Contrôler les projets livrés du promoteur", priority: "high" },
      { id: "c10", label: "Demander le cahier des charges complet", priority: "medium" },
      { id: "c11", label: "Consulter la DLEP de la wilaya", priority: "medium" },
      { id: "c12", label: "Vérifier l'affiliation à une association professionnelle", priority: "low" },
    ],
  },
  {
    titre: "Financement",
    stepId: 3,
    icon: "ri-bank-card-line",
    items: [
      { id: "c13", label: "Constituer mon dossier bancaire complet", priority: "high" },
      { id: "c14", label: "Obtenir une attestation de financement", priority: "high" },
      { id: "c15", label: "Comparer au moins 2 offres bancaires", priority: "medium" },
      { id: "c16", label: "Préparer les 3 dernières fiches de paie", priority: "high" },
      { id: "c17", label: "Rassembler les relevés bancaires des 6 derniers mois", priority: "medium" },
    ],
  },
  {
    titre: "Contrat de réservation",
    stepId: 4,
    icon: "ri-file-text-line",
    items: [
      { id: "c18", label: "Faire relire le contrat par un juriste ou notaire", priority: "high" },
      { id: "c19", label: "Vérifier les clauses de livraison et pénalités de retard", priority: "high" },
      { id: "c20", label: "Négocier l'échéancier de paiement", priority: "medium" },
      { id: "c21", label: "Obtenir un reçu officiel de versement de l'acompte", priority: "high" },
    ],
  },
  {
    titre: "Acte notarié",
    stepId: 5,
    icon: "ri-government-line",
    items: [
      { id: "c22", label: "Choisir ou valider le notaire", priority: "medium" },
      { id: "c23", label: "Prévoir 5–7% du prix pour les frais notariaux", priority: "high" },
      { id: "c24", label: "Préparer les documents d'état civil", priority: "high" },
      { id: "c25", label: "Inscrire le bien au registre foncier (cadastre)", priority: "high" },
    ],
  },
  {
    titre: "Remise des clés",
    stepId: 6,
    icon: "ri-key-2-line",
    items: [
      { id: "c26", label: "Réaliser un état des lieux complet (PV de réception)", priority: "high" },
      { id: "c27", label: "Consigner toutes les réserves par écrit", priority: "high" },
      { id: "c28", label: "Obtenir la garantie décennale du promoteur", priority: "high" },
      { id: "c29", label: "Souscrire l'assurance habitation", priority: "medium" },
      { id: "c30", label: "Vérifier la conformité avec les plans contractuels", priority: "medium" },
    ],
  },
];

const STORAGE_KEY = "guide_acheteur_checklist";

function loadChecklist(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

interface Props {
  activeStepId?: number;
}

export default function ChecklistPanel({ activeStepId }: Props) {
  const { t } = useTranslation();
  const [checked, setChecked] = useState<Record<string, boolean>>(loadChecklist);
  const [filterStep, setFilterStep] = useState<number | "all">(activeStepId ?? "all");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
  }, [checked]);

  useEffect(() => {
    if (activeStepId !== undefined) setFilterStep(activeStepId);
  }, [activeStepId]);

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const allItems = CHECKLIST.flatMap((c) => c.items);
  const totalDone = allItems.filter((i) => checked[i.id]).length;
  const totalAll = allItems.length;
  const pct = Math.round((totalDone / totalAll) * 100);

  const visibleCats = filterStep === "all"
    ? CHECKLIST
    : CHECKLIST.filter((c) => c.stepId === filterStep);

  const resetAll = () => setChecked({});

  const PRIORITY_CFG = {
    high: { label: t("guide.checklist.priority.high"), bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500" },
    medium: { label: t("guide.checklist.priority.medium"), bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-400" },
    low: { label: t("guide.checklist.priority.low"), bg: "bg-gray-50", text: "text-gray-500", dot: "bg-gray-300" },
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#0A2342]">{t("guide.checklist.title")}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{totalDone}/{totalAll} {t("guide.checklist.progress")}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="19" fill="none" stroke="#f3f4f6" strokeWidth="4" />
                <circle cx="24" cy="24" r="19" fill="none"
                  stroke={pct === 100 ? "#10b981" : "#C9A227"}
                  strokeWidth="4"
                  strokeDasharray={`${2 * Math.PI * 19}`}
                  strokeDashoffset={`${2 * Math.PI * 19 * (1 - pct / 100)}`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 0.5s ease" }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-[#0A2342]">{pct}%</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
          <div
            className="h-2 rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: pct === 100 ? "#10b981" : "linear-gradient(90deg, #0A2342, #C9A227)",
            }}
          />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 flex-wrap">
          <button onClick={() => setFilterStep("all")}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${filterStep === "all" ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
            {t("guide.checklist.all")}
          </button>
          {CHECKLIST.map((c) => {
            const catDone = c.items.filter((i) => checked[i.id]).length;
            const catAll = c.items.length;
            return (
              <button key={c.stepId} onClick={() => setFilterStep(c.stepId)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${filterStep === c.stepId ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                <i className={`${c.icon} text-[10px]`} />
                {t("guide.checklist.step")} {c.stepId}
                {catDone === catAll && <i className="ri-check-line text-emerald-400 text-[10px]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Items */}
      {visibleCats.map((cat) => {
        const catDone = cat.items.filter((i) => checked[i.id]).length;
        const catAll = cat.items.length;
        const catPct = Math.round((catDone / catAll) * 100);

        return (
          <div key={cat.stepId} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Cat header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-50 bg-gray-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5">
                  <i className={`${cat.icon} text-[#0A2342] text-sm`} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0A2342]">{cat.titre}</p>
                  <p className="text-[10px] text-gray-400">{t("guide.checklist.step")} {cat.stepId}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-1.5 rounded-full bg-[#C9A227] transition-all duration-500"
                    style={{ width: `${catPct}%` }} />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${catDone === catAll ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                  {catDone}/{catAll}
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="divide-y divide-gray-50">
              {cat.items.map((item) => {
                const isDone = !!checked[item.id];
                const pCfg = item.priority ? PRIORITY_CFG[item.priority] : null;
                return (
                  <button key={item.id} onClick={() => toggle(item.id)}
                    className="w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-gray-50/50 transition-colors cursor-pointer group">
                    {/* Checkbox */}
                    <div className={`w-5 h-5 flex items-center justify-center rounded border-2 shrink-0 transition-all duration-200 ${isDone ? "bg-emerald-500 border-emerald-500" : "border-gray-300 group-hover:border-[#C9A227]"}`}>
                      {isDone && <i className="ri-check-line text-white text-[10px]" />}
                    </div>
                    {/* Label */}
                    <span className={`flex-1 text-xs leading-relaxed transition-all ${isDone ? "line-through text-gray-400" : "text-gray-700"}`}>
                      {item.label}
                    </span>
                    {/* Priority badge */}
                    {pCfg && item.priority !== "low" && !isDone && (
                      <span className={`flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${pCfg.bg} ${pCfg.text}`}>
                        <span className={`w-1 h-1 rounded-full ${pCfg.dot}`} />
                        {pCfg.label}
                      </span>
                    )}
                    {isDone && <i className="ri-check-double-line text-emerald-500 text-xs shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Reset */}
      {totalDone > 0 && (
        <button onClick={resetAll}
          className="w-full py-2.5 border border-dashed border-gray-200 rounded-xl text-xs text-gray-400 hover:border-rose-300 hover:text-rose-400 transition-colors cursor-pointer">
          <i className="ri-refresh-line mr-1.5" />
          {t("guide.checklist.reset")}
        </button>
      )}
    </div>
  );
}
