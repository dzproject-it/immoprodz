import { useState, useMemo } from "react";

interface Tranche {
  id: string;
  label: string;
  pourcentage: number;
  montant: number;
  echeance: string;
  statut: "payée" | "en_cours" | "à_venir";
  description: string;
}

const PLANS_TRANCHE = [
  {
    id: "standard",
    label: "Plan Standard",
    description: "Paiement classique en 3 tranches — apport, chantier, livraison",
    icon: "ri-layout-3-line",
    color: "bg-[#0A2342]/10 text-[#0A2342] border-[#0A2342]/20",
    active: "bg-[#0A2342] text-white border-[#0A2342]",
    tranches: [
      { id: "t1", label: "Apport initial", pourcentage: 20, echeance: "À la signature", statut: "payée" as const, description: "Versement à la signature de l'acte préliminaire." },
      { id: "t2", label: "Début de chantier", pourcentage: 30, echeance: "Au démarrage travaux", statut: "en_cours" as const, description: "Versement au démarrage des travaux de gros œuvre." },
      { id: "t3", label: "Mise hors d'eau", pourcentage: 30, echeance: "À la dalle dernière", statut: "à_venir" as const, description: "Versement à la mise hors d'eau du bâtiment." },
      { id: "t4", label: "Livraison des clés", pourcentage: 20, echeance: "À la réception", statut: "à_venir" as const, description: "Versement final lors de la remise des clés." },
    ],
  },
  {
    id: "cnl",
    label: "Plan CNL 5 Tranches",
    description: "Échéancier officiel CNL adapté aux logements promotionnels agréés",
    icon: "ri-government-line",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-600 text-white border-emerald-600",
    tranches: [
      { id: "t1", label: "Apport initial", pourcentage: 10, echeance: "À la signature", statut: "payée" as const, description: "10% à la signature du contrat de vente sur plan (VEFA)." },
      { id: "t2", label: "Fondations terminées", pourcentage: 15, echeance: "Fin des fondations", statut: "payée" as const, description: "15% à l'achèvement des fondations et dossiers administratifs." },
      { id: "t3", label: "Gros œuvre 50%", pourcentage: 25, echeance: "Mi-chantier", statut: "en_cours" as const, description: "25% à mi-chantier, gros œuvre avancé à 50%." },
      { id: "t4", label: "Gros œuvre achevé", pourcentage: 25, echeance: "Fin gros œuvre", statut: "à_venir" as const, description: "25% à l'achèvement complet du gros œuvre." },
      { id: "t5", label: "Livraison CNL", pourcentage: 25, echeance: "Réception officielle", statut: "à_venir" as const, description: "25% final avec procès-verbal de réception CNL." },
    ],
  },
  {
    id: "lpa",
    label: "Plan LPA Mensuel",
    description: "Location-Vente Promotionnelle — loyers mensuels progressifs vers propriété",
    icon: "ri-home-heart-line",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    active: "bg-indigo-600 text-white border-indigo-600",
    tranches: [
      { id: "t1", label: "Acompte LPA", pourcentage: 5, echeance: "À l'entrée", statut: "payée" as const, description: "Versement d'entrée (5%) pour bloquer le logement LPA." },
      { id: "t2", label: "Phase location (1-5 ans)", pourcentage: 35, echeance: "Mensualités 1–60", statut: "en_cours" as const, description: "Loyers mensuels sur 5 ans, chacun venant en déduction du prix final." },
      { id: "t3", label: "Phase acquisition (6-10 ans)", pourcentage: 35, echeance: "Mensualités 61–120", statut: "à_venir" as const, description: "Les loyers sont requalifiés en remboursement de crédit." },
      { id: "t4", label: "Levée d'option", pourcentage: 25, echeance: "Fin contrat LPA", statut: "à_venir" as const, description: "Solde final pour transfert de propriété officiel." },
    ],
  },
  {
    id: "flexible",
    label: "Plan Flexible sur mesure",
    description: "Négociez un échéancier personnalisé avec le promoteur selon vos besoins",
    icon: "ri-settings-3-line",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    active: "bg-[#C9A227] text-[#0A2342] border-[#C9A227]",
    tranches: [
      { id: "t1", label: "Réservation", pourcentage: 5, echeance: "Immédiat", statut: "payée" as const, description: "Acompte de réservation immédiat pour bloquer le logement." },
      { id: "t2", label: "1re tranche", pourcentage: 20, echeance: "Mois 1", statut: "payée" as const, description: "Premier versement lors de la signature du contrat." },
      { id: "t3", label: "2e tranche", pourcentage: 20, echeance: "Mois 6", statut: "en_cours" as const, description: "Versement intermédiaire à 6 mois." },
      { id: "t4", label: "3e tranche", pourcentage: 20, echeance: "Mois 12", statut: "à_venir" as const, description: "Versement intermédiaire à 1 an." },
      { id: "t5", label: "4e tranche", pourcentage: 20, echeance: "Mois 18", statut: "à_venir" as const, description: "Versement intermédiaire à 18 mois." },
      { id: "t6", label: "Solde livraison", pourcentage: 15, echeance: "Réception", statut: "à_venir" as const, description: "Solde final lors de la remise des clés." },
    ],
  },
];

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

