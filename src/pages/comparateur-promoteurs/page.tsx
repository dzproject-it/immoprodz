import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { promoteurs, type Promoteur } from "@/mocks/promoteurs";

const CRITERES = [
  { key: "nbProjets", label: "Projets réalisés", icon: "ri-building-2-line", format: (v: number) => `${v} projets` },
  { key: "nbBiensTotal", label: "Biens totaux", icon: "ri-home-4-line", format: (v: number) => v.toLocaleString() },
  { key: "nbBiensVendus", label: "Biens vendus", icon: "ri-check-double-line", format: (v: number) => v.toLocaleString() },
  { key: "nbBiensDisponibles", label: "Biens disponibles", icon: "ri-home-heart-line", format: (v: number) => v.toLocaleString() },
  { key: "prixMoyenM2", label: "Prix moyen / m²", icon: "ri-money-dollar-circle-line", format: (v: number) => `${(v / 1000).toFixed(0)}K DA` },
  { key: "note", label: "Note clients", icon: "ri-star-line", format: (v: number) => `${v}/5` },
  { key: "nbAvis", label: "Nombre d'avis", icon: "ri-chat-3-line", format: (v: number) => `${v} avis` },
];

const AVIS_MOCK: Record<string, { auteur: string; note: number; texte: string; date: string }[]> = {
  p1: [
    { auteur: "Kamel B.", note: 5, texte: "Finitions impeccables, livraison dans les délais. Je recommande vivement.", date: "Mars 2026" },
    { auteur: "Samira L.", note: 5, texte: "Service client très réactif, appartement conforme aux plans. Très satisfaite.", date: "Fév. 2026" },
    { auteur: "Rachid M.", note: 4, texte: "Bonne qualité de construction, quelques retards mineurs mais rien de grave.", date: "Jan. 2026" },
  ],
  p2: [
    { auteur: "Fatima Z.", note: 5, texte: "Logement promotionnel de qualité, prix très compétitif. Excellent rapport qualité/prix.", date: "Avr. 2026" },
    { auteur: "Hocine K.", note: 4, texte: "Projet CNL bien géré, équipe professionnelle. Quelques finitions à améliorer.", date: "Mars 2026" },
    { auteur: "Nadia A.", note: 5, texte: "Très bonne expérience, promoteur sérieux et transparent.", date: "Fév. 2026" },
  ],
  p3: [
    { auteur: "Yacine D.", note: 5, texte: "Vue magnifique sur Constantine, architecture soignée. Un vrai coup de cœur.", date: "Avr. 2026" },
    { auteur: "Amina S.", note: 5, texte: "Promoteur de confiance, respect des engagements contractuels.", date: "Mars 2026" },
    { auteur: "Bilal T.", note: 4, texte: "Très bon projet, prix élevé mais justifié par la qualité.", date: "Jan. 2026" },
  ],
  p4: [
    { auteur: "Mourad B.", note: 4, texte: "Lotissement bien viabilisé, emplacement idéal près de la mer.", date: "Mars 2026" },
    { auteur: "Leila H.", note: 4, texte: "Parcelles conformes aux plans, procédures administratives rapides.", date: "Fév. 2026" },
    { auteur: "Omar F.", note: 5, texte: "Excellent investissement, prix en hausse depuis l'achat.", date: "Jan. 2026" },
  ],
  p5: [
    { auteur: "Sofiane M.", note: 5, texte: "Tour moderne, idéale pour les professionnels. Très bien situé.", date: "Avr. 2026" },
    { auteur: "Karima B.", note: 4, texte: "Espaces commerciaux de qualité, bonne visibilité.", date: "Mars 2026" },
    { auteur: "Tarek L.", note: 5, texte: "Investissement rentable, forte demande locative.", date: "Fév. 2026" },
  ],
  p6: [
    { auteur: "Nassim A.", note: 5, texte: "Vue mer exceptionnelle, piscine magnifique. Le luxe à l'algérienne.", date: "Avr. 2026" },
    { auteur: "Rania K.", note: 5, texte: "Promoteur très professionnel, finitions haut de gamme.", date: "Mars 2026" },
    { auteur: "Djamel O.", note: 5, texte: "Meilleur projet balnéaire d'Annaba. Très satisfait.", date: "Fév. 2026" },
  ],
};

