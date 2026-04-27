import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";

const WILAYAS_DATA: Record<string, { tauxAnnuel: number; label: string; tendance: "hausse" | "stable" | "baisse"; region: string }> = {
  "Alger": { tauxAnnuel: 7.2, label: "Forte demande, marché tendu", tendance: "hausse", region: "Centre" },
  "Oran": { tauxAnnuel: 5.8, label: "Croissance soutenue", tendance: "hausse", region: "Ouest" },
  "Constantine": { tauxAnnuel: 4.9, label: "Marché dynamique", tendance: "hausse", region: "Est" },
  "Annaba": { tauxAnnuel: 5.1, label: "Bord de mer, forte valorisation", tendance: "hausse", region: "Est" },
  "Sétif": { tauxAnnuel: 4.5, label: "Pôle économique en expansion", tendance: "hausse", region: "Est" },
  "Tipaza": { tauxAnnuel: 6.3, label: "Zone balnéaire prisée", tendance: "hausse", region: "Centre" },
  "Blida": { tauxAnnuel: 4.2, label: "Périphérie d'Alger", tendance: "stable", region: "Centre" },
  "Tizi Ouzou": { tauxAnnuel: 3.8, label: "Marché en développement", tendance: "stable", region: "Centre" },
  "Béjaïa": { tauxAnnuel: 4.0, label: "Côte et montagne", tendance: "stable", region: "Est" },
  "Batna": { tauxAnnuel: 3.5, label: "Marché régional stable", tendance: "stable", region: "Est" },
  "Tlemcen": { tauxAnnuel: 3.9, label: "Ville historique", tendance: "stable", region: "Ouest" },
  "Mostaganem": { tauxAnnuel: 4.1, label: "Côte ouest", tendance: "stable", region: "Ouest" },
  "Médéa": { tauxAnnuel: 3.2, label: "Marché en croissance lente", tendance: "stable", region: "Centre" },
  "Chlef": { tauxAnnuel: 3.0, label: "Marché émergent", tendance: "stable", region: "Ouest" },
  "Ouargla": { tauxAnnuel: 2.5, label: "Marché pétrolier", tendance: "baisse", region: "Sud" },
  "Ghardaïa": { tauxAnnuel: 2.8, label: "Marché touristique", tendance: "stable", region: "Sud" },
};

const TYPES_BIENS: Record<string, { multiplicateur: number; label: string; icon: string }> = {
  "F2": { multiplicateur: 1.05, label: "Appartement F2", icon: "ri-home-2-line" },
  "F3": { multiplicateur: 1.08, label: "Appartement F3", icon: "ri-home-3-line" },
  "F4": { multiplicateur: 1.10, label: "Appartement F4", icon: "ri-home-4-line" },
  "F5+": { multiplicateur: 1.12, label: "Grand appartement F5+", icon: "ri-home-5-line" },
  "Duplex": { multiplicateur: 1.15, label: "Duplex", icon: "ri-building-2-line" },
  "Villa": { multiplicateur: 1.18, label: "Villa individuelle", icon: "ri-home-heart-line" },
  "Local commercial": { multiplicateur: 0.95, label: "Local commercial", icon: "ri-store-2-line" },
  "Terrain": { multiplicateur: 1.20, label: "Terrain constructible", icon: "ri-landscape-line" },
};

const GAMMES: Record<string, { multiplicateur: number }> = {
  "Économique": { multiplicateur: 0.95 },
  "Promotionnel": { multiplicateur: 1.0 },
  "Haut standing": { multiplicateur: 1.08 },
};

const SCENARIOS = [
  { label: "Pessimiste", coeff: 0.6, color: "text-rose-500", bg: "bg-rose-50", border: "border-rose-200" },
  { label: "Réaliste", coeff: 1.0, color: "text-[#0A2342]", bg: "bg-[#0A2342]/5", border: "border-[#0A2342]/20" },
  { label: "Optimiste", coeff: 1.4, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
];

function formatDZD(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} Mrd DA`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${Math.round(n).toLocaleString("fr-DZ")} DA`;
}

