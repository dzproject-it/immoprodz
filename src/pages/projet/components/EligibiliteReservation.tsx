import { useState } from "react";

interface EligibiliteReservationProps {
  prixMin: number;
  prixMax: number;
  nomProjet: string;
  conformiteCNL: boolean;
  conformiteLPA: boolean;
}

type Etape = "intro" | "revenus" | "apport" | "dossier" | "resultat";

interface FormData {
  revenuMensuel: number;
  nombrePersonnes: number;
  apportDisponible: number;
  cdi: boolean;
  fonctionnaire: boolean;
  ancienneteEmploi: number;
  fichierBancaire: boolean;
  dettesEnCours: boolean;
  montantDettes: number;
  typeFinancement: "cash" | "credit" | "tranche";
}

function formatDA(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)} M DA`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(0)} K DA`;
  return `${val.toFixed(0)} DA`;
}

const CRITERES_SCORING = {
  revenuSuffisant: 25,
  apportSuffisant: 25,
  situationProfStable: 20,
  anciennete: 10,
  fichierBancairePropre: 15,
  pasDettes: 5,
};

export default function EligibiliteReservation({
  prixMin,
  prixMax,
  nomProjet,
  conformiteCNL,
  conformiteLPA,
}: EligibiliteReservationProps) {
  const [expanded, setExpanded] = useState(false);
  const [etape, setEtape] = useState<Etape>("intro");
  const [form, setForm] = useState<FormData>({
    revenuMensuel: 80000,
    nombrePersonnes: 3,
    apportDisponible: 2000000,
    cdi: false,
    fonctionnaire: false,
    ancienneteEmploi: 2,
    fichierBancaire: true,
    dettesEnCours: false,
    montantDettes: 0,
    typeFinancement: "tranche",
  });

  const prixMoyen = Math.round((prixMin + prixMax) / 2);
  const apportMinRecommande = Math.round(prixMoyen * 0.1);
  const revenuMinRecommande = Math.round(prixMoyen / 300);

  const calculerScore = (): { score: number; details: Record<string, boolean>; eligible: boolean; niveau: string } => {
    const details: Record<string, boolean> = {
      revenuSuffisant: form.revenuMensuel >= revenuMinRecommande,
      apportSuffisant: form.apportDisponible >= apportMinRecommande,
      situationProfStable: form.cdi || form.fonctionnaire,
      anciennete: form.ancienneteEmploi >= 2,
      fichierBancairePropre: form.fichierBancaire,
      pasDettes: !form.dettesEnCours || form.montantDettes < form.revenuMensuel * 3,
    };

    const score = Object.entries(details).reduce((acc, [key, val]) => {
      return acc + (val ? CRITERES_SCORING[key as keyof typeof CRITERES_SCORING] : 0);
    }, 0);

    let niveau = "Faible";
    let eligible = false;
    if (score >= 80) { niveau = "Excellent"; eligible = true; }
    else if (score >= 60) { niveau = "Bon"; eligible = true; }
    else if (score >= 40) { niveau = "Moyen"; eligible = false; }

    return { score, details, eligible, niveau };
  };

  const result = calculerScore();

  const niveauColor = {
    Excellent: "text-emerald-600",
    Bon: "text-[#C9A227]",
    Moyen: "text-orange-500",
    Faible: "text-rose-600",
  }[result.niveau] || "text-rose-600";

  const niveauBg = {
    Excellent: "bg-emerald-50 border-emerald-200",
    Bon: "bg-[#C9A227]/10 border-[#C9A227]/30",
    Moyen: "bg-orange-50 border-orange-200",
    Faible: "bg-rose-50 border-rose-200",
  }[result.niveau] || "bg-rose-50 border-rose-200";

  const resetForm = () => {
    setEtape("intro");
    setForm({
      revenuMensuel: 80000,
      nombrePersonnes: 3,
      apportDisponible: 2000000,
      cdi: false,
      fonctionnaire: false,
      ancienneteEmploi: 2,
      fichierBancaire: true,
      dettesEnCours: false,
      montantDettes: 0,
      typeFinancement: "tranche",
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center bg-violet-50 rounded-xl">
            <i className="ri-checkbox-circle-line text-violet-600 text-lg" />
          </div>
          <div className="text-left">
            <p className="font-bold text-[#0A2342] text-sm">Puis-je réserver ?</p>
            <p className="text-xs text-gray-400">Vérifiez votre éligibilité en 2 minutes</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {etape === "resultat" && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${result.eligible ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"}`}>
              {result.eligible ? "Éligible" : "Non éligible"}
            </span>
          )}
          <div className="w-7 h-7 flex items-center justify-center">
            <i className={expanded ? "ri-arrow-up-s-line text-gray-400 text-xl" : "ri-arrow-down-s-line text-gray-400 text-xl"} />
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100">
          {/* Étape intro */}
          {etape === "intro" && (
            <div className="p-5 space-y-4">
              <div className={`rounded-xl p-4 border ${niveauBg}`}>
                <p className="text-xs text-gray-500 mb-1">Projet sélectionné</p>
                <p className="font-bold text-[#0A2342] text-sm">{nomProjet}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                  <span><i className="ri-price-tag-3-line text-[#C9A227] mr-1" />{formatDA(prixMin)} → {formatDA(prixMax)}</span>
                  <span><i className="ri-bank-line text-[#C9A227] mr-1" />Apport min. recommandé : {formatDA(apportMinRecommande)}</span>
                </div>
                {(conformiteCNL || conformiteLPA) && (
                  <div className="flex gap-2 mt-2">
                    {conformiteCNL && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">Éligible CNL</span>}
                    {conformiteLPA && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">Éligible LPA</span>}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider">Ce que nous allons vérifier</h4>
                {[
                  { icon: "ri-money-dollar-circle-line", label: "Vos revenus mensuels vs. capacité de remboursement" },
                  { icon: "ri-safe-line", label: "Votre apport personnel disponible" },
                  { icon: "ri-briefcase-4-line", label: "Votre situation professionnelle et ancienneté" },
                  { icon: "ri-bank-line", label: "Votre fichier bancaire et dettes en cours" },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-2.5">
                    <div className="w-7 h-7 flex items-center justify-center bg-violet-50 rounded-lg flex-shrink-0">
                      <i className={`${item.icon} text-violet-600 text-sm`} />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{item.label}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setEtape("revenus")}
                className="w-full py-3 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 transition-colors cursor-pointer whitespace-nowrap text-sm"
              >
                <i className="ri-play-circle-line mr-2" />
                Démarrer la simulation
              </button>
              <p className="text-[10px] text-gray-400 text-center">Simulation gratuite et confidentielle — données non sauvegardées</p>
            </div>
          )}

          {/* Étape revenus */}
          {etape === "revenus" && (
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex gap-1">
                  {["revenus", "apport", "dossier"].map((e, i) => (
                    <div key={e} className={`h-1.5 w-8 rounded-full ${i === 0 ? "bg-violet-600" : "bg-gray-200"}`} />
                  ))}
                </div>
                <span className="text-xs text-gray-400">Étape 1/3 — Revenus</span>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-gray-600">Revenu mensuel net du foyer</label>
                  <span className="text-sm font-bold text-[#0A2342]">{form.revenuMensuel.toLocaleString("fr-DZ")} DA</span>
                </div>
                <input
                  type="range" min={20000} max={500000} step={5000}
                  value={form.revenuMensuel}
                  onChange={(e) => setForm({ ...form, revenuMensuel: Number(e.target.value) })}
                  className="w-full h-2 rounded-full accent-violet-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>20 000 DA</span><span>500 000 DA</span>
                </div>
                {form.revenuMensuel < revenuMinRecommande ? (
                  <p className="text-xs text-rose-500 mt-1.5 flex items-center gap-1">
                    <i className="ri-alert-line" />
                    Revenu insuffisant. Minimum recommandé : {revenuMinRecommande.toLocaleString("fr-DZ")} DA/mois
                  </p>
                ) : (
                  <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                    <i className="ri-check-line" />
                    Revenu compatible avec ce projet
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 mb-2 block">Nombre de personnes dans le foyer</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      onClick={() => setForm({ ...form, nombrePersonnes: n })}
                      className={`w-10 h-10 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                        form.nombrePersonnes === n
                          ? "bg-violet-600 text-white"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 mb-2 block">Mode de financement envisagé</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: "cash" as const, label: "Comptant", icon: "ri-coins-line" },
                    { val: "tranche" as const, label: "Par tranches", icon: "ri-pie-chart-line" },
                    { val: "credit" as const, label: "Crédit", icon: "ri-bank-line" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      onClick={() => setForm({ ...form, typeFinancement: opt.val })}
                      className={`flex flex-col items-center gap-1 py-3 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                        form.typeFinancement === opt.val
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={opt.icon} />
                      </div>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setEtape("apport")}
                className="w-full py-3 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 transition-colors cursor-pointer whitespace-nowrap text-sm"
              >
                Suivant <i className="ri-arrow-right-line ml-1" />
              </button>
            </div>
          )}

          {/* Étape apport */}
          {etape === "apport" && (
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex gap-1">
                  {["revenus", "apport", "dossier"].map((e, i) => (
                    <div key={e} className={`h-1.5 w-8 rounded-full ${i <= 1 ? "bg-violet-600" : "bg-gray-200"}`} />
                  ))}
                </div>
                <span className="text-xs text-gray-400">Étape 2/3 — Apport</span>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-gray-600">Apport disponible</label>
                  <span className="text-sm font-bold text-[#0A2342]">{formatDA(form.apportDisponible)}</span>
                </div>
                <input
                  type="range" min={0} max={prixMax} step={500000}
                  value={form.apportDisponible}
                  onChange={(e) => setForm({ ...form, apportDisponible: Number(e.target.value) })}
                  className="w-full h-2 rounded-full accent-violet-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>0 DA</span><span>{formatDA(prixMax)}</span>
                </div>
              </div>

              {/* Infographie apport */}
              <div className="bg-[#F8F8F8] rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Votre apport</span>
                  <span className="font-bold text-violet-600">{formatDA(form.apportDisponible)}</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-3 bg-violet-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (form.apportDisponible / prixMoyen) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>0%</span>
                  <span className="text-violet-600 font-semibold">{Math.round((form.apportDisponible / prixMoyen) * 100)}% du prix moyen</span>
                  <span>100%</span>
                </div>

                <div className="pt-2 border-t border-gray-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Apport min. recommandé (10%)</span>
                    <span className={`font-semibold ${form.apportDisponible >= apportMinRecommande ? "text-emerald-600" : "text-rose-500"}`}>
                      {formatDA(apportMinRecommande)}
                      {form.apportDisponible >= apportMinRecommande ? " ✓" : " ✗"}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Reste à financer</span>
                    <span className="font-semibold text-[#0A2342]">{formatDA(Math.max(0, prixMoyen - form.apportDisponible))}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setEtape("revenus")}
                  className="flex-1 py-3 border border-gray-200 text-gray-500 font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-sm"
                >
                  <i className="ri-arrow-left-line mr-1" /> Retour
                </button>
                <button
                  onClick={() => setEtape("dossier")}
                  className="flex-[2] py-3 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 transition-colors cursor-pointer text-sm"
                >
                  Suivant <i className="ri-arrow-right-line ml-1" />
                </button>
              </div>
            </div>
          )}

          {/* Étape dossier */}
          {etape === "dossier" && (
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex gap-1">
                  {["revenus", "apport", "dossier"].map((_, i) => (
                    <div key={i} className="h-1.5 w-8 rounded-full bg-violet-600" />
                  ))}
                </div>
                <span className="text-xs text-gray-400">Étape 3/3 — Dossier</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 mb-2 block">Situation professionnelle</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: "cdi", label: "CDI / Contrat long", icon: "ri-briefcase-4-line" },
                    { key: "fonctionnaire", label: "Fonctionnaire", icon: "ri-government-line" },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setForm({ ...form, [opt.key]: !form[opt.key as keyof FormData] })}
                      className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                        form[opt.key as keyof FormData]
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className={opt.icon} />
                      </div>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-gray-600">Ancienneté dans l&apos;emploi</label>
                  <span className="text-sm font-bold text-[#0A2342]">{form.ancienneteEmploi} an{form.ancienneteEmploi > 1 ? "s" : ""}</span>
                </div>
                <input
                  type="range" min={0} max={30} step={1}
                  value={form.ancienneteEmploi}
                  onChange={(e) => setForm({ ...form, ancienneteEmploi: Number(e.target.value) })}
                  className="w-full h-2 rounded-full accent-violet-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>0 ans</span><span>30 ans</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setForm({ ...form, fichierBancaire: !form.fichierBancaire })}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                    form.fichierBancaire ? "border-emerald-300 bg-emerald-50" : "border-rose-300 bg-rose-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center">
                      <i className={`${form.fichierBancaire ? "ri-shield-check-line text-emerald-600" : "ri-shield-cross-line text-rose-500"} text-base`} />
                    </div>
                    <span className="text-xs font-semibold text-[#0A2342]">Fichier bancaire propre (sans incident)</span>
                  </div>
                  <span className={`text-xs font-bold ${form.fichierBancaire ? "text-emerald-600" : "text-rose-500"}`}>
                    {form.fichierBancaire ? "Oui" : "Non"}
                  </span>
                </button>

                <button
                  onClick={() => setForm({ ...form, dettesEnCours: !form.dettesEnCours })}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                    form.dettesEnCours ? "border-orange-300 bg-orange-50" : "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center">
                      <i className={`ri-exchange-line ${form.dettesEnCours ? "text-orange-500" : "text-gray-400"} text-base`} />
                    </div>
                    <span className="text-xs font-semibold text-[#0A2342]">Dettes ou crédits en cours</span>
                  </div>
                  <span className={`text-xs font-bold ${form.dettesEnCours ? "text-orange-500" : "text-gray-400"}`}>
                    {form.dettesEnCours ? "Oui" : "Non"}
                  </span>
                </button>

                {form.dettesEnCours && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-semibold text-gray-600">Montant total des dettes</label>
                      <span className="text-sm font-bold text-[#0A2342]">{formatDA(form.montantDettes)}</span>
                    </div>
                    <input
                      type="range" min={0} max={5000000} step={100000}
                      value={form.montantDettes}
                      onChange={(e) => setForm({ ...form, montantDettes: Number(e.target.value) })}
                      className="w-full h-2 rounded-full accent-orange-500 cursor-pointer"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setEtape("apport")}
                  className="flex-1 py-3 border border-gray-200 text-gray-500 font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-sm"
                >
                  <i className="ri-arrow-left-line mr-1" /> Retour
                </button>
                <button
                  onClick={() => setEtape("resultat")}
                  className="flex-[2] py-3 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 transition-colors cursor-pointer text-sm"
                >
                  <i className="ri-search-line mr-1" /> Vérifier mon éligibilité
                </button>
              </div>
            </div>
          )}

          {/* Résultats */}
          {etape === "resultat" && (
            <div className="p-5 space-y-4">
              {/* Score principal */}
              <div className={`rounded-2xl border-2 p-5 text-center ${niveauBg}`}>
                <div className="relative inline-flex items-center justify-center mb-3">
                  <svg viewBox="0 0 80 80" className="w-20 h-20">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                    <circle
                      cx="40" cy="40" r="32" fill="none"
                      stroke={result.score >= 80 ? "#059669" : result.score >= 60 ? "#C9A227" : result.score >= 40 ? "#f97316" : "#dc2626"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${(result.score / 100) * 201} 201`}
                      transform="rotate(-90 40 40)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-xl font-black ${niveauColor}`}>{result.score}</span>
                    <span className="text-[9px] text-gray-400">/100</span>
                  </div>
                </div>
                <p className={`text-lg font-black ${niveauColor}`}>{result.niveau}</p>
                <p className={`text-sm font-bold mt-1 ${result.eligible ? "text-emerald-700" : "text-rose-600"}`}>
                  {result.eligible ? "✓ Éligible à la réservation" : "✗ Dossier à renforcer"}
                </p>
                <p className="text-xs text-gray-500 mt-1">{nomProjet}</p>
              </div>

              {/* Détail critères */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider">Analyse détaillée</h4>
                {[
                  { key: "revenuSuffisant", label: "Revenus suffisants", poids: 25, detail: `Min. recommandé : ${revenuMinRecommande.toLocaleString("fr-DZ")} DA/mois` },
                  { key: "apportSuffisant", label: "Apport minimum disponible", poids: 25, detail: `Min. 10% du prix — ${formatDA(apportMinRecommande)}` },
                  { key: "situationProfStable", label: "Situation professionnelle stable", poids: 20, detail: "CDI ou fonctionnaire requis" },
                  { key: "anciennete", label: "Ancienneté suffisante (≥2 ans)", poids: 10, detail: "Minimum 2 ans dans l'emploi" },
                  { key: "fichierBancairePropre", label: "Fichier bancaire sans incident", poids: 15, detail: "Aucun rejet ou impayé bancaire" },
                  { key: "pasDettes", label: "Endettement maîtrisé", poids: 5, detail: "Dettes < 3 fois le revenu mensuel" },
                ].map((crit) => (
                  <div
                    key={crit.key}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${
                      result.details[crit.key] ? "bg-emerald-50" : "bg-rose-50"
                    }`}
                  >
                    <div className={`w-6 h-6 flex items-center justify-center rounded-full flex-shrink-0 ${
                      result.details[crit.key] ? "bg-emerald-500" : "bg-rose-400"
                    }`}>
                      <i className={`${result.details[crit.key] ? "ri-check-line" : "ri-close-line"} text-white text-xs`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-semibold ${result.details[crit.key] ? "text-emerald-800" : "text-rose-700"}`}>
                        {crit.label}
                      </p>
                      <p className="text-[10px] text-gray-500 truncate">{crit.detail}</p>
                    </div>
                    <span className={`text-xs font-bold flex-shrink-0 ${result.details[crit.key] ? "text-emerald-600" : "text-gray-300"}`}>
                      +{crit.poids}
                    </span>
                  </div>
                ))}
              </div>

              {/* Recommandations */}
              {!result.eligible && (
                <div className="bg-[#0A2342]/5 rounded-xl p-4">
                  <h4 className="text-xs font-bold text-[#0A2342] mb-2 flex items-center gap-1.5">
                    <i className="ri-lightbulb-line text-[#C9A227]" />
                    Pour améliorer votre dossier
                  </h4>
                  <ul className="space-y-1.5">
                    {!result.details.revenuSuffisant && (
                      <li className="text-xs text-gray-600 flex items-start gap-2">
                        <i className="ri-arrow-right-s-line text-[#C9A227] flex-shrink-0 mt-0.5" />
                        Augmenter les revenus du foyer ou choisir un bien moins cher
                      </li>
                    )}
                    {!result.details.apportSuffisant && (
                      <li className="text-xs text-gray-600 flex items-start gap-2">
                        <i className="ri-arrow-right-s-line text-[#C9A227] flex-shrink-0 mt-0.5" />
                        Constituer un apport minimum de {formatDA(apportMinRecommande)}
                      </li>
                    )}
                    {!result.details.situationProfStable && (
                      <li className="text-xs text-gray-600 flex items-start gap-2">
                        <i className="ri-arrow-right-s-line text-[#C9A227] flex-shrink-0 mt-0.5" />
                        Stabiliser votre situation avec un CDI ou poste fonctionnaire
                      </li>
                    )}
                    {!result.details.fichierBancairePropre && (
                      <li className="text-xs text-gray-600 flex items-start gap-2">
                        <i className="ri-arrow-right-s-line text-[#C9A227] flex-shrink-0 mt-0.5" />
                        Régulariser votre situation bancaire auprès de votre banque
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {result.eligible && (
                <button className="w-full py-3 bg-[#0A2342] text-white font-bold rounded-xl hover:bg-[#0d2d54] transition-colors cursor-pointer text-sm">
                  <i className="ri-calendar-check-line mr-2" />
                  Prendre rendez-vous pour réserver
                </button>
              )}

              <button
                onClick={resetForm}
                className="w-full py-2.5 border border-gray-200 text-gray-500 font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-sm"
              >
                <i className="ri-refresh-line mr-1" /> Recommencer la simulation
              </button>

              <p className="text-[10px] text-gray-400 text-center">Simulation indicative — non contractuelle. Consultez un conseiller pour un avis personnalisé.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
