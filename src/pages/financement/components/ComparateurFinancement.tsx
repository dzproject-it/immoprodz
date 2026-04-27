import { useState, useMemo } from "react";

type Dispositif = "CNL" | "LPA" | "Bancaire" | "CNEP";

interface Config {
  label: string;
  taux: number;
  color: string;
  bg: string;
  border: string;
  icon: string;
  plafond: number;
  apportMin: number;
  dureeMax: number;
  conditions: string[];
  avantages: string[];
  inconvenients: string[];
}

const CONFIGS: Record<Dispositif, Config> = {
  CNL: {
    label: "CNL",
    taux: 1,
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    icon: "ri-government-line",
    plafond: 30000000,
    apportMin: 10,
    dureeMax: 30,
    conditions: ["Être primo-accédant", "Revenus ≤ 6× SNMG", "Projet labellisé CNL", "Résidence principale"],
    avantages: ["Taux d'intérêt à 1%", "Subvention état possible", "Accompagnement dossier", "Délai de grâce 12 mois"],
    inconvenients: ["Plafond de 30M DA", "Délais administratifs longs", "Critères d'éligibilité stricts"],
  },
  LPA: {
    label: "LPA",
    taux: 3,
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: "ri-home-heart-line",
    plafond: 20000000,
    apportMin: 10,
    dureeMax: 25,
    conditions: ["Revenus modestes", "Pas propriétaire", "Projet LPA agréé", "Engagement résidence principale 5 ans"],
    avantages: ["Mensualités modérées", "Loyer vers propriété", "Accès logement rapide", "Accompagnement social"],
    inconvenients: ["Pas de vente pendant 5 ans", "Plafond bas (20M DA)", "Stock limité de logements"],
  },
  Bancaire: {
    label: "Crédit bancaire",
    taux: 7,
    color: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    icon: "ri-bank-line",
    plafond: 100000000,
    apportMin: 20,
    dureeMax: 25,
    conditions: ["Justificatif de revenus", "Taux d'endettement < 40%", "Apport ≥ 20%", "Garantie hypothécaire"],
    avantages: ["Pas de plafond strict", "Flexibilité sur le bien", "Délai rapide (1-2 mois)", "Négociable selon profil"],
    inconvenients: ["Taux le plus élevé", "Apport 20% minimum", "Coût total élevé", "Garanties importantes"],
  },
  CNEP: {
    label: "CNEP-Banque",
    taux: 4.5,
    color: "text-sky-700",
    bg: "bg-sky-50",
    border: "border-sky-200",
    icon: "ri-safe-line",
    plafond: 60000000,
    apportMin: 15,
    dureeMax: 30,
    conditions: ["Compte CNEP actif", "Épargne préalable 12 mois", "Taux d'endettement < 40%", "Bien neuf ou ancien"],
    avantages: ["Taux préférentiel CNEP", "Plafond 60M DA", "Durée jusqu'à 30 ans", "Dossier simplifié"],
    inconvenients: ["Compte CNEP obligatoire", "Épargne préalable requise", "Garanties hypothécaires"],
  },
};

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

function calcMensualite(principal: number, tauxAnnuel: number, dureeAns: number): number {
  if (principal <= 0 || dureeAns <= 0) return 0;
  const tauxMensuel = tauxAnnuel / 100 / 12;
  const n = dureeAns * 12;
  if (tauxMensuel === 0) return principal / n;
  return (principal * tauxMensuel * Math.pow(1 + tauxMensuel, n)) / (Math.pow(1 + tauxMensuel, n) - 1);
}

const DISPOSITIFS: Dispositif[] = ["CNL", "LPA", "CNEP", "Bancaire"];