function formatPct(n: number): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

export default function SimulateurPlusValuePage() {
  const { t } = useTranslation();
  const [wilaya, setWilaya] = useState("Alger");
  const [typeBien, setTypeBien] = useState("F3");
  const [gamme, setGamme] = useState("Promotionnel");
  const [prixAchat, setPrixAchat] = useState(25000000);
  const [duree, setDuree] = useState(10);
  const [fraisAchat, setFraisAchat] = useState(3);
  const [travauxRenovation, setTravauxRenovation] = useState(0);
  const [activeScenario, setActiveScenario] = useState(1);

  const wilayaData = WILAYAS_DATA[wilaya];
  const typeBienData = TYPES_BIENS[typeBien];
  const gammeData = GAMMES[gamme];

  const calculs = useMemo(() => {
    const tauxBase = wilayaData.tauxAnnuel / 100;
    const multType = typeBienData.multiplicateur;
    const multGamme = gammeData.multiplicateur;
    const tauxEffectif = tauxBase * multType * multGamme;

    const coutTotal = prixAchat * (1 + fraisAchat / 100) + travauxRenovation;

    return SCENARIOS.map((sc) => {
      const taux = tauxEffectif * sc.coeff;
      const prixRevente = prixAchat * Math.pow(1 + taux, duree);
      const plusValue = prixRevente - coutTotal;
      const plusValuePct = ((prixRevente - coutTotal) / coutTotal) * 100;
      const roi = (plusValue / coutTotal) * 100;

      // Évolution annuelle
      const evolution = Array.from({ length: duree + 1 }, (_, i) => ({
        annee: new Date().getFullYear() + i,
        valeur: prixAchat * Math.pow(1 + taux, i),
      }));

      return {
        ...sc,
        taux: taux * 100,
        prixRevente,
        plusValue,
        plusValuePct,
        roi,
        evolution,
      };
    });
  }, [wilaya, typeBien, gamme, prixAchat, duree, fraisAchat, travauxRenovation]);

  const activeCalc = calculs[activeScenario];
  const maxValeur = Math.max(...activeCalc.evolution.map((e) => e.valeur));

  const TENDANCE_CFG = {
    hausse: { icon: "ri-arrow-up-line", color: "text-emerald-600", bg: "bg-emerald-50", label: "En hausse" },
    stable: { icon: "ri-subtract-line", color: "text-amber-600", bg: "bg-amber-50", label: "Stable" },
    baisse: { icon: "ri-arrow-down-line", color: "text-rose-500", bg: "bg-rose-50", label: "En baisse" },
  };

  const tendanceCfg = TENDANCE_CFG[wilayaData.tendance];

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-24 pb-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-4 animate-[fadeInDown_0.4s_ease]">
            <Link to="/" className="text-white/40 hover:text-white/70 text-sm transition-colors cursor-pointer">{t("sim.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line text-white/30 text-sm" />
            <span className="text-white/70 text-sm">{t("sim.breadcrumb.page")}</span>
          </div>
          <div className="flex items-start gap-4 flex-wrap animate-[fadeInUp_0.5s_ease]">
            <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 shrink-0">
              <i className="ri-line-chart-line text-[#C9A227] text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{t("sim.hero.title")}</h1>
              <p className="text-white/50 text-sm mt-1">{t("sim.hero.subtitle")}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 animate-[fadeInUp_0.6s_ease]">
            {[
              { label: t("sim.hero.stat.hausse"), val: "+4.8%/an", icon: "ri-line-chart-line", color: "text-emerald-400" },
              { label: t("sim.hero.stat.best"), val: "Alger +7.2%", icon: "ri-award-line", color: "text-[#C9A227]" },
              { label: t("sim.hero.stat.duree"), val: "7–12 ans", icon: "ri-time-line", color: "text-white/70" },
              { label: t("sim.hero.stat.wilayas"), val: "16 wilayas", icon: "ri-map-pin-line", color: "text-white/70" },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center">
                <i className={`${s.icon} ${s.color} text-xl`} />
                <p className="text-white font-bold text-lg mt-1">{s.val}</p>
                <p className="text-white/40 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Formulaire */}
          <div className="lg:col-span-2 space-y-4 reveal">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                <i className="ri-settings-3-line text-[#C9A227]" /> {t("sim.form.title")}
              </h2>

              {/* Wilaya */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("sim.form.wilaya")}</label>
                <select
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
                >
                  {Object.keys(WILAYAS_DATA).map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
                <div className={`flex items-center gap-2 mt-2 px-3 py-2 rounded-lg ${tendanceCfg.bg}`}>
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <i className={`${tendanceCfg.icon} ${tendanceCfg.color} text-sm`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold ${tendanceCfg.color}`}>{tendanceCfg.label} · {wilayaData.tauxAnnuel}%/an</p>
                    <p className="text-[10px] text-gray-500">{wilayaData.label}</p>
                  </div>
                </div>
              </div>

              {/* Type de bien */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("sim.form.typeBien")}</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(TYPES_BIENS).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => setTypeBien(key)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer text-left ${typeBien === key ? "border-[#C9A227] bg-[#C9A227]/5 text-[#0A2342]" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                    >
                      <i className={`${val.icon} text-sm ${typeBien === key ? "text-[#C9A227]" : "text-gray-400"}`} />
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gamme */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("sim.form.gamme")}</label>
                <div className="flex gap-2">
                  {Object.keys(GAMMES).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGamme(g)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${gamme === g ? "border-[#0A2342] bg-[#0A2342] text-white" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prix d'achat */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                  {t("sim.form.prixAchat")} <span className="text-[#C9A227] font-normal normal-case">{formatDZD(prixAchat)}</span>
                </label>
                <input
                  type="range" min={3000000} max={150000000} step={500000}
                  value={prixAchat} onChange={(e) => setPrixAchat(Number(e.target.value))}
                  className="w-full accent-[#C9A227]"
                />
                <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                  <span>3 M DA</span><span>150 M DA</span>
                </div>
              </div>

              {/* Durée */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                  {t("sim.form.duree")} <span className="text-[#C9A227] font-normal normal-case">{duree} {t("sim.form.dureeUnit")}</span>
                </label>
                <input
                  type="range" min={1} max={25} step={1}
                  value={duree} onChange={(e) => setDuree(Number(e.target.value))}
                  className="w-full accent-[#C9A227]"
                />
                <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                  <span>1 {t("sim.form.dureeUnit")}</span><span>25 {t("sim.form.dureeUnit")}</span>
                </div>
              </div>

              {/* Frais */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                    {t("sim.form.frais")} <span className="text-[#C9A227]">{fraisAchat}%</span>
                  </label>
                  <input
                    type="range" min={0} max={10} step={0.5}
                    value={fraisAchat} onChange={(e) => setFraisAchat(Number(e.target.value))}
                    className="w-full accent-[#C9A227]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("sim.form.travaux")}</label>
                  <input
                    type="number"
                    value={travauxRenovation}
                    onChange={(e) => setTravauxRenovation(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
              </div>
            </div>

            {/* Comparaison wilayas */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider mb-3">{t("sim.form.topWilayas")}</h3>
              <div className="space-y-2">
                {Object.entries(WILAYAS_DATA)
                  .sort((a, b) => b[1].tauxAnnuel - a[1].tauxAnnuel)
                  .slice(0, 6)
                  .map(([w, data]) => (
                    <button
                      key={w}
                      onClick={() => setWilaya(w)}
                      className={`w-full flex items-center gap-3 cursor-pointer rounded-lg px-2 py-1.5 transition-colors ${wilaya === w ? "bg-[#C9A227]/10" : "hover:bg-gray-50"}`}
                    >
                      <span className={`text-xs font-bold w-16 text-left ${wilaya === w ? "text-[#C9A227]" : "text-gray-600"}`}>{w}</span>
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-1.5 rounded-full bg-[#C9A227]"
                          style={{ width: `${(data.tauxAnnuel / 8) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-emerald-600 w-12 text-right">+{data.tauxAnnuel}%</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Résultats */}
          <div className="lg:col-span-3 space-y-4">
            {/* Scénarios */}
            <div className="grid grid-cols-3 gap-3 reveal">
              {calculs.map((sc, idx) => (
                <button
                  key={sc.label}
                  onClick={() => setActiveScenario(idx)}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-left ${activeScenario === idx ? `${sc.border} ${sc.bg}` : "border-gray-100 bg-white hover:border-gray-200"}`}
                >
                  <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${activeScenario === idx ? sc.color : "text-gray-400"}`}>{sc.label}</p>
                  <p className={`text-lg font-bold ${activeScenario === idx ? sc.color : "text-gray-600"}`}>{formatPct(sc.plusValuePct)}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{formatDZD(sc.prixRevente)}</p>
                  <p className="text-[10px] text-gray-400">{sc.taux.toFixed(1)}%/an</p>
                </button>
              ))}
            </div>

            {/* Résultat principal */}
            <div className="bg-[#0A2342] rounded-2xl p-6 text-white reveal">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div>
                  <p className="text-white/50 text-xs">{t("sim.result.scenario")} {activeCalc.label.toLowerCase()} · {duree} {t("sim.result.duree")}</p>
                  <p className="text-white/70 text-sm">{wilaya} · {typeBien} · {gamme}</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${activeCalc.plusValue >= 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>
                  {activeCalc.plusValue >= 0 ? t("sim.result.plusValue") : t("sim.result.moinsValue")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-white/40 text-xs">{t("sim.result.prixAchat")}</p>
                  <p className="text-white font-bold text-lg">{formatDZD(prixAchat)}</p>
                </div>
                <div>
                  <p className="text-white/40 text-xs">{t("sim.result.valeurEstimee")} {duree} {t("sim.result.duree")}</p>
                  <p className="text-[#C9A227] font-bold text-lg">{formatDZD(activeCalc.prixRevente)}</p>
                </div>
              </div>

              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/50 text-xs">{t("sim.result.plusValueNette")}</p>
                    <p className={`text-2xl font-bold ${activeCalc.plusValue >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {activeCalc.plusValue >= 0 ? "+" : ""}{formatDZD(activeCalc.plusValue)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/50 text-xs">{t("sim.result.rendement")}</p>
                    <p className={`text-2xl font-bold ${activeCalc.plusValuePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {formatPct(activeCalc.plusValuePct)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 reveal">
              {[
                { label: t("sim.kpi.tauxAnnuel"), val: `${activeCalc.taux.toFixed(1)}%`, icon: "ri-percent-line", color: "text-[#C9A227]" },
                { label: t("sim.kpi.coutTotal"), val: formatDZD(prixAchat * (1 + fraisAchat / 100) + travauxRenovation), icon: "ri-money-cny-circle-line", color: "text-[#0A2342]" },
                { label: t("sim.kpi.roi"), val: formatPct(activeCalc.roi), icon: "ri-line-chart-line", color: activeCalc.roi >= 0 ? "text-emerald-600" : "text-rose-500" },
                { label: t("sim.kpi.gainAn"), val: formatDZD(activeCalc.plusValue / duree), icon: "ri-calendar-line", color: "text-[#0A2342]" },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center gap-1.5 mb-1">
                    <i className={`${kpi.icon} ${kpi.color} text-xs`} />
                    <span className="text-[9px] text-gray-400 uppercase tracking-wider">{kpi.label}</span>
                  </div>
                  <p className={`text-base font-bold ${kpi.color}`}>{kpi.val}</p>
                </div>
              ))}
            </div>

            {/* Graphique d'évolution */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal">
              <h3 className="text-sm font-bold text-[#0A2342] mb-4 flex items-center gap-2">
                <i className="ri-bar-chart-line text-[#C9A227]" /> {t("sim.chart.title")} {duree} {t("sim.form.dureeUnit")}
              </h3>
              <div className="flex items-end gap-1 h-32">
                {activeCalc.evolution.filter((_, i) => i % Math.max(1, Math.floor(duree / 12)) === 0 || i === duree).map((point, idx) => {
                  const height = maxValeur > 0 ? (point.valeur / maxValeur) * 100 : 0;
                  const isFirst = idx === 0;
                  const isLast = point.annee === activeCalc.evolution[activeCalc.evolution.length - 1].annee;
                  return (
                    <div key={point.annee} className="flex-1 flex flex-col items-center gap-1 group relative">
                      <div
                        className={`w-full rounded-t-lg transition-all ${isLast ? "bg-[#C9A227]" : isFirst ? "bg-[#0A2342]/30" : "bg-[#0A2342]/60"} group-hover:opacity-80`}
                        style={{ height: `${height}%` }}
                      />
                      <span className="text-[8px] text-gray-400 whitespace-nowrap">{point.annee}</span>
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-[#0A2342] text-white text-[9px] px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                        {formatDZD(point.valeur)}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between mt-2 text-[10px] text-gray-400">
                <span>{t("sim.chart.achat")} {formatDZD(prixAchat)}</span>
                <span className="text-[#C9A227] font-bold">{t("sim.chart.revente")} {formatDZD(activeCalc.prixRevente)}</span>
              </div>
            </div>

            {/* Tableau détaillé */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal">
              <h3 className="text-sm font-bold text-[#0A2342] mb-4">{t("sim.detail.title")}</h3>
              <div className="space-y-2">
                {[
                  { label: t("sim.detail.prixAchat"), val: formatDZD(prixAchat) },
                  { label: `${t("sim.detail.fraisAchat")} (${fraisAchat}%)`, val: formatDZD(prixAchat * fraisAchat / 100) },
                  ...(travauxRenovation > 0 ? [{ label: t("sim.detail.travaux"), val: formatDZD(travauxRenovation) }] : []),
                  { label: t("sim.detail.coutTotal"), val: formatDZD(prixAchat * (1 + fraisAchat / 100) + travauxRenovation), bold: true },
                  { label: `${t("sim.detail.tauxApprec")} (${activeCalc.label.toLowerCase()})`, val: `${activeCalc.taux.toFixed(2)}%/an` },
                  { label: `${t("sim.detail.valeurEstimee")} ${duree} ${t("sim.form.dureeUnit")}`, val: formatDZD(activeCalc.prixRevente), bold: true, highlight: true },
                  { label: t("sim.detail.plusValue"), val: `${activeCalc.plusValue >= 0 ? "+" : ""}${formatDZD(activeCalc.plusValue)}`, bold: true, positive: activeCalc.plusValue >= 0 },
                ].map((row) => (
                  <div key={row.label} className={`flex justify-between text-xs py-2 border-b border-gray-50 last:border-0 ${row.highlight ? "bg-[#C9A227]/5 px-3 rounded-lg" : ""}`}>
                    <span className={row.bold ? "font-bold text-[#0A2342]" : "text-gray-400"}>{row.label}</span>
                    <span className={`font-bold ${row.highlight ? "text-[#C9A227]" : row.positive !== undefined ? (row.positive ? "text-emerald-600" : "text-rose-500") : "text-[#0A2342]"}`}>
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl reveal">
              <div className="w-7 h-7 flex items-center justify-center shrink-0 bg-amber-100 rounded-lg">
                <i className="ri-information-line text-amber-600 text-sm" />
              </div>
              <p className="text-xs text-amber-700 leading-relaxed">
                <strong>Simulation indicative.</strong> {t("sim.disclaimer")}
              </p>
            </div>

            {/* CTA */}
            <div className="flex gap-3 flex-wrap reveal">
              <Link
                to="/promotions"
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-building-2-line" /> {t("sim.cta.projets")}
              </Link>
              <Link
                to="/financement"
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-calculator-line" /> {t("sim.cta.financement")}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
