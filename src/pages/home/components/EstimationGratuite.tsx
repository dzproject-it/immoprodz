import { useState } from "react";
import { useTranslation } from "react-i18next";

type Step = 1 | 2 | 3;

interface Criteres {
  wilaya: string;
  superficie: number;
  gamme: "Économique" | "Promotionnel" | "Haut standing" | "";
  type: "F2" | "F3" | "F4" | "F5+" | "Duplex" | "Villa" | "Local" | "";
  etage: number;
  etat: "Neuf" | "Bon état" | "À rénover" | "";
}

const PRIX_BASE_M2: Record<string, Record<string, number>> = {
  "Alger":      { "Économique": 58000, "Promotionnel": 72000, "Haut standing": 120000 },
  "Oran":       { "Économique": 44000, "Promotionnel": 56000, "Haut standing": 90000 },
  "Constantine":{ "Économique": 42000, "Promotionnel": 54000, "Haut standing": 85000 },
  "Annaba":     { "Économique": 40000, "Promotionnel": 52000, "Haut standing": 82000 },
  "Sétif":      { "Économique": 38000, "Promotionnel": 50000, "Haut standing": 78000 },
  "Blida":      { "Économique": 36000, "Promotionnel": 48000, "Haut standing": 74000 },
  "Tipaza":     { "Économique": 42000, "Promotionnel": 55000, "Haut standing": 88000 },
  "Boumerdès":  { "Économique": 38000, "Promotionnel": 50000, "Haut standing": 80000 },
  "Tizi Ouzou": { "Économique": 35000, "Promotionnel": 46000, "Haut standing": 72000 },
  "Batna":      { "Économique": 32000, "Promotionnel": 42000, "Haut standing": 65000 },
};

const WILAYAS = Object.keys(PRIX_BASE_M2);

const ETAGE_COEFF: Record<number, number> = {
  0: 0.92, 1: 1.0, 2: 1.02, 3: 1.04, 4: 1.06, 5: 1.08, 6: 1.10, 7: 1.12,
};

const ETAT_COEFF: Record<string, number> = {
  "Neuf": 1.0,
  "Bon état": 0.92,
  "À rénover": 0.78,
};

function formatDA(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + " M DA";
  return n.toLocaleString("fr-DZ") + " DA";
}

function computeEstimation(c: Criteres): { min: number; max: number; moy: number; prixM2: number } | null {
  if (!c.wilaya || !c.gamme || !c.superficie || !c.etat) return null;
  const base = PRIX_BASE_M2[c.wilaya]?.[c.gamme] ?? 55000;
  const etageKey = Math.min(c.etage, 7);
  const etageCoeff = ETAGE_COEFF[etageKey] ?? 1.0;
  const etatCoeff = ETAT_COEFF[c.etat] ?? 1.0;
  const prixM2 = Math.round(base * etageCoeff * etatCoeff);
  const moy = prixM2 * c.superficie;
  return {
    min: Math.round(moy * 0.92),
    max: Math.round(moy * 1.10),
    moy,
    prixM2,
  };
}

