import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";

interface SimulateurFinancementProps {
  prixMin: number;
  prixMax: number;
  nomProjet: string;
}

type Dispositif = "CNL" | "CNEP" | "BNA" | "AADL";

interface ResultatSimulation {
  mensualite: number;
  totalRembourse: number;
  coutCredit: number;
  tauxEffectif: number;
  montantFinance: number;
  apportMinimal: number;
}

const DISPOSITIFS: Record<Dispositif, { label: string; taux: number; dureeMax: number; apportMin: number; color: string; icon: string; description: string }> = {
  CNL: {
    label: "CNL",
    taux: 1.0,
    dureeMax: 30,
    apportMin: 10,
    color: "bg-emerald-600",
    icon: "ri-government-line",
    description: "Caisse Nationale du Logement — taux 1% sur 30 ans",
  },
  CNEP: {
    label: "CNEP-Banque",
    taux: 3.5,
    dureeMax: 35,
    apportMin: 20,
    color: "bg-[#0A2342]",
    icon: "ri-bank-line",
    description: "Crédit classique CNEP — taux 3,5% sur 35 ans",
  },
  BNA: {
    label: "BNA",
    taux: 5.5,
    dureeMax: 25,
    apportMin: 20,
    color: "bg-amber-600",
    icon: "ri-bank-line",
    description: "Banque Nationale d\'Algérie — taux 5,5% sur 25 ans",
  },
  AADL: {
    label: "AADL",
    taux: 1.0,
    dureeMax: 25,
    apportMin: 25,
    color: "bg-rose-600",
    icon: "ri-home-5-line",
    description: "Location-vente AADL — taux 1% sur 25 ans",
  },
};

function formatDA(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} M DA`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(0)} K DA`;
  return `${val.toFixed(0)} DA`;
}

export default function SimulateurFinancement({ prixMin, prixMax, nomProjet }: SimulateurFinancementProps) {
  const { t } = useTranslation();
  const prixMoyen = Math.round((prixMin + prixMax) / 2);
  const [prix, setPrix] = useState(prixMoyen);
  const [apportPct, setApportPct] = useState(20);
  const [duree, setDuree] = useState(25);
  const [dispositif, setDispositif] = useState<Dispositif>("CNL");
  const [expanded, setExpanded] = useState(false);

  const config = DISPOSITIFS[dispositif];
  const apport = Math.round(prix * apportPct / 100);
  const montantFinance = prix - apport;
  const tauxMensuel = config.taux / 100 / 12;
  const nbMois = duree * 12;

  const calcMensualite = useCallback((principal: number, taux: number, n: number): number => {
    if (taux === 0) return principal / n;
    return (principal * taux * Math.pow(1 + taux, n)) / (Math.pow(1 + taux, n) - 1);
  }, []);

  const mensualite = calcMensualite(montantFinance, tauxMensuel, nbMois);
  const totalRembourse = mensualite * nbMois;
  const coutCredit = totalRembourse - montantFinance;

  const result: ResultatSimulation = {
    mensualite,
    totalRembourse,
    coutCredit,
    tauxEffectif: config.taux,
    montantFinance,
    apportMinimal: Math.round(prix * config.apportMin / 100),
  };

  const apportOk = apportPct >= config.apportMin;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center bg-emerald-50 rounded-xl">
            <i className="ri-calculator-line text-emerald-600 text-lg" />
          </div>
          <div className="text-left">
            <p className="font-bold text-[#0A2342] text-sm">{t("projet.simul.title")}</p>
            <p className="text-xs text-gray-400">{t("projet.simul.subtitle")}</p>
          </div>
        </div>
        <div className="w-7 h-7 flex items-center justify-center">
          <i className={expanded ? "ri-arrow-up-s-line text-gray-400 text-xl" : "ri-arrow-down-s-line text-gray-400 text-xl"} />
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-6 border-t border-gray-100">
          {/* Dispositif selector */}
          <div className="mt-5 mb-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t("projet.simul.dispositif")}</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(DISPOSITIFS) as Dispositif[]).map((d) => {
                const cfg = DISPOSITIFS[d];
                return (
                  <button
                    key={d}
                    onClick={() => {
                      setDispositif(d);
                      if (apportPct < cfg.apportMin) setApportPct(cfg.apportMin);
                      if (duree > cfg.dureeMax) setDuree(cfg.dureeMax);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                      dispositif === d
                        ? "border-[#C9A227] bg-[#C9A227]/10 text-[#0A2342]"
                        : "border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={cfg.icon} />
                    </div>
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5">{config.description}</p>
          </div>

          {/* Prix du bien */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-500">{t("projet.simul.prixBien")}</label>
              <span className="text-sm font-bold text-[#0A2342]">{formatDA(prix)}</span>
            </div>
            <input
              type="range"
              min={prixMin}
              max={prixMax}
              step={500000}
              value={prix}
              onChange={(e) => setPrix(Number(e.target.value))}
              className="w-full h-2 rounded-full accent-[#C9A227] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>{formatDA(prixMin)}</span>
              <span>{formatDA(prixMax)}</span>
            </div>
          </div>

          {/* Apport */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-500">
                {t("projet.simul.apport")}
                {!apportOk && (
                  <span className="ml-2 text-rose-500 font-semibold">
                    ({t("projet.simul.apportMin")} {config.apportMin}%)
                  </span>
                )}
              </label>
              <span className="text-sm font-bold text-[#0A2342]">{apportPct}% — {formatDA(apport)}</span>
            </div>
            <input
              type="range"
              min={config.apportMin}
              max={60}
              step={5}
              value={apportPct}
              onChange={(e) => setApportPct(Number(e.target.value))}
              className="w-full h-2 rounded-full accent-[#C9A227] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>{config.apportMin}%</span>
              <span>60%</span>
            </div>
          </div>

          {/* Durée */}
          <div className="mb-5">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-500">{t("projet.simul.duree")}</label>
              <span className="text-sm font-bold text-[#0A2342]">{duree} ans</span>
            </div>
            <input
              type="range"
              min={5}
              max={config.dureeMax}
              step={5}
              value={Math.min(duree, config.dureeMax)}
              onChange={(e) => setDuree(Number(e.target.value))}
              className="w-full h-2 rounded-full accent-[#C9A227] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>5 ans</span>
              <span>{config.dureeMax} {t("projet.simul.dureeMax")}</span>
            </div>
          </div>

          {/* Résultats */}
          <div className="bg-[#F5F5F5] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{t("projet.simul.montantFinance")}</span>
              <span className="text-sm font-bold text-[#0A2342]">{formatDA(result.montantFinance)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="text-xs text-gray-500">{t("projet.simul.mensualite")}</span>
              <span className="text-base font-bold text-emerald-600">{formatDA(result.mensualite)}/mois</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{t("projet.simul.coutCredit")}</span>
              <span className="text-sm font-semibold text-[#0A2342]">{formatDA(result.coutCredit)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{t("projet.simul.totalRembourse")}</span>
              <span className="text-sm font-semibold text-[#0A2342]">{formatDA(result.totalRembourse)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{t("projet.simul.taux")}</span>
              <span className="text-xs font-bold px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">{result.tauxEffectif}% / an</span>
            </div>
          </div>

          <p className="text-[10px] text-gray-400 mt-3 text-center leading-relaxed">
            {t("projet.simul.disclaimer")} <strong>{nomProjet}</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