export default function ComparateurFinancement() {
  const [prix, setPrix] = useState(28000000);
  const [duree, setDuree] = useState(25);
  const [apportPct, setApportPct] = useState(15);
  const [selected, setSelected] = useState<Dispositif[]>(["CNL", "LPA", "Bancaire"]);
  const [detailOpen, setDetailOpen] = useState<Dispositif | null>(null);

  const apport = Math.round(prix * apportPct / 100);
  const emprunt = Math.max(0, prix - apport);

  const results = useMemo(() => {
    return DISPOSITIFS.map((d) => {
      const cfg = CONFIGS[d];
      const mensualite = calcMensualite(emprunt, cfg.taux, duree);
      const totalRembourse = mensualite * duree * 12;
      const totalInterets = totalRembourse - emprunt;
      const eligible = prix <= cfg.plafond && apportPct >= cfg.apportMin && duree <= cfg.dureeMax;
      return { d, cfg, mensualite, totalRembourse, totalInterets, eligible };
    });
  }, [emprunt, duree, prix, apportPct]);

  const minMensualite = Math.min(...results.map((r) => r.mensualite));
  const maxMensualite = Math.max(...results.map((r) => r.mensualite));

  const toggleSelected = (d: Dispositif) => {
    setSelected((prev) =>
      prev.includes(d) ? (prev.length > 1 ? prev.filter((x) => x !== d) : prev) : [...prev, d]
    );
  };

  const filteredResults = results.filter((r) => selected.includes(r.d));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mt-8">
      {/* Header */}
      <div className="bg-[#0A2342] px-6 py-5">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
            <i className="ri-scales-3-line text-[#C9A227] text-base" />
          </div>
          <h2 className="text-white font-bold text-base">Comparateur de financement</h2>
        </div>
        <p className="text-white/50 text-xs">Comparez CNL, LPA, CNEP et crédit bancaire côte à côte</p>
      </div>

      {/* Paramètres */}
      <div className="p-6 border-b border-gray-100 bg-[#F8F8F8]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Prix */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              Prix du bien — <span className="text-[#C9A227]">{formatDZD(prix)}</span>
            </label>
            <input
              type="range"
              min={5000000}
              max={100000000}
              step={500000}
              value={prix}
              onChange={(e) => setPrix(Number(e.target.value))}
              className="w-full accent-[#C9A227]"
            />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5">
              <span>5 M</span><span>100 M</span>
            </div>
          </div>

          {/* Apport */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              Apport — <span className="text-[#C9A227]">{apportPct}% ({formatDZD(apport)})</span>
            </label>
            <input
              type="range"
              min={5}
              max={50}
              step={1}
              value={apportPct}
              onChange={(e) => setApportPct(Number(e.target.value))}
              className="w-full accent-[#C9A227]"
            />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5">
              <span>5%</span><span>50%</span>
            </div>
          </div>

          {/* Durée */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              Durée — <span className="text-[#C9A227]">{duree} ans</span>
            </label>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={duree}
              onChange={(e) => setDuree(Number(e.target.value))}
              className="w-full accent-[#C9A227]"
            />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5">
              <span>5 ans</span><span>40 ans</span>
            </div>
          </div>
        </div>

        {/* Sélecteur de dispositifs */}
        <div className="flex gap-2 mt-4 flex-wrap">
          <span className="text-xs font-semibold text-gray-400 self-center whitespace-nowrap">Comparer :</span>
          {DISPOSITIFS.map((d) => {
            const cfg = CONFIGS[d];
            const isOn = selected.includes(d);
            return (
              <button
                key={d}
                onClick={() => toggleSelected(d)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                  isOn ? `${cfg.bg} ${cfg.color} ${cfg.border}` : "border-gray-200 text-gray-400 hover:border-gray-300"
                }`}
              >
                <i className={`${cfg.icon} text-xs`} />
                {cfg.label}
                {isOn && <i className="ri-check-line text-[10px]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tableau comparatif */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider w-44">Critère</th>
              {filteredResults.map(({ d, cfg, eligible }) => (
                <th key={d} className="px-4 py-4 text-center min-w-36">
                  <div className={`inline-flex flex-col items-center gap-1.5 px-4 py-2 rounded-xl ${cfg.bg}`}>
                    <div className="flex items-center gap-1.5">
                      <i className={`${cfg.icon} ${cfg.color} text-sm`} />
                      <span className={`text-sm font-bold ${cfg.color}`}>{cfg.label}</span>
                    </div>
                    <div className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${eligible ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"}`}>
                      <i className={eligible ? "ri-check-line" : "ri-close-line"} />
                      {eligible ? "Éligible" : "Conditions non remplies"}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Mensualité */}
            <tr className="border-b border-gray-50 bg-[#F8F8F8]/50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-calendar-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Mensualité</span>
                </div>
              </td>
              {filteredResults.map(({ d, cfg, mensualite }) => {
                const isBest = mensualite === minMensualite;
                const isWorst = mensualite === maxMensualite && filteredResults.length > 1;
                return (
                  <td key={d} className="px-4 py-4 text-center">
                    <p className={`text-base font-bold ${isBest ? "text-emerald-600" : isWorst ? "text-rose-500" : cfg.color}`}>
                      {formatDZD(Math.round(mensualite))}
                    </p>
                    {isBest && filteredResults.length > 1 && (
                      <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">La moins chère</span>
                    )}
                    {/* Mini barre */}
                    <div className="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden mx-4">
                      <div
                        className={`h-1 rounded-full ${isBest ? "bg-emerald-500" : isWorst ? "bg-rose-400" : "bg-[#C9A227]"}`}
                        style={{ width: `${maxMensualite > 0 ? (mensualite / maxMensualite) * 100 : 0}%` }}
                      />
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Taux */}
            <tr className="border-b border-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-percent-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Taux d&apos;intérêt</span>
                </div>
              </td>
              {filteredResults.map(({ d, cfg }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <span className={`text-sm font-bold ${cfg.color}`}>{cfg.taux}% / an</span>
                </td>
              ))}
            </tr>

            {/* Total remboursé */}
            <tr className="border-b border-gray-50 bg-[#F8F8F8]/50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-money-cny-circle-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Total remboursé</span>
                </div>
              </td>
              {filteredResults.map(({ d, totalRembourse }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <span className="text-sm font-semibold text-[#0A2342]">{formatDZD(Math.round(totalRembourse))}</span>
                </td>
              ))}
            </tr>

            {/* Coût des intérêts */}
            <tr className="border-b border-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-arrow-up-circle-line text-rose-400 text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Coût des intérêts</span>
                </div>
              </td>
              {filteredResults.map(({ d, totalInterets }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <span className="text-sm font-semibold text-rose-500">+{formatDZD(Math.round(totalInterets))}</span>
                </td>
              ))}
            </tr>

            {/* Plafond */}
            <tr className="border-b border-gray-50 bg-[#F8F8F8]/50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-price-tag-3-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Plafond finançable</span>
                </div>
              </td>
              {filteredResults.map(({ d, cfg }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <span className="text-xs font-semibold text-gray-600">{formatDZD(cfg.plafond)}</span>
                </td>
              ))}
            </tr>

            {/* Apport min */}
            <tr className="border-b border-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-hand-coin-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Apport minimum</span>
                </div>
              </td>
              {filteredResults.map(({ d, cfg }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <span className="text-xs font-semibold text-gray-600">{cfg.apportMin}%</span>
                </td>
              ))}
            </tr>

            {/* Durée max */}
            <tr className="border-b border-gray-50 bg-[#F8F8F8]/50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-time-line text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Durée maximum</span>
                </div>
              </td>
              {filteredResults.map(({ d, cfg }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <span className="text-xs font-semibold text-gray-600">{cfg.dureeMax} ans</span>
                </td>
              ))}
            </tr>

            {/* Détails / conditions */}
            <tr>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <i className="ri-list-check-2 text-[#C9A227] text-sm" />
                  <span className="text-xs font-semibold text-gray-600">Conditions</span>
                </div>
              </td>
              {filteredResults.map(({ d }) => (
                <td key={d} className="px-4 py-4 text-center">
                  <button
                    onClick={() => setDetailOpen(detailOpen === d ? null : d)}
                    className="text-xs font-semibold text-[#C9A227] hover:underline cursor-pointer whitespace-nowrap flex items-center gap-1 mx-auto"
                  >
                    <i className={`text-xs ${detailOpen === d ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"}`} />
                    {detailOpen === d ? "Masquer" : "Voir détails"}
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Détails expandables */}
      {detailOpen && (
        <div className={`mx-6 mb-6 p-5 rounded-2xl border ${CONFIGS[detailOpen].border} ${CONFIGS[detailOpen].bg}`}>
          <div className="flex items-center gap-2 mb-4">
            <i className={`${CONFIGS[detailOpen].icon} ${CONFIGS[detailOpen].color} text-base`} />
            <h4 className={`text-sm font-bold ${CONFIGS[detailOpen].color}`}>{CONFIGS[detailOpen].label} — Détails</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Conditions</p>
              <ul className="space-y-1.5">
                {CONFIGS[detailOpen].conditions.map((c) => (
                  <li key={c} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <i className="ri-checkbox-circle-line text-emerald-500 text-xs mt-0.5 shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Avantages</p>
              <ul className="space-y-1.5">
                {CONFIGS[detailOpen].avantages.map((a) => (
                  <li key={a} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <i className="ri-add-circle-line text-emerald-500 text-xs mt-0.5 shrink-0" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Points de vigilance</p>
              <ul className="space-y-1.5">
                {CONFIGS[detailOpen].inconvenients.map((i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <i className="ri-information-line text-amber-500 text-xs mt-0.5 shrink-0" />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Footer recommandation */}
      <div className="px-6 pb-6">
        <div className="bg-[#0A2342]/5 rounded-xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
            <i className="ri-lightbulb-line text-[#C9A227] text-sm" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#0A2342] mb-1">Recommandation</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              {results.find((r) => r.eligible && r.d === "CNL")
                ? "Le dispositif CNL offre le meilleur taux (1%). Si vous êtes primo-accédant et éligible, c'est le choix optimal pour minimiser le coût total du crédit."
                : results.find((r) => r.eligible && r.d === "LPA")
                ? "Le LPA est une bonne option si vous recherchez des mensualités modérées. Vérifiez les conditions d'éligibilité avec votre promoteur."
                : "Pour votre profil, le crédit bancaire CNEP offre un bon équilibre entre taux et flexibilité. Nous vous conseillons de consulter un conseiller bancaire."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
