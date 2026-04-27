import { useState, useMemo } from "react";
import { Link } from "react-router-dom";

type Dispositif = "CNL" | "LPA" | "Bancaire";

interface SimResult {
  mensualite: number;
  totalRembourse: number;
  totalInterets: number;
}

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
  tauxLabel: string;
  avantages: string[];
  inconvenients: string[];
  conditions: string[];
  badgeColor: string;
  badgeText: string;
}

const CONFIGS: Record<Dispositif, Config> = {
  CNL: {
    label: "CNL",
    taux: 1,
    tauxLabel: "1% / an",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badgeColor: "bg-emerald-100 text-emerald-700",
    badgeText: "Meilleur taux",
    icon: "ri-government-line",
    plafond: 30_000_000,
    apportMin: 10,
    dureeMax: 30,
    avantages: ["Taux à 1% subventionné", "Délai de grâce 12 mois", "Accompagnement CNL", "Subvention état possible"],
    inconvenients: ["Plafond 30M DA", "Critères stricts", "Délais administratifs"],
    conditions: ["Primo-accédant", "Revenus ≤ 6× SNMG", "Résidence principale", "Projet labellisé CNL"],
  },
  LPA: {
    label: "LPA",
    taux: 3,
    tauxLabel: "3% / an",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    badgeColor: "bg-amber-100 text-amber-700",
    badgeText: "Revenus modestes",
    icon: "ri-home-heart-line",
    plafond: 20_000_000,
    apportMin: 10,
    dureeMax: 25,
    avantages: ["Mensualités accessibles", "Loyer → propriété", "Pas de garantie hypothécaire", "Accès rapide"],
    inconvenients: ["Plafond 20M DA", "Pas de vente < 5 ans", "Stock limité"],
    conditions: ["Revenus modestes", "Non propriétaire", "Projet LPA agréé", "Engagement 5 ans"],
  },
  Bancaire: {
    label: "Crédit bancaire",
    taux: 7,
    tauxLabel: "7% / an",
    color: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    badgeColor: "bg-rose-100 text-rose-600",
    badgeText: "Sans conditions",
    icon: "ri-bank-line",
    plafond: 100_000_000,
    apportMin: 20,
    dureeMax: 25,
    avantages: ["Pas de plafond strict", "Flexibilité sur le bien", "Délai rapide 1-2 mois", "Négociable"],
    inconvenients: ["Taux le plus élevé", "Apport 20% minimum", "Garanties importantes"],
    conditions: ["Justificatifs revenus", "Endettement < 40%", "Apport ≥ 20%", "Garantie hypothécaire"],
  },
};