export default function EstimationGratuite() {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>(1);
  const [criteres, setCriteres] = useState<Criteres>({
    wilaya: "", superficie: 90, gamme: "", type: "", etage: 3, etat: "",
  });
  const [showResult, setShowResult] = useState(false);

  const update = <K extends keyof Criteres>(key: K, val: Criteres[K]) => {
    setCriteres((prev) => ({ ...prev, [key]: val }));
    setShowResult(false);
  };

  const estimation = showResult ? computeEstimation(criteres) : null;

  const canStep2 = criteres.wilaya && criteres.type;
  const canStep3 = canStep2 && criteres.gamme && criteres.superficie > 0;
  const canEstimate = canStep3 && criteres.etat;

  return (
    <section className="py-20 bg-[#F8F7F5]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-bold text-[#C9A227] tracking-widest uppercase mb-3 bg-[#C9A227]/10 px-4 py-1.5 rounded-full">
            {t("home.estimate.badge")}
          </span>
          <h2 className="text-3xl font-bold text-[#0A2342] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            {t("home.estimate.heading")}
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm">
            {t("home.estimate.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Form */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Steps indicator */}
            <div className="flex border-b border-gray-100">
              {([1, 2, 3] as Step[]).map((s) => (
                <button
                  key={s}
                  onClick={() => { if (s < step || (s === 2 && canStep2) || (s === 3 && canStep3)) setStep(s); }}
                  className={`flex-1 flex flex-col items-center py-4 transition-colors cursor-pointer ${step === s ? "bg-[#C9A227]/5 border-b-2 border-[#C9A227]" : "hover:bg-gray-50"}`}
                >
                  <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold mb-1 transition-all ${step > s ? "bg-green-500 text-white" : step === s ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-400"}`}>
                    {step > s ? <i className="ri-check-line" /> : s}
                  </div>
                  <span className={`text-xs font-medium ${step === s ? "text-[#C9A227]" : "text-gray-400"}`}>
                    {s === 1 ? t("home.estimate.step1") : s === 2 ? t("home.estimate.step2") : t("home.estimate.step3")}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-5">
                  <h3 className="font-bold text-[#0A2342] text-base">{t("home.estimate.step1Title")}</h3>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">{t("home.estimate.wilaya")}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {WILAYAS.map((w) => (
                        <button
                          key={w}
                          onClick={() => update("wilaya", w)}
                          className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all cursor-pointer ${criteres.wilaya === w ? "border-[#C9A227] bg-[#C9A227]/10 text-[#C9A227] font-bold" : "border-gray-200 text-gray-500 hover:border-[#C9A227]/40"}`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">{t("home.estimate.type")}</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {(["F2", "F3", "F4", "F5+", "Duplex", "Villa", "Local"] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => update("type", t)}
                          className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all cursor-pointer ${criteres.type === t ? "border-[#C9A227] bg-[#C9A227]/10 text-[#C9A227] font-bold" : "border-gray-200 text-gray-500 hover:border-[#C9A227]/40"}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    disabled={!canStep2}
                    onClick={() => setStep(2)}
                    className="w-full py-3 bg-[#0A2342] text-white font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t("home.estimate.nextStep")}
                    <i className="ri-arrow-right-line ml-2" />
                  </button>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <h3 className="font-bold text-[#0A2342] text-base">{t("home.estimate.step2Title")}</h3>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">{t("home.estimate.gamme")}</label>
                    <div className="space-y-2">
                      {([
                        { val: "Économique", icon: "ri-home-2-line", descKey: "home.estimate.economiqueDesc" },
                        { val: "Promotionnel", icon: "ri-building-2-line", descKey: "home.estimate.promotionnelDesc" },
                        { val: "Haut standing", icon: "ri-building-4-line", descKey: "home.estimate.hautStandingDesc" },
                      ] as { val: "Économique" | "Promotionnel" | "Haut standing"; icon: string; descKey: string }[]).map((g) => (
                        <button
                          key={g.val}
                          onClick={() => update("gamme", g.val)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer text-left ${criteres.gamme === g.val ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-200 hover:border-[#C9A227]/40"}`}
                        >
                          <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${criteres.gamme === g.val ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-500"}`}>
                            <i className={`${g.icon} text-base`} />
                          </div>
                          <div>
                            <p className={`font-bold text-sm ${criteres.gamme === g.val ? "text-[#C9A227]" : "text-[#0A2342]"}`}>{t(`home.estimate.${g.val.toLowerCase().replace(" ", "")}`)}</p>
                            <p className="text-xs text-gray-400">{t(g.descKey)}</p>
                          </div>
                          {criteres.gamme === g.val && (
                            <div className="ml-auto w-5 h-5 flex items-center justify-center rounded-full bg-[#C9A227] text-white shrink-0">
                              <i className="ri-check-line text-xs" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                      {t("home.estimate.surface")} : <span className="text-[#C9A227]">{criteres.superficie} m²</span>
                    </label>
                    <input
                      type="range"
                      min={30}
                      max={400}
                      step={5}
                      value={criteres.superficie}
                      onChange={(e) => update("superficie", Number(e.target.value))}
                      className="w-full accent-[#C9A227] cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>30 m²</span><span>400 m²</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="px-4 py-3 border border-gray-200 text-gray-500 font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap">
                      <i className="ri-arrow-left-line mr-2" />{t("home.estimate.back")}
                    </button>
                    <button
                      disabled={!canStep3}
                      onClick={() => setStep(3)}
                      className="flex-1 py-3 bg-[#0A2342] text-white font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t("home.estimate.nextStep")} <i className="ri-arrow-right-line ml-2" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-5">
                  <h3 className="font-bold text-[#0A2342] text-base">{t("home.estimate.step3Title")}</h3>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                      {t("home.estimate.floor")} : <span className="text-[#C9A227]">{criteres.etage === 0 ? t("home.estimate.rdc") : `${criteres.etage}e étage`}</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={15}
                      value={criteres.etage}
                      onChange={(e) => update("etage", Number(e.target.value))}
                      className="w-full accent-[#C9A227] cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>{t("home.estimate.rdc")}</span><span>15e+</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">{t("home.estimate.condition")}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["Neuf", "Bon état", "À rénover"] as const).map((e) => (
                        <button
                          key={e}
                          onClick={() => update("etat", e)}
                          className={`py-3 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${criteres.etat === e ? "border-[#C9A227] bg-[#C9A227]/10 text-[#C9A227]" : "border-gray-200 text-gray-500 hover:border-[#C9A227]/40"}`}
                        >
                          {e === "Neuf" && <i className="ri-sparkling-2-line block text-base mb-1 mx-auto" />}
                          {e === "Bon état" && <i className="ri-checkbox-circle-line block text-base mb-1 mx-auto" />}
                          {e === "À rénover" && <i className="ri-tools-line block text-base mb-1 mx-auto" />}
                          {e === "Neuf" ? t("home.estimate.new") : e === "Bon état" ? t("home.estimate.good") : t("home.estimate.renovate")}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(2)} className="px-4 py-3 border border-gray-200 text-gray-500 font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap">
                      <i className="ri-arrow-left-line mr-2" />{t("home.estimate.back")}
                    </button>
                    <button
                      disabled={!canEstimate}
                      onClick={() => setShowResult(true)}
                      className="flex-1 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-calculator-line mr-2" />{t("home.estimate.getEstimate")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Result panel */}
          <div className="lg:col-span-2 space-y-4">
            {!estimation ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#C9A227]/10 mx-auto mb-4">
                  <i className="ri-building-line text-[#C9A227] text-3xl" />
                </div>
                <h3 className="font-bold text-[#0A2342] mb-2">{t("home.estimate.result.title")}</h3>
                <p className="text-sm text-gray-400">{t("home.estimate.result.desc")}</p>
                <div className="mt-6 space-y-2">
                  {[
                    { icon: "ri-map-pin-line", text: criteres.wilaya || t("home.estimate.result.wilayaNotSelected") },
                    { icon: "ri-home-4-line", text: criteres.type || t("home.estimate.result.typeNotSelected") },
                    { icon: "ri-award-line", text: criteres.gamme || t("home.estimate.result.gammeNotSelected") },
                    { icon: "ri-ruler-2-line", text: criteres.superficie ? `${criteres.superficie} m²` : t("home.estimate.result.surfaceNotSet") },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={`${item.icon} ${criteres.wilaya && i === 0 ? "text-[#C9A227]" : criteres.type && i === 1 ? "text-[#C9A227]" : criteres.gamme && i === 2 ? "text-[#C9A227]" : criteres.superficie && i === 3 ? "text-[#C9A227]" : "text-gray-300"}`} />
                      </div>
                      <span className={(criteres.wilaya && i === 0) || (criteres.type && i === 1) || (criteres.gamme && i === 2) || (criteres.superficie && i === 3) ? "text-[#0A2342] font-medium" : ""}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
                    <i className="ri-calculator-line text-[#C9A227]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{t("home.estimate.result.estimateTitle")}</p>
                    <p className="text-xs text-white/50">{criteres.wilaya} · {criteres.type} · {criteres.gamme}</p>
                  </div>
                </div>

                <div className="text-center mb-5 pb-5 border-b border-white/10">
                  <p className="text-white/60 text-xs mb-1">{t("home.estimate.result.estimatedValue")}</p>
                  <p className="text-3xl font-bold text-[#C9A227] mb-1">{formatDA(estimation.moy)}</p>
                  <p className="text-xs text-white/40">{t("home.estimate.result.range")} : {formatDA(estimation.min)} – {formatDA(estimation.max)}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <p className="text-xs text-white/50 mb-0.5">{t("home.estimate.result.pricePerM2")}</p>
                    <p className="font-bold text-white">{estimation.prixM2.toLocaleString("fr-DZ")} DA</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <p className="text-xs text-white/50 mb-0.5">{t("home.estimate.result.surfaceLabel")}</p>
                    <p className="font-bold text-white">{criteres.superficie} m²</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <p className="text-xs text-white/50 mb-0.5">{t("home.estimate.result.floorLabel")}</p>
                    <p className="font-bold text-white">{criteres.etage === 0 ? t("home.estimate.rdc") : `${criteres.etage}e`}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <p className="text-xs text-white/50 mb-0.5">{t("home.estimate.result.conditionLabel")}</p>
                    <p className="font-bold text-white">{criteres.etat}</p>
                  </div>
                </div>

                <p className="text-xs text-white/40 text-center mb-4">
                  {t("home.estimate.result.disclaimer")}
                </p>

                <button
                  onClick={() => { setShowResult(false); setStep(1); setCriteres({ wilaya: "", superficie: 90, gamme: "", type: "", etage: 3, etat: "" }); }}
                  className="w-full py-2.5 border border-white/20 hover:bg-white/10 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-refresh-line mr-2" />
                  {t("home.estimate.result.newEstimate")}
                </button>
              </div>
            )}

            {/* Avantages */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t("home.estimate.why.title")}</p>
              <div className="space-y-2.5">
                {[
                  { icon: "ri-time-line", textKey: "home.estimate.why.instant" },
                  { icon: "ri-map-2-line", textKey: "home.estimate.why.data" },
                  { icon: "ri-shield-check-line", textKey: "home.estimate.why.real" },
                  { icon: "ri-customer-service-2-line", textKey: "home.estimate.why.advisor" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0 mt-0.5">
                      <i className={`${item.icon} text-[#C9A227] text-xs`} />
                    </div>
                    <p className="text-xs text-gray-500">{t(item.textKey)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