const STATUT_CONFIG: Record<Tranche["statut"], { label: string; bg: string; text: string; icon: string }> = {
  "payée":    { label: "Payée", bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-checkbox-circle-fill" },
  "en_cours": { label: "En cours", bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "à_venir":  { label: "À venir", bg: "bg-gray-50", text: "text-gray-500", icon: "ri-time-line" },
};

export default function FinancementParTranche() {
  const [planId, setPlanId] = useState("standard");
  const [prixBien, setPrixBien] = useState(28000000);
  const [prixInput, setPrixInput] = useState("28000000");
  const [showDetails, setShowDetails] = useState<string | null>(null);

  const plan = PLANS_TRANCHE.find((p) => p.id === planId) ?? PLANS_TRANCHE[0];
  const tranches: Tranche[] = useMemo(() => {
    return plan.tranches.map((t) => ({
      ...t,
      montant: Math.round((prixBien * t.pourcentage) / 100),
    }));
  }, [plan, prixBien]);

  const totalPayé = tranches.filter((t) => t.statut === "payée" || t.statut === "en_cours").reduce((a, t) => a + t.montant, 0);
  const progression = (totalPayé / prixBien) * 100;

  const handlePrixChange = (v: string) => {
    setPrixInput(v);
    const n = parseInt(v.replace(/\s/g, ""), 10);
    if (!isNaN(n)) setPrixBien(n);
  };

  return (
    <div className="mt-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10">
          <i className="ri-coins-line text-[#C9A227] text-xl" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Financement par tranches
          </h2>
          <p className="text-sm text-gray-400">Simulez votre échéancier de paiement selon le dispositif</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Sélection plan + prix */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="text-sm font-bold text-[#0A2342] mb-4">Choisir le plan de paiement</h3>
            <div className="space-y-2">
              {PLANS_TRANCHE.map((p) => (
                <button key={p.id} onClick={() => setPlanId(p.id)}
                  className={`w-full flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${planId === p.id ? p.active : `border-gray-100 hover:border-gray-200 bg-white`}`}>
                  <div className={`w-9 h-9 flex items-center justify-center rounded-lg flex-shrink-0 ${planId === p.id ? "bg-white/20" : p.color.split(" ")[0]}`}>
                    <i className={`${p.icon} text-lg ${planId === p.id ? (p.id === "flexible" ? "text-[#0A2342]" : "text-white") : p.color.split(" ")[1]}`} />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-bold ${planId === p.id ? (p.id === "flexible" ? "text-[#0A2342]" : "text-white") : "text-[#0A2342]"}`}>{p.label}</p>
                    <p className={`text-[10px] leading-tight mt-0.5 ${planId === p.id ? (p.id === "flexible" ? "text-[#0A2342]/70" : "text-white/70") : "text-gray-400"}`}>{p.description}</p>
                  </div>
                  <div className={`shrink-0 text-sm font-bold ${planId === p.id ? (p.id === "flexible" ? "text-[#0A2342]" : "text-white") : "text-gray-400"}`}>
                    {plan.tranches.length}T
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="text-sm font-bold text-[#0A2342] mb-4">Prix du bien</h3>
            <div className="relative mb-2">
              <input type="text" value={prixInput} onChange={(e) => handlePrixChange(e.target.value)}
                className="w-full pl-4 pr-16 py-3 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-[#C9A227]" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">DA</span>
            </div>
            <p className="text-xs text-[#C9A227] font-semibold mb-3">{formatDZD(prixBien)}</p>
            <input type="range" min={5000000} max={100000000} step={500000} value={prixBien}
              onChange={(e) => { setPrixBien(Number(e.target.value)); setPrixInput(String(e.target.value)); }}
              className="w-full accent-[#C9A227]" />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5">
              <span>5 M DA</span><span>100 M DA</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[15000000, 28000000, 50000000].map((v) => (
                <button key={v} onClick={() => { setPrixBien(v); setPrixInput(String(v)); }}
                  className={`py-2 rounded-lg text-xs font-semibold text-center transition-colors cursor-pointer ${prixBien === v ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                  {formatDZD(v)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Échéancier */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-[#0A2342]">{plan.label}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{tranches.length} versements — Total : {formatDZD(prixBien)}</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-gray-400 uppercase tracking-wider mb-1">Progression</p>
                <p className="text-lg font-bold text-[#0A2342]">{progression.toFixed(0)}%</p>
              </div>
            </div>

            {/* Barre de progression */}
            <div className="mb-6">
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex">
                {tranches.map((t) => (
                  <div key={t.id}
                    className={`h-3 transition-all ${t.statut === "payée" ? "bg-emerald-400" : t.statut === "en_cours" ? "bg-[#C9A227]" : "bg-gray-200"}`}
                    style={{ width: `${t.pourcentage}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[9px] text-gray-400 mt-1">
                <span>{formatDZD(totalPayé)} versé</span>
                <span>{formatDZD(prixBien - totalPayé)} restant</span>
              </div>
            </div>

            {/* Tranches */}
            <div className="space-y-3">
              {tranches.map((tranche, idx) => {
                const cfg = STATUT_CONFIG[tranche.statut];
                const isOpen = showDetails === tranche.id;
                return (
                  <div key={tranche.id} className={`rounded-xl border transition-all ${tranche.statut === "payée" ? "border-emerald-100" : tranche.statut === "en_cours" ? "border-[#C9A227]/30" : "border-gray-100"}`}>
                    <button className="w-full flex items-center gap-3 p-4 cursor-pointer text-left" onClick={() => setShowDetails(isOpen ? null : tranche.id)}>
                      {/* Numéro */}
                      <div className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0 ${tranche.statut === "payée" ? "bg-emerald-50 text-emerald-600" : tranche.statut === "en_cours" ? "bg-[#C9A227]/10 text-[#C9A227]" : "bg-gray-50 text-gray-400"}`}>
                        {tranche.statut === "payée" ? <i className="ri-check-line text-sm" /> : idx + 1}
                      </div>

                      {/* Label + échéance */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#0A2342]">{tranche.label}</p>
                        <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <i className="ri-calendar-line text-[9px]" />{tranche.echeance}
                        </p>
                      </div>

                      {/* % + montant */}
                      <div className="text-right mr-2">
                        <p className="text-sm font-bold text-[#C9A227]">{tranche.pourcentage}%</p>
                        <p className="text-xs text-[#0A2342] font-semibold">{formatDZD(tranche.montant)}</p>
                      </div>

                      {/* Statut */}
                      <div className={`px-2.5 py-1 rounded-full text-[9px] font-bold flex items-center gap-1 flex-shrink-0 ${cfg.bg} ${cfg.text}`}>
                        <i className={`${cfg.icon} text-[10px]`} />
                        {cfg.label}
                      </div>

                      {/* Toggle */}
                      <i className={`ri-arrow-down-s-line text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4">
                        <div className="pl-11 pt-2 border-t border-gray-50">
                          <p className="text-xs text-gray-500 leading-relaxed">{tranche.description}</p>
                          <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <i className="ri-information-line text-[#C9A227] text-sm flex-shrink-0" />
                            <p className="text-[10px] text-gray-400">
                              Ce versement représente <strong className="text-[#0A2342]">{tranche.pourcentage}%</strong> du prix total soit <strong className="text-[#C9A227]">{formatDZD(tranche.montant)}</strong>.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Résumé */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Payé", val: formatDZD(tranches.filter((t) => t.statut === "payée").reduce((a, t) => a + t.montant, 0)), color: "text-emerald-600" },
                  { label: "En cours", val: formatDZD(tranches.filter((t) => t.statut === "en_cours").reduce((a, t) => a + t.montant, 0)), color: "text-[#C9A227]" },
                  { label: "Restant", val: formatDZD(tranches.filter((t) => t.statut === "à_venir").reduce((a, t) => a + t.montant, 0)), color: "text-gray-500" },
                ].map((row) => (
                  <div key={row.label} className="text-center p-3 bg-gray-50 rounded-xl">
                    <p className={`text-sm font-bold ${row.color}`}>{row.val}</p>
                    <p className="text-[9px] text-gray-400 uppercase tracking-wider mt-0.5">{row.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 rounded-xl border border-amber-100">
                <i className="ri-information-line text-amber-500 mt-0.5 flex-shrink-0 text-sm" />
                <p className="text-[10px] text-amber-700 leading-relaxed">
                  L'échéancier est indicatif. Les modalités exactes sont définies dans l'acte de vente ou contrat de réservation. Consultez votre promoteur et notaire pour les détails contractuels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