const DISPOSITIFS: Dispositif[] = ["CNL", "LPA", "Bancaire"];

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${Math.round(n).toLocaleString("fr-DZ")} DA`;
}

function calcMensualite(principal: number, tauxAnnuel: number, dureeAns: number): number {
  if (principal <= 0 || dureeAns <= 0) return 0;
  const m = tauxAnnuel / 100 / 12;
  const n = dureeAns * 12;
  if (m === 0) return principal / n;
  return (principal * m * Math.pow(1 + m, n)) / (Math.pow(1 + m, n) - 1);
}

function calcResults(emprunt: number, taux: number, duree: number): SimResult {
  const mensualite = calcMensualite(emprunt, taux, duree);
  const totalRembourse = mensualite * duree * 12;
  return { mensualite, totalRembourse, totalInterets: totalRembourse - emprunt };
}

export default function SimulateurAvance() {
  const [prix, setPrix] = useState(28_000_000);
  const [apportPct, setApportPct] = useState(15);
  const [duree, setDuree] = useState(25);
  const [activeDispositif, setActiveDispositif] = useState<Dispositif>("CNL");
  const [showDetail, setShowDetail] = useState<Dispositif | null>(null);

  const apport = Math.round(prix * apportPct / 100);
  const emprunt = Math.max(0, prix - apport);

  const results = useMemo(() => {
    return DISPOSITIFS.reduce((acc, d) => {
      acc[d] = calcResults(emprunt, CONFIGS[d].taux, duree);
      return acc;
    }, {} as Record<Dispositif, SimResult>);
  }, [emprunt, duree]);

  const minMensualite = Math.min(...DISPOSITIFS.map((d) => results[d].mensualite));

  const eligibility = DISPOSITIFS.reduce((acc, d) => {
    const c = CONFIGS[d];
    acc[d] = prix <= c.plafond && apportPct >= c.apportMin && duree <= c.dureeMax;
    return acc;
  }, {} as Record<Dispositif, boolean>);

  const activeResult = results[activeDispositif];
  const activeCfg = CONFIGS[activeDispositif];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-[#0A2342] px-6 py-5">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
            <i className="ri-calculator-line text-[#C9A227] text-lg" />
          </div>
          <div>
            <h2 className="text-white font-bold text-base">Simulateur de financement avancé</h2>
            <p className="text-white/50 text-xs">Comparez CNL, LPA et Crédit bancaire en temps réel</p>
          </div>
        </div>
      </div>

      {/* Paramètres */}
      <div className="px-6 py-5 bg-[#F8F8F8] border-b border-gray-100">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between mb-2">
              <span>Prix du bien</span>
              <span className="text-[#C9A227] normal-case font-bold">{formatDZD(prix)}</span>
            </label>
            <input type="range" min={5_000_000} max={100_000_000} step={500_000}
              value={prix} onChange={(e) => setPrix(Number(e.target.value))}
              className="w-full accent-[#C9A227]" />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5"><span>5 M</span><span>100 M</span></div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between mb-2">
              <span>Apport</span>
              <span className="text-[#C9A227] normal-case font-bold">{apportPct}% — {formatDZD(apport)}</span>
            </label>
            <input type="range" min={5} max={50} step={1}
              value={apportPct} onChange={(e) => setApportPct(Number(e.target.value))}
              className="w-full accent-[#C9A227]" />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5"><span>5%</span><span>50%</span></div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between mb-2">
              <span>Durée</span>
              <span className="text-[#C9A227] normal-case font-bold">{duree} ans</span>
            </label>
            <input type="range" min={5} max={35} step={1}
              value={duree} onChange={(e) => setDuree(Number(e.target.value))}
              className="w-full accent-[#C9A227]" />
            <div className="flex justify-between text-[10px] text-gray-300 mt-0.5"><span>5 ans</span><span>35 ans</span></div>
          </div>
        </div>
      </div>

      {/* Comparaison côte à côte */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
        {DISPOSITIFS.map((d) => {
          const cfg = CONFIGS[d];
          const res = results[d];
          const isActive = activeDispositif === d;
          const isBest = res.mensualite === minMensualite;
          const eligible = eligibility[d];

          return (
            <div
              key={d}
              onClick={() => setActiveDispositif(d)}
              className={`p-6 cursor-pointer transition-all relative ${isActive ? "bg-[#0A2342]/3" : "hover:bg-gray-50/50"}`}
            >
              {isBest && (
                <div className="absolute top-3 right-3">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1 whitespace-nowrap">
                    <i className="ri-award-line" /> Moins cher
                  </span>
                </div>
              )}

              {/* Header dispositif */}
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${cfg.bg} shrink-0`}>
                  <i className={`${cfg.icon} ${cfg.color} text-lg`} />
                </div>
                <div>
                  <p className={`text-sm font-bold ${isActive ? "text-[#0A2342]" : "text-gray-700"}`}>{cfg.label}</p>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${cfg.badgeColor}`}>{cfg.badgeText}</span>
                </div>
              </div>

              {/* Mensualité */}
              <div className="mb-4">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">Mensualité</p>
                <p className={`text-2xl font-bold ${isBest ? "text-emerald-600" : "text-[#0A2342]"}`}>
                  {formatDZD(Math.round(res.mensualite))}
                </p>
                <p className="text-xs text-gray-400">/mois · {cfg.taux}% / an</p>
              </div>

              {/* Infos rapides */}
              <div className="space-y-2 mb-4">
                {[
                  { label: "Total remboursé", val: formatDZD(Math.round(res.totalRembourse)) },
                  { label: "Coût intérêts", val: formatDZD(Math.round(res.totalInterets)), highlight: true },
                  { label: "Plafond", val: formatDZD(cfg.plafond) },
                  { label: "Apport min.", val: `${cfg.apportMin}%` },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-xs">
                    <span className="text-gray-400">{row.label}</span>
                    <span className={`font-semibold ${row.highlight ? "text-rose-500" : "text-[#0A2342]"}`}>{row.val}</span>
                  </div>
                ))}
              </div>

              {/* Éligibilité */}
              <div className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${eligible ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                <i className={eligible ? "ri-check-line" : "ri-close-line"} />
                {eligible ? "Éligible avec votre profil" : "Conditions non remplies"}
              </div>

              {/* Barre mini */}
              <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-1 rounded-full transition-all duration-500 ${isBest ? "bg-emerald-500" : "bg-[#C9A227]"}`}
                  style={{ width: `${minMensualite > 0 ? (minMensualite / res.mensualite) * 100 : 0}%` }}
                />
              </div>

              {/* Détails toggle */}
              <button
                onClick={(e) => { e.stopPropagation(); setShowDetail(showDetail === d ? null : d); }}
                className="mt-3 text-[10px] font-semibold text-[#C9A227] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <i className={`text-[10px] ${showDetail === d ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"}`} />
                {showDetail === d ? "Masquer" : "Conditions & avantages"}
              </button>

              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C9A227]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Détail dispositif sélectionné */}
      {showDetail && (
        <div className={`mx-6 my-4 p-5 rounded-2xl border ${CONFIGS[showDetail].border} ${CONFIGS[showDetail].bg}`}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Conditions</p>
              <ul className="space-y-1.5">
                {CONFIGS[showDetail].conditions.map((c) => (
                  <li key={c} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <i className="ri-checkbox-circle-line text-emerald-500 text-xs mt-0.5 shrink-0" />{c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Avantages</p>
              <ul className="space-y-1.5">
                {CONFIGS[showDetail].avantages.map((a) => (
                  <li key={a} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <i className="ri-add-circle-line text-emerald-500 text-xs mt-0.5 shrink-0" />{a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Points de vigilance</p>
              <ul className="space-y-1.5">
                {CONFIGS[showDetail].inconvenients.map((i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <i className="ri-information-line text-amber-500 text-xs mt-0.5 shrink-0" />{i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Résumé actif + tableau amortissement simplifié */}
      <div className="px-6 pb-6">
        <div className="bg-[#0A2342] rounded-2xl p-5 mt-2">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${activeCfg.bg} shrink-0`}>
              <i className={`${activeCfg.icon} ${activeCfg.color} text-base`} />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Résultat — {activeCfg.label}</p>
              <p className="text-white/50 text-xs">{activeCfg.taux}% / an · {duree} ans · Apport {apportPct}%</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
            {[
              { label: "Prix du bien", val: formatDZD(prix) },
              { label: "Apport", val: formatDZD(apport) },
              { label: "Montant emprunté", val: formatDZD(emprunt) },
              { label: "Mensualité", val: formatDZD(Math.round(activeResult.mensualite)), highlight: true },
              { label: "Total remboursé", val: formatDZD(Math.round(activeResult.totalRembourse)) },
              { label: "Coût des intérêts", val: formatDZD(Math.round(activeResult.totalInterets)) },
              { label: "Taux d'intérêt", val: `${activeCfg.taux}%` },
              { label: "Durée", val: `${duree} ans` },
            ].map((row) => (
              <div key={row.label}>
                <p className="text-xs text-white/40">{row.label}</p>
                <p className={`text-sm font-bold ${row.highlight ? "text-[#C9A227]" : "text-white"} mt-0.5`}>{row.val}</p>
              </div>
            ))}
          </div>
          <Link
            to="/contact"
            className="block w-full text-center py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-calendar-check-line mr-2" />
            Prendre rendez-vous avec un conseiller
          </Link>
        </div>
      </div>
    </div>
  );
}
