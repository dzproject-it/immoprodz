import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useScrollReveal } from "@/hooks/useScrollReveal";

interface WilayaIndicateur {
  nom: string;
  prixMoyenM2: number;
  variation: number;
  tendance: "hausse" | "stable" | "baisse";
  nbBiens: number;
  region: string;
}

const INDICATEURS: WilayaIndicateur[] = [
  { nom: "Alger", prixMoyenM2: 280_000, variation: 8.2, tendance: "hausse", nbBiens: 124, region: "Centre" },
  { nom: "Oran", prixMoyenM2: 185_000, variation: 5.1, tendance: "hausse", nbBiens: 87, region: "Ouest" },
  { nom: "Constantine", prixMoyenM2: 210_000, variation: 3.4, tendance: "hausse", nbBiens: 62, region: "Est" },
  { nom: "Annaba", prixMoyenM2: 195_000, variation: 6.8, tendance: "hausse", nbBiens: 43, region: "Est" },
  { nom: "Sétif", prixMoyenM2: 165_000, variation: -1.2, tendance: "baisse", nbBiens: 38, region: "Est" },
  { nom: "Tipaza", prixMoyenM2: 175_000, variation: 0.3, tendance: "stable", nbBiens: 31, region: "Centre" },
  { nom: "Blida", prixMoyenM2: 158_000, variation: 2.1, tendance: "hausse", nbBiens: 29, region: "Centre" },
  { nom: "Tizi Ouzou", prixMoyenM2: 172_000, variation: 4.5, tendance: "hausse", nbBiens: 24, region: "Centre" },
];

const ACTUALITES = [
  {
    id: "a1",
    type: "tendance",
    titre: "Hausse des prix à Alger : +8.2% au T1 2026",
    texte: "Le marché immobilier algérois continue sa progression avec une hausse notable des prix au m² dans les communes premium (Hydra, Ben Aknoun, El Biar).",
    date: "18 Avr 2026",
    impact: "hausse",
    icon: "ri-arrow-up-line",
  },
  {
    id: "a2",
    type: "reglementation",
    titre: "CNL : nouveaux plafonds de financement 2026",
    texte: "La Caisse Nationale du Logement relève ses plafonds de prêt à 7 M DA pour les F3 et 9 M DA pour les F4, élargissant l'accès au logement promotionnel.",
    date: "10 Avr 2026",
    impact: "neutre",
    icon: "ri-bank-line",
  },
  {
    id: "a3",
    type: "opportunite",
    titre: "Zone Est : Annaba et Constantine en forte demande",
    texte: "Les promoteurs de l'Est algérien enregistrent un afflux de demandes de réservations, portés par des prix encore accessibles et des projets de qualité.",
    date: "05 Avr 2026",
    impact: "hausse",
    icon: "ri-building-2-line",
  },
  {
    id: "a4",
    type: "conseil",
    titre: "Investissement locatif : rendement moyen à 6.5%",
    texte: "Le rendement locatif brut dans les grandes villes algériennes se maintient entre 5.5% et 7.2%, faisant de l'immobilier une valeur refuge attractive.",
    date: "01 Avr 2026",
    impact: "neutre",
    icon: "ri-funds-line",
  },
];

const TENDANCE_CFG = {
  hausse: { color: "text-emerald-600", bg: "bg-emerald-50", icon: "ri-arrow-up-line", labelKey: "home.market.legend.rise" },
  stable: { color: "text-amber-600", bg: "bg-amber-50", icon: "ri-subtract-line", labelKey: "home.market.legend.stable" },
  baisse: { color: "text-rose-500", bg: "bg-rose-50", icon: "ri-arrow-down-line", labelKey: "home.market.legend.fall" },
};

const IMPACT_CFG: Record<string, { bg: string; text: string }> = {
  hausse: { bg: "bg-emerald-50", text: "text-emerald-700" },
  neutre: { bg: "bg-[#0A2342]/5", text: "text-[#0A2342]" },
  baisse: { bg: "bg-rose-50", text: "text-rose-600" },
};

