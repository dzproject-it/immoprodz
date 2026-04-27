import { useState, useMemo } from "react";
import { Link } from "react-router-dom";

type Dispositif = "CNL" | "LPA" | "Bancaire";
type OngletSim = "comparatif" | "detail" | "eligibilite" | "amortissement";

interface SimResult {
  mensualite: number;
  totalRembourse: number;
  totalInterets: number;
  tauxEffectif: number;
}

interface DispositifConfig {
  label: string;
  taux: number;
  tauxLabel: string;
  color: string;
  colorBg: string;
  colorBorder: string;
  colorText: string;
  icon: string;
  plafond: number;
  apportMin: number;
  dureeMax: number;
  badgeLabel: string;
  badgeColor: string;
  avantages: string[];
  inconvenients: string[];
  conditions: string[];
  documents: string[];
}

const CONFIGS: Record<Dispositif, DispositifConfig> = {
  CNL: {
    label: "CNL",
    taux: 1,
    tauxLabel: "1% / an",
    color: "emerald",
    colorBg: "bg-emerald-50",
    colorBorder: "border-emerald-200",
    colorText: "text-emerald-700",
    icon: "ri-government-line",
    plafond: 30_000_000,
    apportMin: 10,
    dureeMax: 30,
    badgeLabel: "Meilleur taux",
    badgeColor: "bg-emerald-100 text-emerald-700",
    avantages: [
      "Taux à 1% subventionné par l'État",
      "Délai de grâce 12 mois après livraison",
      "Accompagnement CNL tout au long",
      "Subvention possible selon revenus",
      "Durée max 30 ans",
    ],
    inconvenients: [
      "Plafond limité à 30M DA",
      "Critères d'éligibilité stricts",
      "Délais administratifs longs",
      "Uniquement résidence principale",
    ],
    conditions: [
      "Être primo-accédant",
      "Revenus ≤ 6× le SNMG",
      "Destiné à la résidence principale",
      "Projet labellisé CNL uniquement",
      "Apport minimum 10%",
    ],
    documents: [
      "Attestation de travail ou fiche de paie",
      "Acte de naissance + extrait d'état civil",
      "Attestation de non-propriété",
      "Promesse de vente ou VEFA",
      "Relevés bancaires 3 derniers mois",
    ],
  },
  LPA: {
    label: "LPA",
    taux: 3,
    tauxLabel: "3% / an",
    color: "amber",
    colorBg: "bg-amber-50",
    colorBorder: "border-amber-200",
    colorText: "text-amber-700",
    icon: "ri-home-heart-line",
    plafond: 20_000_000,
    apportMin: 10,
    dureeMax: 25,
    badgeLabel: "Revenus modestes",
    badgeColor: "bg-amber-100 text-amber-700",
    avantages: [
      "Mensualités accessibles",
      "Passage locatif → propriétaire",
      "Pas de garantie hypothécaire",
      "Accès facilité pour faibles revenus",
    ],
    inconvenients: [
      "Plafond limité à 20M DA",
      "Pas de revente avant 5 ans",
      "Stock de biens LPA limité",
      "Zones géographiques restreintes",
    ],
    conditions: [
      "Revenus modestes (grille LPA)",
      "Ne pas être propriétaire",
      "Projet LPA agréé uniquement",
      "Engagement de résidence 5 ans",
      "Apport minimum 10%",
    ],
    documents: [
      "Attestation de revenu mensuel",
      "Certificat de résidence",
      "Carte nationale d'identité",
      "Acte de mariage (si applicable)",
      "Justificatif de non-propriété",
    ],
  },
  Bancaire: {
    label: "Crédit bancaire",
    taux: 7,
    tauxLabel: "7% / an",
    color: "rose",
    colorBg: "bg-rose-50",
    colorBorder: "border-rose-200",
    colorText: "text-rose-700",
    icon: "ri-bank-line",
    plafond: 100_000_000,
    apportMin: 20,
    dureeMax: 25,
    badgeLabel: "Flexible",
    badgeColor: "bg-rose-100 text-rose-600",
    avantages: [
      "Pas de plafond strict sur le montant",
      "Aucune condition sur le type de bien",
      "Délai de traitement rapide 1-2 mois",
      "Conditions négociables selon banque",
    ],
    inconvenients: [
      "Taux le plus élevé (7% et +)",
      "Apport minimum 20%",
      "Garanties importantes exigées",
      "Endettement max 40% des revenus",
    ],
    conditions: [
      "Justificatifs de revenus stables",
      "Endettement total < 40%",
      "Apport minimum 20% du prix",
      "Garantie hypothécaire obligatoire",
      "Assurance décès-invalidité",
    ],
    documents: [
      "3 dernières fiches de paie ou bilans",
      "Relevés bancaires 6 mois",
      "Titre de propriété ou compromis",
      "Estimation notariée du bien",
      "Attestation domicile récente",
    ],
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
  const tauxEffectif = taux;
  return { mensualite, totalRembourse, totalInterets: totalRembourse - emprunt, tauxEffectif };
}

function buildAmortissement(emprunt: number, tauxAnnuel: number, dureeAns: number) {
  const m = tauxAnnuel / 100 / 12;
  const n = dureeAns * 12;
  const mensualite = m === 0 ? emprunt / n : (emprunt * m * Math.pow(1 + m, n)) / (Math.pow(1 + m, n) - 1);
  const rows: { annee: number; capitalRembourse: number; interets: number; solde: number; mensualite: number }[] = [];
  let solde = emprunt;

  for (let annee = 1; annee <= Math.min(dureeAns, 30); annee++) {
    let capitalAnnee = 0;
    let interetsAnnee = 0;
    for (let mois = 0; mois < 12; mois++) {
      if (solde <= 0) break;
      const intMois = solde * m;
      const capMois = Math.min(mensualite - intMois, solde);
      interetsAnnee += intMois;
      capitalAnnee += capMois;
      solde -= capMois;
    }
    rows.push({ annee, capitalRembourse: capitalAnnee, interets: interetsAnnee, solde: Math.max(0, solde), mensualite });
  }
  return rows;
}

export default function SimulateurFinancement() {
  const [prix, setPrix] = useState(28_000_000);
  const [apportPct, setApportPct] = useState(15);
  const [duree, setDuree] = useState(25);
  const [revenuMensuel, setRevenuMensuel] = useState(150_000);
  const [activeDispositif, setActiveDispositif] = useState<Dispositif>("CNL");
  const [onglet, setOnglet] = useState<OngletSim>("comparatif");

  const apport = Math.round(prix * apportPct / 100);
  const emprunt = Math.max(0, prix - apport);

  const results = useMemo(() =>
    DISPOSITIFS.reduce((acc, d) => {
      acc[d] = calcResults(emprunt, CONFIGS[d].taux, duree);
      return acc;
    }, {} as Record<Dispositif, SimResult>),
    [emprunt, duree]
  );

  const eligibilite = useMemo(() =>
    DISPOSITIFS.reduce((acc, d) => {
      const c = CONFIGS[d];
      const apportOk = apportPct >= c.apportMin;
      const plafondOk = prix <= c.plafond;
      const dureeOk = duree <= c.dureeMax;
      const tauxEndettement = revenuMensuel > 0 ? (results[d].mensualite / revenuMensuel) * 100 : 999;
      const endettementOk = tauxEndettement <= 40;
      acc[d] = { apportOk, plafondOk, dureeOk, endettementOk, tauxEndettement, eligible: apportOk && plafondOk && dureeOk && endettementOk };
      return acc;
    }, {} as Record<Dispositif, { apportOk: boolean; plafondOk: boolean; dureeOk: boolean; endettementOk: boolean; tauxEndettement: number; eligible: boolean }>),
    [apportPct, prix, duree, results, revenuMensuel]
  );

  const minMensualite = Math.min(...DISPOSITIFS.map((d) => results[d].mensualite));
  const amortissement = useMemo(() => buildAmortissement(emprunt, CONFIGS[activeDispositif].taux, duree), [emprunt, activeDispositif, duree]);
  const activeCfg = CONFIGS[activeDispositif];
  const activeResult = results[activeDispositif];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10">
          <i className="ri-calculator-line text-[#C9A227] text-xl" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#0A2342]">Simulation de financement</h3>
          <p className="text-xs text-gray-400">Comparez CNL, LPA et crédit bancaire — calculez vos mensualités en temps réel</p>
        </div>
      </div>

      {/* Paramètres */}
      <div className="bg-[#0A2342] rounded-2xl p-6">
        <h4 className="text-white font-bold text-sm mb-5 flex items-center gap-2">
          <i className="ri-equalizer-line text-[#C9A227]" />
          Paramètres de votre projet
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Prix */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Prix du bien</label>
              <span className="text-[#C9A227] text-xs font-bold">{formatDZD(prix)}</span>
            </div>
            <input type="range" min={5_000_000} max={100_000_000} step={500_000}
              value={prix} onChange={(e) => setPrix(Number(e.target.value))}
              className="w-full accent-[#C9A227] h-1" />
            <div className="flex justify-between text-[10px] text-white/30 mt-1"><span>5M</span><span>100M</span></div>
          </div>
          {/* Apport */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Apport personnel</label>
              <span className="text-[#C9A227] text-xs font-bold">{apportPct}% — {formatDZD(apport)}</span>
            </div>
            <input type="range" min={5} max={60} step={1}
              value={apportPct} onChange={(e) => setApportPct(Number(e.target.value))}
              className="w-full accent-[#C9A227] h-1" />
            <div className="flex justify-between text-[10px] text-white/30 mt-1"><span>5%</span><span>60%</span></div>
          </div>
          {/* Durée */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Durée du prêt</label>
              <span className="text-[#C9A227] text-xs font-bold">{duree} ans</span>
            </div>
            <input type="range" min={5} max={35} step={1}
              value={duree} onChange={(e) => setDuree(Number(e.target.value))}
              className="w-full accent-[#C9A227] h-1" />
            <div className="flex justify-between text-[10px] text-white/30 mt-1"><span>5 ans</span><span>35 ans</span></div>
          </div>
          {/* Revenu */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-white/50 text-[10px] uppercase tracking-wider font-semibold">Revenu mensuel net</label>
              <span className="text-[#C9A227] text-xs font-bold">{(revenuMensuel / 1000).toFixed(0)}k DA</span>
            </div>
            <input type="range" min={50_000} max={800_000} step={10_000}
              value={revenuMensuel} onChange={(e) => setRevenuMensuel(Number(e.target.value))}
              className="w-full accent-[#C9A227] h-1" />
            <div className="flex justify-between text-[10px] text-white/30 mt-1"><span>50k</span><span>800k</span></div>
          </div>
        </div>

        {/* Résumé rapide */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-white/10">
          {[
            { label: "Montant emprunté", val: formatDZD(emprunt), icon: "ri-money-cny-circle-line" },
            { label: "Meilleure mensualité", val: formatDZD(Math.round(minMensualite)), icon: "ri-calendar-2-line" },
            { label: "Taux d'endettement min.", val: `${((minMensualite / revenuMensuel) * 100).toFixed(1)}%`, icon: "ri-percent-line" },
            { label: "Dispositif recommandé", val: DISPOSITIFS.find((d) => eligibilite[d].eligible) ?? "Aucun", icon: "ri-award-line" },
          ].map((item) => (
            <div key={item.label} className="bg-white/5 rounded-xl p-3">
              <i className={`${item.icon} text-[#C9A227] text-base`} />
              <p className="text-white font-bold text-sm mt-1">{item.val}</p>
              <p className="text-white/40 text-[10px] mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Onglets */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {[
          { key: "comparatif", label: "Comparatif", icon: "ri-bar-chart-grouped-line" },
          { key: "detail", label: "Détail", icon: "ri-file-list-3-line" },
          { key: "eligibilite", label: "Éligibilité", icon: "ri-shield-check-line" },
          { key: "amortissement", label: "Amortissement", icon: "ri-line-chart-line" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setOnglet(tab.key as OngletSim)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              onglet === tab.key ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <i className={tab.icon} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ─── COMPARATIF ─── */}
      {onglet === "comparatif" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DISPOSITIFS.map((d) => {
            const cfg = CONFIGS[d];
            const res = results[d];
            const elig = eligibilite[d];
            const isBest = res.mensualite === minMensualite;
            const isActive = activeDispositif === d;

            return (
              <div
                key={d}
                onClick={() => setActiveDispositif(d)}
                className={`relative bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all ${
                  isActive ? "border-[#C9A227]" : "border-gray-100 hover:border-gray-200"
                }`}
              >
                {isBest && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-emerald-500 text-white text-[9px] font-bold px-3 py-1 rounded-full whitespace-nowrap flex items-center gap-1">
                      <i className="ri-award-fill" /> Meilleure option
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4 mt-1">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${cfg.colorBg}`}>
                    <i className={`${cfg.icon} ${cfg.colorText} text-lg`} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0A2342]">{cfg.label}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badgeColor}`}>{cfg.badgeLabel}</span>
                  </div>
                </div>

                {/* Mensualité principale */}
                <div className="mb-4">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Mensualité estimée</p>
                  <p className={`text-2xl font-bold mt-0.5 ${isBest ? "text-emerald-600" : "text-[#0A2342]"}`}>
                    {formatDZD(Math.round(res.mensualite))}
                  </p>
                  <p className="text-[10px] text-gray-400">par mois · {cfg.tauxLabel}</p>
                </div>

                {/* Stats */}
                <div className="space-y-2 mb-4">
                  {[
                    { l: "Total remboursé", v: formatDZD(Math.round(res.totalRembourse)), warn: false },
                    { l: "Coût des intérêts", v: formatDZD(Math.round(res.totalInterets)), warn: true },
                    { l: "Apport minimum", v: `${cfg.apportMin}%` , warn: false },
                    { l: "Durée maximale", v: `${cfg.dureeMax} ans`, warn: false },
                  ].map((row) => (
                    <div key={row.l} className="flex justify-between text-xs">
                      <span className="text-gray-400">{row.l}</span>
                      <span className={`font-semibold ${row.warn ? "text-rose-500" : "text-[#0A2342]"}`}>{row.v}</span>
                    </div>
                  ))}
                </div>

                {/* Éligibilité badge */}
                <div className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl ${
                  elig.eligible ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
                }`}>
                  <i className={elig.eligible ? "ri-checkbox-circle-fill" : "ri-close-circle-line"} />
                  {elig.eligible ? "Éligible avec votre profil" : "Conditions non remplies"}
                </div>

                {/* Barre comparative */}
                <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-700 ${isBest ? "bg-emerald-500" : "bg-[#C9A227]"}`}
                    style={{ width: `${minMensualite > 0 ? Math.min(100, (minMensualite / res.mensualite) * 100) : 0}%` }}
                  />
                </div>

                {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C9A227] rounded-b-2xl" />}
              </div>
            );
          })}
        </div>
      )}

      {/* ─── DETAIL DISPOSITIF ─── */}
      {onglet === "detail" && (
        <div className="space-y-4">
          {/* Sélecteur dispositif */}
          <div className="flex gap-2">
            {DISPOSITIFS.map((d) => {
              const cfg = CONFIGS[d];
              return (
                <button
                  key={d}
                  onClick={() => setActiveDispositif(d)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeDispositif === d
                      ? `border-[#C9A227] bg-[#C9A227]/5 text-[#0A2342]`
                      : "border-gray-100 bg-white text-gray-400 hover:border-gray-200"
                  }`}
                >
                  <i className={cfg.icon} />
                  {cfg.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Résultat financier */}
            <div className="bg-[#0A2342] rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${activeCfg.colorBg}`}>
                  <i className={`${activeCfg.icon} ${activeCfg.colorText} text-lg`} />
                </div>
                <div>
                  <p className="text-white font-bold">{activeCfg.label}</p>
                  <p className="text-white/50 text-xs">{activeCfg.tauxLabel} · {duree} ans</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Mensualité", val: formatDZD(Math.round(activeResult.mensualite)), highlight: true },
                  { label: "Taux d'endettement", val: `${((activeResult.mensualite / revenuMensuel) * 100).toFixed(1)}%`, highlight: false },
                  { label: "Prix du bien", val: formatDZD(prix), highlight: false },
                  { label: "Apport", val: formatDZD(apport), highlight: false },
                  { label: "Montant emprunté", val: formatDZD(emprunt), highlight: false },
                  { label: "Total remboursé", val: formatDZD(Math.round(activeResult.totalRembourse)), highlight: false },
                  { label: "Coût intérêts", val: formatDZD(Math.round(activeResult.totalInterets)), highlight: false },
                  { label: "Durée", val: `${duree} ans`, highlight: false },
                ].map((row) => (
                  <div key={row.label} className="bg-white/5 rounded-xl p-3">
                    <p className="text-white/40 text-[10px]">{row.label}</p>
                    <p className={`font-bold text-sm mt-0.5 ${row.highlight ? "text-[#C9A227]" : "text-white"}`}>{row.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents + Avantages */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h4 className="text-sm font-bold text-[#0A2342] mb-3 flex items-center gap-2">
                  <i className="ri-checkbox-circle-line text-emerald-500" /> Avantages
                </h4>
                <ul className="space-y-2">
                  {activeCfg.avantages.map((a) => (
                    <li key={a} className="flex items-start gap-2 text-xs text-gray-600">
                      <i className="ri-check-line text-emerald-500 text-xs mt-0.5 shrink-0" /> {a}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h4 className="text-sm font-bold text-[#0A2342] mb-3 flex items-center gap-2">
                  <i className="ri-file-list-3-line text-[#C9A227]" /> Documents requis
                </h4>
                <ul className="space-y-2">
                  {activeCfg.documents.map((doc) => (
                    <li key={doc} className="flex items-start gap-2 text-xs text-gray-600">
                      <i className="ri-attachment-2 text-[#C9A227] text-xs mt-0.5 shrink-0" /> {doc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── ÉLIGIBILITÉ ─── */}
      {onglet === "eligibilite" && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <i className="ri-information-line text-amber-600 text-base mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700 leading-relaxed">
              L'éligibilité est calculée automatiquement selon vos paramètres (prix, apport, durée, revenus). 
              Pour un résultat officiel, prenez rendez-vous avec un conseiller agréé.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DISPOSITIFS.map((d) => {
              const cfg = CONFIGS[d];
              const elig = eligibilite[d];
              const checks = [
                { label: `Apport ≥ ${cfg.apportMin}%`, ok: elig.apportOk, detail: `Votre apport : ${apportPct}%` },
                { label: `Prix ≤ ${formatDZD(cfg.plafond)}`, ok: elig.plafondOk, detail: `Prix demandé : ${formatDZD(prix)}` },
                { label: `Durée ≤ ${cfg.dureeMax} ans`, ok: elig.dureeOk, detail: `Durée choisie : ${duree} ans` },
                { label: "Endettement ≤ 40%", ok: elig.endettementOk, detail: `Taux calculé : ${elig.tauxEndettement.toFixed(1)}%` },
              ];

              return (
                <div key={d} className={`bg-white rounded-2xl border-2 p-5 ${elig.eligible ? "border-emerald-200" : "border-gray-100"}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${cfg.colorBg}`}>
                      <i className={`${cfg.icon} ${cfg.colorText} text-lg`} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0A2342]">{cfg.label}</p>
                      <div className={`flex items-center gap-1 text-[10px] font-bold ${elig.eligible ? "text-emerald-600" : "text-rose-500"}`}>
                        <i className={elig.eligible ? "ri-checkbox-circle-fill" : "ri-close-circle-fill"} />
                        {elig.eligible ? "ÉLIGIBLE" : "NON ÉLIGIBLE"}
                      </div>
                    </div>
                  </div>

                  {/* Checklist */}
                  <div className="space-y-3">
                    {checks.map((check) => (
                      <div key={check.label} className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 flex items-center justify-center rounded-full shrink-0 mt-0.5 ${check.ok ? "bg-emerald-100" : "bg-rose-100"}`}>
                          <i className={`${check.ok ? "ri-check-line text-emerald-600" : "ri-close-line text-rose-500"} text-[10px]`} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#0A2342]">{check.label}</p>
                          <p className={`text-[10px] ${check.ok ? "text-gray-400" : "text-rose-500"}`}>{check.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Score visuel */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-gray-400">Score d'éligibilité</span>
                      <span className="text-[10px] font-bold text-[#0A2342]">
                        {checks.filter((c) => c.ok).length}/{checks.length}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-700 ${
                          checks.filter((c) => c.ok).length === 4 ? "bg-emerald-500" :
                          checks.filter((c) => c.ok).length >= 2 ? "bg-amber-400" : "bg-rose-400"
                        }`}
                        style={{ width: `${(checks.filter((c) => c.ok).length / 4) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="bg-[#0A2342] rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
              <i className="ri-customer-service-2-line text-[#C9A227] text-2xl" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-white font-bold">Un conseiller peut optimiser votre plan</p>
              <p className="text-white/50 text-xs mt-0.5">Étude gratuite et sans engagement — résultats sous 48h</p>
            </div>
            <Link
              to="/contact"
              className="shrink-0 flex items-center gap-2 px-5 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-calendar-check-line" />
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      )}

      {/* ─── AMORTISSEMENT ─── */}
      {onglet === "amortissement" && (
        <div className="space-y-4">
          {/* Sélecteur */}
          <div className="flex gap-2 flex-wrap">
            {DISPOSITIFS.map((d) => {
              const cfg = CONFIGS[d];
              return (
                <button
                  key={d}
                  onClick={() => setActiveDispositif(d)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeDispositif === d ? "border-[#C9A227] bg-[#C9A227]/5 text-[#0A2342]" : "border-gray-100 bg-white text-gray-400"
                  }`}
                >
                  <i className={cfg.icon} />
                  {cfg.label}
                </button>
              );
            })}
          </div>

          {/* Graphique en barres annuelles */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h4 className="text-sm font-bold text-[#0A2342] mb-4">
              Répartition capital / intérêts par année — {activeCfg.label}
            </h4>
            <div className="overflow-x-auto">
              <div className="flex items-end gap-1 h-32 min-w-max pb-2">
                {amortissement.map((row) => {
                  const total = row.capitalRembourse + row.interets;
                  const capPct = total > 0 ? (row.capitalRembourse / total) * 100 : 50;
                  const intPct = 100 - capPct;
                  return (
                    <div key={row.annee} className="flex flex-col items-center gap-0.5 group" title={`Année ${row.annee}`}>
                      <div className="w-6 flex flex-col justify-end h-24 rounded-t overflow-hidden cursor-pointer">
                        <div
                          className="w-full bg-rose-300 transition-all group-hover:opacity-80"
                          style={{ height: `${intPct}%` }}
                          title={`Intérêts : ${formatDZD(Math.round(row.interets))}`}
                        />
                        <div
                          className="w-full bg-[#C9A227] transition-all group-hover:opacity-80"
                          style={{ height: `${capPct}%` }}
                          title={`Capital : ${formatDZD(Math.round(row.capitalRembourse))}`}
                        />
                      </div>
                      <span className="text-[8px] text-gray-400">{row.annee}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-[#C9A227]" />
                <span className="text-[10px] text-gray-500">Capital remboursé</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-rose-300" />
                <span className="text-[10px] text-gray-500">Intérêts payés</span>
              </div>
            </div>
          </div>

          {/* Tableau */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-5 gap-0 text-[10px] font-bold text-gray-400 uppercase tracking-wider px-5 py-3 border-b border-gray-100 bg-gray-50">
              <span>Année</span>
              <span className="text-right">Mensualité</span>
              <span className="text-right">Capital</span>
              <span className="text-right">Intérêts</span>
              <span className="text-right">Solde restant</span>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {amortissement.map((row, idx) => (
                <div
                  key={row.annee}
                  className={`grid grid-cols-5 gap-0 text-xs px-5 py-3 border-b border-gray-50 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}
                >
                  <span className="font-bold text-[#0A2342]">An {row.annee}</span>
                  <span className="text-right text-gray-600">{formatDZD(Math.round(row.mensualite))}</span>
                  <span className="text-right text-[#C9A227] font-semibold">{formatDZD(Math.round(row.capitalRembourse))}</span>
                  <span className="text-right text-rose-400">{formatDZD(Math.round(row.interets))}</span>
                  <span className="text-right text-[#0A2342] font-bold">{formatDZD(Math.round(row.solde))}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