function getBestValue(key: string, selected: Promoteur[]): number {
  const vals = selected.map((p) => (p as unknown as Record<string, number>)[key]);
  if (key === "prixMoyenM2") return Math.min(...vals);
  return Math.max(...vals);
}

function isBest(key: string, val: number, best: number): boolean {
  return val === best;
}

function TauxVente({ p }: { p: Promoteur }) {
  const { t } = useTranslation();
  const pct = Math.round((p.nbBiensVendus / p.nbBiensTotal) * 100);
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-gray-400">{t("comp.saleRate")}</span>
        <span className="font-bold text-[#0A2342]">{pct}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: "linear-gradient(90deg, #0A2342 0%, #C9A227 100%)" }}
        />
      </div>
    </div>
  );
}

function Stars({ note }: { note: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <i
          key={s}
          className={`text-sm ${s <= Math.round(note) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"}`}
        />
      ))}
    </div>
  );
}

export default function ComparateurPromoteursPage() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string[]>(["p1", "p2"]);
  const [activeTab, setActiveTab] = useState<"stats" | "zones" | "types" | "avis">("stats");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSelector, setShowSelector] = useState(false);
  const [selectorSlot, setSelectorSlot] = useState<number>(0);

  const selectedPromoteurs = selected.map((id) => promoteurs.find((p) => p.id === id)!).filter(Boolean);

  const filteredPromoteurs = promoteurs.filter(
    (p) =>
      !selected.includes(p.id) &&
      (p.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.wilaya.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const openSelector = (slot: number) => {
    setSelectorSlot(slot);
    setSearchQuery("");
    setShowSelector(true);
  };

  const selectPromoteur = (id: string) => {
    const newSelected = [...selected];
    if (selectorSlot < newSelected.length) {
      newSelected[selectorSlot] = id;
    } else {
      newSelected.push(id);
    }
    setSelected(newSelected);
    setShowSelector(false);
  };

  const removePromoteur = (id: string) => {
    setSelected((prev) => prev.filter((s) => s !== id));
  };

  const addSlot = () => {
    if (selected.length < 3) {
      openSelector(selected.length);
    }
  };

  const COLS = ["bg-[#0A2342]", "bg-[#1a3a5c]", "bg-[#2a4a6c]"];

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-24 pb-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-3 animate-[fadeInDown_0.4s_ease]">
            <Link to="/promoteurs" className="text-white/40 hover:text-white/70 text-sm transition-colors cursor-pointer">
              {t("comp.breadcrumb.promoteurs")}
            </Link>
            <i className="ri-arrow-right-s-line text-white/30 text-sm" />
            <span className="text-white/70 text-sm">{t("comp.breadcrumb.page")}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 animate-[fadeInUp_0.5s_ease]">
            {t("comp.title")} <span className="text-[#C9A227]">{t("comp.titleHighlight")}</span>
          </h1>
          <p className="text-white/50 text-sm max-w-xl animate-[fadeInUp_0.6s_ease]">
            {t("comp.subtitle")}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Sélecteur de promoteurs */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 reveal">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
              <i className="ri-user-star-line text-[#C9A227]" />
              {t("comp.selected.title")}
              <span className="px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] text-xs rounded-full">{selected.length}/3</span>
            </h2>
            {selected.length < 3 && (
              <button
                onClick={addSlot}
                className="flex items-center gap-2 px-4 py-2 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-add-line" />
                {t("comp.selected.add")}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedPromoteurs.map((p, idx) => (
              <div key={p.id} className="relative rounded-2xl overflow-hidden border-2 border-[#C9A227]/30">
                <div className={`${COLS[idx]} p-4`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                      <i className={`${p.logo} text-[#C9A227] text-2xl`} />
                    </div>
                    <button
                      onClick={() => removePromoteur(p.id)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors cursor-pointer"
                    >
                      <i className="ri-close-line text-sm" />
                    </button>
                  </div>
                  <h3 className="text-white font-bold text-sm leading-tight mb-1">{p.nom}</h3>
                  <p className="text-white/50 text-xs flex items-center gap-1">
                    <i className="ri-map-pin-line text-[10px]" />{p.ville}, {p.wilaya}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <i key={s} className={`text-sm ${s <= Math.round(p.note) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"}`} />
                      ))}
                    </div>
                    <span className="text-white/60 text-xs">({p.nbAvis})</span>
                  </div>
                </div>
                <div className="bg-white p-3">
                  <TauxVente p={p} />
                  <div className="flex items-center gap-2 mt-3">
                    {p.certifCNL && (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full">CNL</span>
                    )}
                    {p.certifLPA && (
                      <span className="px-2 py-0.5 bg-sky-50 text-sky-700 text-[10px] font-bold rounded-full">LPA</span>
                    )}
                    <span className="text-xs text-gray-400">Depuis {p.dateCreation}</span>
                  </div>
                  <button
                    onClick={() => openSelector(idx)}
                    className="mt-3 w-full py-1.5 border border-gray-200 text-gray-400 hover:border-[#C9A227] hover:text-[#C9A227] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-refresh-line mr-1" />
                    {t("comp.selected.change")}
                  </button>
                </div>
              </div>
            ))}

            {/* Slot vide */}
            {selected.length < 3 && (
              <button
                onClick={addSlot}
                className="rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#C9A227]/50 p-8 flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-gray-50 group-hover:bg-[#C9A227]/10 flex items-center justify-center transition-colors">
                  <i className="ri-add-line text-gray-300 group-hover:text-[#C9A227] text-2xl transition-colors" />
                </div>
                <p className="text-sm text-gray-400 group-hover:text-[#C9A227] font-semibold transition-colors">
                  {t("comp.selected.addThird")}
                </p>
              </button>
            )}
          </div>
        </div>

        {/* Onglets de comparaison */}
        {selectedPromoteurs.length >= 2 && (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
              {/* Tabs */}
              <div className="flex border-b border-gray-100 overflow-x-auto">
                {[
                  { key: "stats", label: t("comp.tab.stats"), icon: "ri-bar-chart-2-line" },
                  { key: "zones", label: t("comp.tab.zones"), icon: "ri-map-pin-2-line" },
                  { key: "types", label: t("comp.tab.types"), icon: "ri-home-4-line" },
                  { key: "avis", label: t("comp.tab.avis"), icon: "ri-star-line" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as typeof activeTab)}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab.key ? "text-[#C9A227] border-b-2 border-[#C9A227] bg-[#C9A227]/5" : "text-gray-400 hover:text-[#0A2342]"}`}
                  >
                    <i className={tab.icon} />
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-6">

                {/* ─── STATS ─── */}
                {activeTab === "stats" && (
                  <div className="space-y-4">
                    {/* En-têtes colonnes */}
                    <div className={`grid gap-4 ${selectedPromoteurs.length === 3 ? "grid-cols-4" : "grid-cols-3"}`}>
                      <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t("comp.stats.criterion")}</div>
                      {selectedPromoteurs.map((p, idx) => (
                        <div key={p.id} className="text-center">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white ${COLS[idx]}`}>
                            <i className={p.logo} />
                            <span className="truncate max-w-[100px]">{p.nom.split(" ")[0]}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {CRITERES.map((crit) => {
                      const best = getBestValue(crit.key, selectedPromoteurs);
                      return (
                        <div
                          key={crit.key}
                          className={`grid gap-4 py-4 border-b border-gray-50 last:border-0 ${selectedPromoteurs.length === 3 ? "grid-cols-4" : "grid-cols-3"}`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 shrink-0">
                              <i className={`${crit.icon} text-[#0A2342] text-sm`} />
                            </div>
                            <span className="text-xs font-semibold text-gray-600">{crit.label}</span>
                          </div>
                          {selectedPromoteurs.map((p) => {
                            const val = (p as unknown as Record<string, number>)[crit.key];
                            const best_ = isBest(crit.key, val, best);
                            return (
                              <div key={p.id} className="flex flex-col items-center gap-1">
                                <div className={`px-3 py-2 rounded-xl text-sm font-bold text-center w-full ${best_ ? "bg-[#C9A227]/10 text-[#C9A227] ring-2 ring-[#C9A227]/30" : "bg-gray-50 text-[#0A2342]"}`}>
                                  {crit.key === "note" ? (
                                    <div className="flex flex-col items-center gap-1">
                                      <span>{crit.format(val)}</span>
                                      <div className="flex items-center gap-0.5">
                                        {[1,2,3,4,5].map((s) => (
                                          <i key={s} className={`text-sm ${s <= Math.round(val) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"}`} />
                                        ))}
                                      </div>
                                    </div>
                                  ) : (
                                    crit.format(val)
                                  )}
                                </div>
                                {best_ && (
                                  <span className="text-[10px] text-[#C9A227] font-bold flex items-center gap-0.5">
                                    <i className="ri-trophy-line" /> {t("comp.stats.best")}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}

                    {/* Score global */}
                    <div className={`grid gap-4 pt-4 ${selectedPromoteurs.length === 3 ? "grid-cols-4" : "grid-cols-3"}`}>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
                          <i className="ri-award-line text-[#C9A227] text-sm" />
                        </div>
                        <span className="text-xs font-bold text-[#0A2342]">{t("comp.stats.globalScore")}</span>
                      </div>
                      {selectedPromoteurs.map((p) => {
                        const score = Math.round(
                          (p.note / 5) * 40 +
                          (p.nbBiensVendus / p.nbBiensTotal) * 30 +
                          Math.min(p.nbProjets / 50, 1) * 20 +
                          Math.min(p.nbAvis / 400, 1) * 10
                        );
                        return (
                          <div key={p.id} className="flex flex-col items-center gap-2">
                            <div className="relative w-16 h-16">
                              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                                <circle cx="32" cy="32" r="26" fill="none" stroke="#f3f4f6" strokeWidth="6" />
                                <circle
                                  cx="32" cy="32" r="26" fill="none"
                                  stroke="#C9A227" strokeWidth="6"
                                  strokeDasharray={`${(score / 100) * 163.4} 163.4`}
                                  strokeLinecap="round"
                                />
                              </svg>
                              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#0A2342]">
                                {score}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400">/ 100</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ─── ZONES ─── */}
                {activeTab === "zones" && (
                  <div className="space-y-6">
                    <div className={`grid gap-6 ${selectedPromoteurs.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                      {selectedPromoteurs.map((p, idx) => (
                        <div key={p.id} className="space-y-4">
                          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-white text-sm font-bold ${COLS[idx]}`}>
                            <i className={p.logo} />
                            <span className="truncate">{p.nom.split(" ")[0]}</span>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <i className="ri-map-pin-2-line text-[#C9A227]" />
                              {t("comp.zones.wilayas")}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {p.zones.map((z) => (
                                <span key={z} className="px-3 py-1.5 bg-[#0A2342]/5 text-[#0A2342] text-xs font-semibold rounded-lg flex items-center gap-1">
                                  <i className="ri-map-pin-line text-[#C9A227] text-[10px]" />
                                  {z}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="p-3 bg-gray-50 rounded-xl">
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">{t("comp.zones.hq")}</p>
                            <p className="text-xs font-semibold text-[#0A2342] flex items-center gap-1.5">
                              <i className="ri-building-4-line text-[#C9A227]" />
                              {p.adresse}
                            </p>
                          </div>

                          <div className="p-3 bg-gray-50 rounded-xl">
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">{t("comp.zones.coverage")}</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-2 rounded-full bg-[#C9A227]"
                                  style={{ width: `${Math.min((p.zones.length / 5) * 100, 100)}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-[#0A2342]">{p.zones.length} wilaya{p.zones.length > 1 ? "s" : ""}</span>
                            </div>
                          </div>

                          <div>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">{t("comp.zones.certifs")}</p>
                            <div className="flex gap-2 flex-wrap">
                              {p.certifCNL ? (
                                <span className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg">
                                  <i className="ri-verified-badge-line" /> CNL
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 text-gray-300 text-xs rounded-lg">
                                  <i className="ri-close-circle-line" /> CNL
                                </span>
                              )}
                              {p.certifLPA ? (
                                <span className="flex items-center gap-1 px-3 py-1.5 bg-sky-50 text-sky-700 text-xs font-bold rounded-lg">
                                  <i className="ri-verified-badge-line" /> LPA
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 text-gray-300 text-xs rounded-lg">
                                  <i className="ri-close-circle-line" /> LPA
                                </span>
                              )}
                              <span className="flex items-center gap-1 px-3 py-1.5 bg-[#0A2342]/5 text-[#0A2342] text-xs font-semibold rounded-lg">
                                <i className="ri-award-line text-[#C9A227]" /> Agréé {p.dateCreation}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {selectedPromoteurs.length >= 2 && (() => {
                      const zonesCommunes = selectedPromoteurs[0].zones.filter((z) =>
                        selectedPromoteurs.slice(1).every((p) => p.zones.includes(z))
                      );
                      return zonesCommunes.length > 0 ? (
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                          <p className="text-xs font-bold text-amber-800 mb-2 flex items-center gap-1.5">
                            <i className="ri-map-pin-2-line" />
                            {t("comp.zones.common")} ({zonesCommunes.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {zonesCommunes.map((z) => (
                              <span key={z} className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg">{z}</span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-gray-50 rounded-xl text-center">
                          <p className="text-xs text-gray-400">{t("comp.zones.noCommon")}</p>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* ─── TYPES ─── */}
                {activeTab === "types" && (
                  <div className="space-y-6">
                    <div className={`grid gap-6 ${selectedPromoteurs.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                      {selectedPromoteurs.map((p, idx) => (
                        <div key={p.id} className="space-y-4">
                          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-white text-sm font-bold ${COLS[idx]}`}>
                            <i className={p.logo} />
                            <span className="truncate">{p.nom.split(" ")[0]}</span>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <i className="ri-home-4-line text-[#C9A227]" />
                              {t("comp.types.types")}
                            </p>
                            <div className="space-y-2">
                              {["Résidence", "Immeuble", "Lotissement", "Local commercial", "Villa"].map((type) => {
                                const has = p.types.includes(type);
                                return (
                                  <div key={type} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${has ? "bg-[#0A2342]/5" : "bg-gray-50"}`}>
                                    <div className={`w-5 h-5 flex items-center justify-center rounded-full shrink-0 ${has ? "bg-[#C9A227]" : "bg-gray-200"}`}>
                                      <i className={`${has ? "ri-check-line text-white" : "ri-close-line text-gray-400"} text-xs`} />
                                    </div>
                                    <span className={`text-xs font-semibold ${has ? "text-[#0A2342]" : "text-gray-300"}`}>{type}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <i className="ri-price-tag-3-line text-[#C9A227]" />
                              {t("comp.types.ranges")}
                            </p>
                            <div className="space-y-2">
                              {[
                                { label: "Économique", color: "bg-emerald-50 text-emerald-700", icon: "ri-leaf-line" },
                                { label: "Promotionnel", color: "bg-sky-50 text-sky-700", icon: "ri-home-line" },
                                { label: "Haut standing", color: "bg-[#C9A227]/10 text-[#C9A227]", icon: "ri-vip-crown-line" },
                              ].map((g) => {
                                const prixM2 = p.prixMoyenM2;
                                const hasGamme =
                                  (g.label === "Économique" && prixM2 < 100000) ||
                                  (g.label === "Promotionnel" && prixM2 >= 100000 && prixM2 < 250000) ||
                                  (g.label === "Haut standing" && prixM2 >= 250000);
                                return (
                                  <div key={g.label} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${hasGamme ? g.color : "bg-gray-50 text-gray-300"}`}>
                                    <i className={`${g.icon} text-sm`} />
                                    <span className="text-xs font-semibold">{g.label}</span>
                                    {hasGamme && <i className="ri-check-line ml-auto text-sm" />}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="p-3 bg-[#0A2342] rounded-xl text-center">
                            <p className="text-white/50 text-[10px] uppercase tracking-wider mb-1">{t("comp.types.avgPrice")}</p>
                            <p className="text-[#C9A227] font-bold text-lg">{(p.prixMoyenM2 / 1000).toFixed(0)}K DA</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ─── AVIS ─── */}
                {activeTab === "avis" && (
                  <div className={`grid gap-6 ${selectedPromoteurs.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                    {selectedPromoteurs.map((p, idx) => {
                      const AVIS_MOCK_LOCAL: Record<string, { auteur: string; note: number; texte: string; date: string }[]> = {
                        p1: [
                          { auteur: "Kamel B.", note: 5, texte: "Finitions impeccables, livraison dans les délais. Je recommande vivement.", date: "Mars 2026" },
                          { auteur: "Samira L.", note: 5, texte: "Service client très réactif, appartement conforme aux plans. Très satisfaite.", date: "Fév. 2026" },
                          { auteur: "Rachid M.", note: 4, texte: "Bonne qualité de construction, quelques retards mineurs mais rien de grave.", date: "Jan. 2026" },
                        ],
                        p2: [
                          { auteur: "Fatima Z.", note: 5, texte: "Logement promotionnel de qualité, prix très compétitif. Excellent rapport qualité/prix.", date: "Avr. 2026" },
                          { auteur: "Hocine K.", note: 4, texte: "Projet CNL bien géré, équipe professionnelle. Quelques finitions à améliorer.", date: "Mars 2026" },
                          { auteur: "Nadia A.", note: 5, texte: "Très bonne expérience, promoteur sérieux et transparent.", date: "Fév. 2026" },
                        ],
                        p3: [
                          { auteur: "Yacine D.", note: 5, texte: "Vue magnifique sur Constantine, architecture soignée. Un vrai coup de cœur.", date: "Avr. 2026" },
                          { auteur: "Amina S.", note: 5, texte: "Promoteur de confiance, respect des engagements contractuels.", date: "Mars 2026" },
                          { auteur: "Bilal T.", note: 4, texte: "Très bon projet, prix élevé mais justifié par la qualité.", date: "Jan. 2026" },
                        ],
                        p4: [
                          { auteur: "Mourad B.", note: 4, texte: "Lotissement bien viabilisé, emplacement idéal près de la mer.", date: "Mars 2026" },
                          { auteur: "Leila H.", note: 4, texte: "Parcelles conformes aux plans, procédures administratives rapides.", date: "Fév. 2026" },
                          { auteur: "Omar F.", note: 5, texte: "Excellent investissement, prix en hausse depuis l'achat.", date: "Jan. 2026" },
                        ],
                        p5: [
                          { auteur: "Sofiane M.", note: 5, texte: "Tour moderne, idéale pour les professionnels. Très bien situé.", date: "Avr. 2026" },
                          { auteur: "Karima B.", note: 4, texte: "Espaces commerciaux de qualité, bonne visibilité.", date: "Mars 2026" },
                          { auteur: "Tarek L.", note: 5, texte: "Investissement rentable, forte demande locative.", date: "Fév. 2026" },
                        ],
                        p6: [
                          { auteur: "Nassim A.", note: 5, texte: "Vue mer exceptionnelle, piscine magnifique. Le luxe à l'algérienne.", date: "Avr. 2026" },
                          { auteur: "Rania K.", note: 5, texte: "Promoteur très professionnel, finitions haut de gamme.", date: "Mars 2026" },
                          { auteur: "Djamel O.", note: 5, texte: "Meilleur projet balnéaire d'Annaba. Très satisfait.", date: "Fév. 2026" },
                        ],
                      };
                      const avis = AVIS_MOCK_LOCAL[p.id] ?? [];
                      return (
                        <div key={p.id} className="space-y-4">
                          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-white text-sm font-bold ${COLS[idx]}`}>
                            <i className={p.logo} />
                            <span className="truncate">{p.nom.split(" ")[0]}</span>
                          </div>

                          <div className="p-4 bg-[#0A2342]/5 rounded-xl flex items-center gap-4">
                            <div className="text-center">
                              <p className="text-3xl font-bold text-[#0A2342]">{p.note}</p>
                              <p className="text-[10px] text-gray-400">/ 5</p>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-0.5">
                                {[1,2,3,4,5].map((s) => (
                                  <i key={s} className={`text-sm ${s <= Math.round(p.note) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"}`} />
                                ))}
                              </div>
                              <p className="text-xs text-gray-400 mt-1">{p.nbAvis} {t("comp.avis.verified")}</p>
                              <div className="space-y-1 mt-2">
                                {[5, 4, 3].map((star) => {
                                  const pct = star === 5 ? 65 : star === 4 ? 25 : 10;
                                  return (
                                    <div key={star} className="flex items-center gap-1.5">
                                      <span className="text-[10px] text-gray-400 w-3">{star}</span>
                                      <i className="ri-star-fill text-[#C9A227] text-[10px]" />
                                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-1.5 bg-[#C9A227] rounded-full" style={{ width: `${pct}%` }} />
                                      </div>
                                      <span className="text-[10px] text-gray-400 w-6">{pct}%</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {avis.map((a, i) => (
                              <div key={i} className="p-3 bg-white border border-gray-100 rounded-xl">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-[#0A2342] flex items-center justify-center">
                                      <span className="text-white text-xs font-bold">{a.auteur.charAt(0)}</span>
                                    </div>
                                    <span className="text-xs font-semibold text-[#0A2342]">{a.auteur}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                      <i key={s} className={`text-[10px] ${s <= a.note ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"}`} />
                                    ))}
                                  </div>
                                </div>
                                <p className="text-xs text-gray-500 leading-relaxed">{a.texte}</p>
                                <p className="text-[10px] text-gray-300 mt-1.5">{a.date}</p>
                              </div>
                            ))}
                          </div>

                          <Link
                            to={`/promoteur-public/${p.id}`}
                            className="flex items-center justify-center gap-2 w-full py-2.5 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <i className="ri-external-link-line" />
                            {t("comp.avis.viewAll")}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* CTA liens vers profils */}
            <div className={`grid gap-4 reveal ${selectedPromoteurs.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {selectedPromoteurs.map((p, idx) => (
                <div key={p.id} className={`${COLS[idx]} rounded-2xl p-5 flex flex-col gap-3`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <i className={`${p.logo} text-[#C9A227] text-xl`} />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm">{p.nom}</p>
                      <p className="text-white/50 text-xs">{p.ville}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/promoteur-public/${p.id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-store-2-line" />
                      {t("comp.cta.public")}
                    </Link>
                    <Link
                      to={`/promoteur/${p.id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-arrow-right-line" />
                      {t("comp.cta.projects")}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {selected.length < 2 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 reveal">
            <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
              <i className="ri-scales-3-line text-gray-300 text-3xl" />
            </div>
            <p className="text-sm font-semibold text-gray-400 mb-1">{t("comp.empty.title")}</p>
            <p className="text-xs text-gray-300">{t("comp.empty.desc")}</p>
          </div>
        )}
      </div>

      {/* Modal sélecteur */}
      {showSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#0A2342]">{t("comp.selector.title")}</h3>
              <button
                onClick={() => setShowSelector(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <i className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("comp.selector.search")}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                  autoFocus
                />
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
              {filteredPromoteurs.length === 0 ? (
                <div className="py-8 text-center text-sm text-gray-400">{t("comp.selector.noResult")}</div>
              ) : (
                filteredPromoteurs.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectPromoteur(p.id)}
                    className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[#C9A227]/5 transition-colors cursor-pointer text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#0A2342]/5 flex items-center justify-center shrink-0">
                      <i className={`${p.logo} text-[#0A2342] text-lg`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#0A2342] truncate">{p.nom}</p>
                      <p className="text-xs text-gray-400">{p.ville}, {p.wilaya} · {p.nbProjets} projets</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <i className="ri-star-fill text-[#C9A227] text-xs" />
                      <span className="text-xs font-bold text-[#0A2342]">{p.note}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