function RevealDiv({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useScrollReveal();
  return <div ref={ref as React.RefObject<HTMLDivElement>} className={`scroll-reveal ${className}`}>{children}</div>;
}

export default function MarcheImmobilier() {
  const { t } = useTranslation();
  const [activeRegion, setActiveRegion] = useState("Tous");
  const [selectedWilaya, setSelectedWilaya] = useState<WilayaIndicateur | null>(null);

  const regions = ["Tous", ...Array.from(new Set(INDICATEURS.map((w) => w.region)))];
  const filtered = activeRegion === "Tous" ? INDICATEURS : INDICATEURS.filter((w) => w.region === activeRegion);

  const maxPrix = Math.max(...INDICATEURS.map((w) => w.prixMoyenM2));

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8">

        {/* Header */}
        <RevealDiv className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("home.market.badge")}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] mt-2 leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {t("home.market.heading")}
            </h2>
            <p className="text-gray-500 text-sm mt-2">{t("home.market.subtitle")}</p>
          </div>
          <Link
            to="/recherche"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0A2342]/20 rounded-xl text-sm font-semibold text-[#0A2342] hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <i className="ri-search-2-line" />
            {t("home.market.searchAdvanced")}
          </Link>
        </RevealDiv>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* LEFT — Indicateurs par wilaya */}
          <RevealDiv className="lg:col-span-3 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h3 className="text-sm font-bold text-[#0A2342]">{t("home.market.priceByWilaya")}</h3>
              <div className="flex gap-1.5 flex-wrap">
                {regions.map((r) => (
                  <button
                    key={r}
                    onClick={() => setActiveRegion(r)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${activeRegion === r ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                  >
                    {r === "Tous" ? t("home.market.allRegions") : r}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filtered.map((w) => {
                const pct = Math.round((w.prixMoyenM2 / maxPrix) * 100);
                const cfg = TENDANCE_CFG[w.tendance];
                const isSelected = selectedWilaya?.nom === w.nom;
                return (
                  <button
                    key={w.nom}
                    onClick={() => setSelectedWilaya(isSelected ? null : w)}
                    className={`w-full bg-white border-2 rounded-2xl p-4 text-left transition-all cursor-pointer ${isSelected ? "border-[#C9A227] ring-2 ring-[#C9A227]/20" : "border-gray-100 hover:border-gray-200"}`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#0A2342]/5 shrink-0">
                          <i className="ri-map-pin-2-line text-[#C9A227] text-sm" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#0A2342]">{w.nom}</p>
                          <p className="text-[10px] text-gray-400">{w.region} · {w.nbBiens} {t("home.market.biens")}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-bold text-[#0A2342]">{(w.prixMoyenM2).toLocaleString()} {t("home.market.pricePerM2")}</p>
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${cfg.color}`}>
                          <i className={cfg.icon} />
                          {w.variation > 0 ? "+" : ""}{w.variation}%
                        </span>
                      </div>
                    </div>

                    {/* Barre progression */}
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-700 ${w.tendance === "hausse" ? "bg-[#C9A227]" : w.tendance === "baisse" ? "bg-rose-400" : "bg-amber-300"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {/* Tendance badge */}
                    {isSelected && (
                      <div className="mt-3 flex items-center gap-3 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
                          <i className={cfg.icon} />
                          {t(cfg.labelKey)}
                        </span>
                        <span className="text-xs text-gray-400">
                          {t("home.market.toward")} :{" "}
                          <strong className="text-[#0A2342]">{Math.round(w.prixMoyenM2 * 0.75).toLocaleString()} DA</strong>
                        </span>
                        <Link
                          to={`/recherche?wilaya=${w.nom}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs text-[#C9A227] font-semibold hover:underline flex items-center gap-1 ml-auto"
                        >
                          {t("home.market.seeBiens")} <i className="ri-arrow-right-line" />
                        </Link>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Légende */}
            <div className="flex items-center gap-4 text-xs text-gray-400 flex-wrap pt-1">
              {Object.entries(TENDANCE_CFG).map(([key, v]) => (
                <span key={key} className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${v.bg.replace("bg-", "bg-").replace("50", "500").replace("bg-amber-500", "bg-amber-400")}`} />
                  {t(v.labelKey)}
                </span>
              ))}
              <span className="ml-auto">{t("home.market.source")}</span>
            </div>
          </RevealDiv>

          {/* RIGHT — Actualités */}
          <RevealDiv className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-[#0A2342]">{t("home.market.news.title")}</h3>

            <div className="space-y-3">
              {ACTUALITES.map((actu) => {
                const impactCfg = IMPACT_CFG[actu.impact] ?? IMPACT_CFG.neutre;
                return (
                  <div key={actu.id} className={`rounded-2xl border border-gray-100 overflow-hidden bg-white hover:border-gray-200 transition-colors`}>
                    <div className="flex items-start gap-3 p-4">
                      <div className={`w-9 h-9 flex items-center justify-center rounded-xl shrink-0 ${impactCfg.bg}`}>
                        <i className={`${actu.icon} ${impactCfg.text} text-base`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#0A2342] leading-snug mb-1">{actu.titre}</p>
                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{actu.texte}</p>
                        <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
                          <i className="ri-calendar-line" />{actu.date}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Résumé stats */}
            <div className="bg-[#0A2342] rounded-2xl p-5 text-white">
              <p className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-4">{t("home.market.summary.title")}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: t("home.market.summary.avgPrice"), val: "198 000", unit: "DA/m²", icon: "ri-price-tag-2-line" },
                  { label: t("home.market.summary.yearlyRise"), val: "+5.4%", unit: "vs 2025", icon: "ri-line-chart-line" },
                  { label: t("home.market.summary.available"), val: "427+", unit: "sur ImmoPromDZ", icon: "ri-home-4-line" },
                  { label: t("home.market.summary.activePromoters"), val: "180+", unit: "wilayas", icon: "ri-building-2-line" },
                ].map((s) => (
                  <div key={s.label} className="bg-white/5 rounded-xl p-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20 mb-2">
                      <i className={`${s.icon} text-[#C9A227] text-sm`} />
                    </div>
                    <p className="text-lg font-bold text-[#C9A227]">{s.val}</p>
                    <p className="text-[10px] text-white/40 leading-tight mt-0.5">{s.label}</p>
                    <p className="text-[9px] text-white/25">{s.unit}</p>
                  </div>
                ))}
              </div>
            </div>

            <Link
              to="/blog"
              className="flex items-center justify-center gap-2 w-full py-3 border border-[#0A2342]/15 rounded-xl text-sm font-semibold text-[#0A2342] hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-article-line" />
              {t("home.market.summary.allArticles")}
            </Link>
          </RevealDiv>
        </div>
      </div>
    </section>
  );
}
