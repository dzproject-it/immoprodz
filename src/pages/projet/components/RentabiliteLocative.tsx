import { useState, useMemo } from "react";

interface Props {
  prixMin: number;
  prixMax: number;
  nomProjet: string;
}

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${Math.round(n).toLocaleString("fr-DZ")} DA`;
}

const LOYERS_PAR_M2: Record<string, number> = {
  "Alger": 2500,
  "Oran": 1800,
  "Constantine": 1600,
  "Annaba": 1500,
  "Sétif": 1400,
  "Tipaza": 1700,
  "Autre": 1500,
};

const WILAYAS = Object.keys(LOYERS_PAR_M2);

export default function RentabiliteLocative({ prixMin, prixMax, nomProjet }: Props) {
  const [prixAchat, setPrixAchat] = useState(prixMin);
  const [superficie, setSuperficie] = useState(100);
  const [loyerMensuel, setLoyerMensuel] = useState(120000);
  const [wilaya, setWilaya] = useState("Alger");
  const [chargesAnnuelles, setChargesAnnuelles] = useState(80000);
  const [vacanceLocative, setVacanceLocative] = useState(5);
  const [taxeFonciere, setTaxeFonciere] = useState(30000);
  const [open, setOpen] = useState(false);

  // Suggestion de loyer basée sur wilaya + superficie
  const loyerSuggere = useMemo(() => {
    const prixM2 = LOYERS_PAR_M2[wilaya] ?? 1500;
    return Math.round(prixM2 * superficie);
  }, [wilaya, superficie]);

  const calculs = useMemo(() => {
    const loyerAnnuelBrut = loyerMensuel * 12;
    const loyerAnnuelNet = loyerAnnuelBrut * (1 - vacanceLocative / 100) - chargesAnnuelles - taxeFonciere;

    const rendementBrut = prixAchat > 0 ? (loyerAnnuelBrut / prixAchat) * 100 : 0;
    const rendementNet = prixAchat > 0 ? (loyerAnnuelNet / prixAchat) * 100 : 0;

    // TRI simplifié sur 10 ans (supposant 3% d'appréciation annuelle + revenus locatifs)
    const prixRevente10ans = prixAchat * Math.pow(1.03, 10);
    const totalRevenus = loyerAnnuelNet * 10;
    const tri = ((prixRevente10ans + totalRevenus) / prixAchat - 1) / 10 * 100;

    // Délai de récupération
    const nbAnnees = loyerAnnuelNet > 0 ? prixAchat / loyerAnnuelNet : Infinity;

    return {
      loyerAnnuelBrut,
      loyerAnnuelNet: Math.max(0, loyerAnnuelNet),
      rendementBrut,
      rendementNet,
      tri,
      nbAnnees,
      prixRevente10ans,
      totalRevenus,
    };
  }, [loyerMensuel, vacanceLocative, chargesAnnuelles, taxeFonciere, prixAchat]);

  const scoreRendement = calculs.rendementNet;
  const scoreColor = scoreRendement >= 6 ? "text-emerald-600" : scoreRendement >= 4 ? "text-[#C9A227]" : "text-rose-500";
  const scoreBg = scoreRendement >= 6 ? "bg-emerald-50 border-emerald-200" : scoreRendement >= 4 ? "bg-amber-50 border-amber-200" : "bg-rose-50 border-rose-200";
  const scoreLabel = scoreRendement >= 6 ? "Excellent" : scoreRendement >= 4 ? "Correct" : "Faible";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header cliquable */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
            <i className="ri-money-cny-circle-line text-[#C9A227] text-lg" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">Rentabilité locative</p>
            <p className="text-xs text-gray-400">Calculer le rendement d&apos;un investissement locatif</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {open && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${scoreBg} ${scoreColor}`}>
              {calculs.rendementNet.toFixed(1)}% net
            </span>
          )}
          <i className={`ri-arrow-down-s-line text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100">
          {/* Formulaire */}
          <div className="p-5 space-y-4 border-b border-gray-100 bg-[#F8F8F8]">
            <div className="grid grid-cols-2 gap-4">
              {/* Prix d'achat */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  Prix d&apos;achat
                  <span className="ml-1 font-normal text-[#C9A227] normal-case">{formatDZD(prixAchat)}</span>
                </label>
                <input
                  type="range" min={prixMin} max={prixMax} step={500000}
                  value={prixAchat} onChange={(e) => setPrixAchat(Number(e.target.value))}
                  className="w-full accent-[#C9A227]"
                />
                <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                  <span>{formatDZD(prixMin)}</span><span>{formatDZD(prixMax)}</span>
                </div>
              </div>

              {/* Superficie */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  Superficie <span className="font-normal text-[#C9A227] normal-case">{superficie} m²</span>
                </label>
                <input
                  type="range" min={40} max={300} step={5}
                  value={superficie} onChange={(e) => setSuperficie(Number(e.target.value))}
                  className="w-full accent-[#C9A227]"
                />
                <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                  <span>40 m²</span><span>300 m²</span>
                </div>
              </div>
            </div>

            {/* Wilaya + loyer */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Wilaya</label>
                <select
                  value={wilaya}
                  onChange={(e) => {
                    setWilaya(e.target.value);
                    setLoyerMensuel(Math.round((LOYERS_PAR_M2[e.target.value] ?? 1500) * superficie));
                  }}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
                >
                  {WILAYAS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  Loyer mensuel
                  <button
                    onClick={() => setLoyerMensuel(loyerSuggere)}
                    className="ml-1.5 text-[#C9A227] font-normal normal-case text-[9px] cursor-pointer hover:underline whitespace-nowrap"
                  >
                    (Suggéré: {Math.round(loyerSuggere / 1000)}k DA)
                  </button>
                </label>
                <div className="relative">
                  <input
                    type="number" value={loyerMensuel}
                    onChange={(e) => setLoyerMensuel(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A227] pr-16"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">DA/mois</span>
                </div>
              </div>
            </div>

            {/* Charges */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Charges/an</label>
                <div className="relative">
                  <input type="number" value={chargesAnnuelles}
                    onChange={(e) => setChargesAnnuelles(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Taxe foncière/an</label>
                <input type="number" value={taxeFonciere}
                  onChange={(e) => setTaxeFonciere(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C9A227]"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  Vacance <span className="text-[#C9A227]">{vacanceLocative}%</span>
                </label>
                <input type="range" min={0} max={20} step={1}
                  value={vacanceLocative} onChange={(e) => setVacanceLocative(Number(e.target.value))}
                  className="w-full accent-[#C9A227] mt-2"
                />
              </div>
            </div>
          </div>

          {/* Résultats */}
          <div className="p-5">
            {/* Score global */}
            <div className={`flex items-center gap-4 p-4 rounded-2xl border mb-5 ${scoreBg}`}>
              <div className={`text-center shrink-0`}>
                <p className={`text-3xl font-bold ${scoreColor}`}>{calculs.rendementNet.toFixed(1)}%</p>
                <p className={`text-[10px] font-bold ${scoreColor}`}>Rendement net</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold ${scoreColor}`}>{scoreLabel}</p>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {scoreRendement >= 6
                    ? "Investissement très attractif. Le bien génère un excellent revenu locatif net."
                    : scoreRendement >= 4
                    ? "Rentabilité correcte. Un bon investissement à long terme avec appréciation du capital."
                    : "Rentabilité faible. Vérifiez les hypothèses de loyer ou négociez le prix d'achat."}
                </p>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                {
                  icon: "ri-percent-line",
                  label: "Rendement brut",
                  value: `${calculs.rendementBrut.toFixed(2)}%`,
                  sub: "Avant charges",
                  color: "text-emerald-600",
                },
                {
                  icon: "ri-line-chart-line",
                  label: "TRI sur 10 ans",
                  value: `${calculs.tri.toFixed(1)}%`,
                  sub: "+3%/an appréciation",
                  color: "text-[#C9A227]",
                },
                {
                  icon: "ri-time-line",
                  label: "Retour sur invest.",
                  value: isFinite(calculs.nbAnnees) ? `${calculs.nbAnnees.toFixed(1)} ans` : "∞",
                  sub: "Délai récupération",
                  color: "text-[#0A2342]",
                },
                {
                  icon: "ri-money-cny-circle-line",
                  label: "Revenu net annuel",
                  value: formatDZD(calculs.loyerAnnuelNet),
                  sub: "Après toutes charges",
                  color: "text-emerald-600",
                },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <i className={`${kpi.icon} ${kpi.color} text-xs`} />
                    <span className="text-[9px] text-gray-400 uppercase tracking-wider">{kpi.label}</span>
                  </div>
                  <p className={`text-lg font-bold ${kpi.color}`}>{kpi.value}</p>
                  <p className="text-[9px] text-gray-400">{kpi.sub}</p>
                </div>
              ))}
            </div>

            {/* Tableau détail */}
            <div className="space-y-2">
              {[
                { label: "Loyer annuel brut", val: formatDZD(calculs.loyerAnnuelBrut), highlight: false },
                { label: "Charges annuelles", val: `- ${formatDZD(chargesAnnuelles)}`, highlight: false },
                { label: "Taxe foncière", val: `- ${formatDZD(taxeFonciere)}`, highlight: false },
                { label: "Vacance locative", val: `- ${formatDZD(calculs.loyerAnnuelBrut * vacanceLocative / 100)}`, highlight: false },
                { label: "Revenus locatifs nets/an", val: formatDZD(calculs.loyerAnnuelNet), highlight: true },
                { label: "Valeur estimée à 10 ans (+3%/an)", val: formatDZD(calculs.prixRevente10ans), highlight: false },
              ].map((row) => (
                <div key={row.label} className={`flex justify-between text-xs px-3 py-2 rounded-lg ${row.highlight ? "bg-[#0A2342]/5 font-bold" : ""}`}>
                  <span className={row.highlight ? "text-[#0A2342]" : "text-gray-400"}>{row.label}</span>
                  <span className={row.highlight ? "text-[#C9A227]" : "text-[#0A2342] font-semibold"}>{row.val}</span>
                </div>
              ))}
            </div>

            <p className="text-[9px] text-gray-300 mt-3 text-center">
              Simulation indicative. Les chiffres dépendent de la fiscalité, du marché local et de la gestion du bien.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
