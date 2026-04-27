import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { type Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import { useProjets } from "@/hooks/useProjets";
import { usePromoteurs } from "@/hooks/usePromoteurs";

const TYPES_BIEN = ["F1", "F2", "F3", "F4", "F5", "Duplex", "Studio", "Local", "Bureau"];
const TYPES_PROJET_VALS = ["Résidence", "Immeuble", "Lotissement", "Local commercial"];
const TYPES_PROJET_KEYS: Record<string, string> = {
  "Résidence": "promo.type.residence",
  "Immeuble": "promo.type.immeuble",
  "Lotissement": "promo.type.lotissement",
  "Local commercial": "promo.type.local",
};
const DISPO_KEY_MAP: Record<string, string> = {
  "Disponible": "promo.dispo.disponible",
  "Réservé": "promo.dispo.reserve",
  "Vendu": "promo.dispo.vendu",
};

interface ResultBien extends Bien {
  projetId: string;
  projetNom: string;
  projetWilaya: string;
  projetCommune: string;
  projetImage: string;
  projetPromoteur: string;
  projetAvancement: number;
}

const DISPO_COLORS: Record<string, string> = {
  Disponible: "bg-emerald-100 text-emerald-700",
  Réservé: "bg-amber-100 text-amber-700",
  Vendu: "bg-gray-100 text-gray-500",
};

export default function RecherchePage() {
  const { t } = useTranslation();
  const { projets } = useProjets();
  const { promoteurs } = usePromoteurs();
  const WILAYAS = [...new Set(projets.map((p) => p.wilaya))].sort();
  const [wilaya, setWilaya] = useState("");
  const [typesBien, setTypesBien] = useState<string[]>([]);
  const [typesProjet, setTypesProjet] = useState<string[]>([]);
  const [prixMin, setPrixMin] = useState("");
  const [prixMax, setPrixMax] = useState("");
  const [supMin, setSupMin] = useState("");
  const [supMax, setSupMax] = useState("");
  const [dispo, setDispo] = useState<"" | "Disponible" | "Réservé" | "Vendu">("");
  const [sortKey, setSortKey] = useState<"prix_asc" | "prix_desc" | "sup_asc" | "sup_desc" | "">("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [hasSearched, setHasSearched] = useState(false);

  const toggleType = (arr: string[], setArr: (v: string[]) => void, val: string) => {
    setArr(arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]);
  };

  const resetAll = () => {
    setWilaya(""); setTypesBien([]); setTypesProjet([]);
    setPrixMin(""); setPrixMax(""); setSupMin(""); setSupMax("");
    setDispo(""); setSortKey(""); setHasSearched(false);
  };

  const allBiens: ResultBien[] = useMemo(() => {
    return projets.flatMap((p) =>
      p.biens.map((b) => ({
        ...b,
        projetId: p.id,
        projetNom: p.nom,
        projetWilaya: p.wilaya,
        projetCommune: p.commune,
        projetImage: p.image,
        projetPromoteur: p.promoteur,
        projetAvancement: p.avancement,
      }))
    );
  }, []);

  const results = useMemo(() => {
    if (!hasSearched) return [];
    let list = [...allBiens];
    if (wilaya) list = list.filter((b) => b.projetWilaya === wilaya);
    if (typesBien.length > 0) list = list.filter((b) => typesBien.includes(b.type));
    if (typesProjet.length > 0) {
      const projetsFiltres = projets.filter((p) => typesProjet.includes(p.type)).map((p) => p.id);
      list = list.filter((b) => projetsFiltres.includes(b.projetId));
    }
    if (prixMin) list = list.filter((b) => b.prix >= Number(prixMin));
    if (prixMax) list = list.filter((b) => b.prix <= Number(prixMax));
    if (supMin) list = list.filter((b) => b.superficie >= Number(supMin));
    if (supMax) list = list.filter((b) => b.superficie <= Number(supMax));
    if (dispo) list = list.filter((b) => b.disponibilite === dispo);

    switch (sortKey) {
      case "prix_asc": list.sort((a, b) => a.prix - b.prix); break;
      case "prix_desc": list.sort((a, b) => b.prix - a.prix); break;
      case "sup_asc": list.sort((a, b) => a.superficie - b.superficie); break;
      case "sup_desc": list.sort((a, b) => b.superficie - a.superficie); break;
    }
    return list;
  }, [allBiens, hasSearched, wilaya, typesBien, typesProjet, prixMin, prixMax, supMin, supMax, dispo, sortKey]);

  const hasFilters = wilaya || typesBien.length || typesProjet.length || prixMin || prixMax || supMin || supMax || dispo;

  const getPromoteurId = (nomPromoteur: string) => {
    const p = promoteurs.find((pr) => pr.nom === nomPromoteur);
    return p ? p.id : null;
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-24 pb-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#C9A227] text-xs font-semibold uppercase tracking-widest mb-2 animate-[fadeInDown_0.4s_ease]">{t("recherche.hero.title")}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 animate-[fadeInUp_0.5s_ease]">{t("recherche.hero.heading")}</h1>
          <p className="text-white/60 text-sm animate-[fadeInUp_0.6s_ease]">{t("recherche.hero.subtitle", { count: allBiens.length })}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Panneau filtres */}
          <aside className="w-full lg:w-80 shrink-0 space-y-5 reveal">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <i className="ri-filter-3-line text-[#C9A227]" />
                  </div>
                  {t("recherche.filters.title")}
                </h2>
                {hasFilters && (
                  <button onClick={resetAll} className="text-xs text-[#C9A227] hover:underline cursor-pointer whitespace-nowrap font-semibold">
                    {t("recherche.filters.reset")}
                  </button>
                )}
              </div>

              {/* Wilaya */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">{t("recherche.filters.wilaya")}</label>
                <select
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
                >
                  <option value="">{t("recherche.filters.allWilayas")}</option>
                  {WILAYAS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>

              {/* Disponibilité */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">{t("recherche.filters.availability")}</label>
                <div className="flex gap-2 flex-wrap">
                  {(["", "Disponible", "Réservé", "Vendu"] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDispo(d)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        dispo === d ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {d ? t(DISPO_KEY_MAP[d] as any) : t("recherche.filters.all")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type de bien */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">{t("recherche.filters.typeBien")}</label>
                <div className="flex flex-wrap gap-1.5">
                  {TYPES_BIEN.map((t) => (
                    <button
                      key={t}
                      onClick={() => toggleType(typesBien, setTypesBien, t)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        typesBien.includes(t) ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type de projet */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">{t("recherche.filters.typeProjet")}</label>
                <div className="flex flex-wrap gap-1.5">
                  {TYPES_PROJET_VALS.map((tp) => (
                    <button
                      key={tp}
                      onClick={() => toggleType(typesProjet, setTypesProjet, tp)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        typesProjet.includes(tp) ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {t(TYPES_PROJET_KEYS[tp] as any)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prix */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">{t("recherche.filters.price")}</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={prixMin}
                    onChange={(e) => setPrixMin(e.target.value)}
                    placeholder={t("recherche.filters.priceMin")}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A227]"
                  />
                  <input
                    type="number"
                    value={prixMax}
                    onChange={(e) => setPrixMax(e.target.value)}
                    placeholder={t("recherche.filters.priceMax")}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
                {(prixMin || prixMax) && (
                  <p className="text-[10px] text-gray-400 mt-1">
                    {prixMin ? `${(Number(prixMin) / 1e6).toFixed(1)}M` : "0"} — {prixMax ? `${(Number(prixMax) / 1e6).toFixed(1)}M` : "∞"} DA
                  </p>
                )}
              </div>

              {/* Superficie */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">{t("recherche.filters.area")}</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={supMin}
                    onChange={(e) => setSupMin(e.target.value)}
                    placeholder={t("recherche.filters.areaMin")}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A227]"
                  />
                  <input
                    type="number"
                    value={supMax}
                    onChange={(e) => setSupMax(e.target.value)}
                    placeholder={t("recherche.filters.areaMax")}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
              </div>

              {/* Bouton recherche */}
              <button
                onClick={() => setHasSearched(true)}
                className="w-full py-3 bg-[#0A2342] text-white font-bold rounded-xl hover:bg-[#0d2d54] transition-colors cursor-pointer text-sm flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <i className="ri-search-line" />
                {t("recherche.filters.searchBtn")}
              </button>
            </div>

            {/* Stats sidebar */}
            {hasSearched && (
              <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t("recherche.stats.distribution")}</h3>
                {(["Disponible", "Réservé", "Vendu"] as const).map((d) => {
                  const count = results.filter((b) => b.disponibilite === d).length;
                  const pct = results.length > 0 ? Math.round((count / results.length) * 100) : 0;
                  return (
                    <div key={d}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">{t(`recherche.stats.${d.toLowerCase()}`)}</span>
                        <span className="font-bold text-[#0A2342]">{count} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${d === "Disponible" ? "bg-emerald-400" : d === "Réservé" ? "bg-amber-400" : "bg-gray-400"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Résultats */}
          <div className="flex-1">
            {!hasSearched ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center reveal">
                <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#0A2342]/5 mx-auto mb-4">
                  <i className="ri-search-2-line text-[#0A2342] text-2xl" />
                </div>
                <h3 className="text-lg font-bold text-[#0A2342] mb-2">{t("recherche.empty.title")}</h3>
                <p className="text-sm text-gray-400 mb-6">{t("recherche.empty.subtitle")}</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    { key: "f3Alger", action: () => { setWilaya("Alger"); setTypesBien(["F3"]); setDispo("Disponible"); } },
                    { key: "duplex", action: () => setTypesBien(["Duplex"]) },
                    { key: "local", action: () => { setWilaya("Sétif"); setTypesBien(["Local"]); } },
                    { key: "budget", action: () => setPrixMax("20000000") },
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => { s.action(); setHasSearched(true); }}
                      className="px-3 py-1.5 bg-[#0A2342]/5 text-[#0A2342] text-xs font-semibold rounded-full hover:bg-[#0A2342]/10 cursor-pointer whitespace-nowrap"
                    >
                      {t(`recherche.quickSearch.${s.key}`)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Toolbar résultats */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 reveal">
                  <p className="text-sm text-gray-500">
                    <span className="font-bold text-[#0A2342]">{results.length}</span> {results.length === 1 ? t("recherche.results.count", { count: results.length }) : t("recherche.results.count_plural", { count: results.length })}
                  </p>
                  <div className="flex items-center gap-2">
                    <select
                      value={sortKey}
                      onChange={(e) => setSortKey(e.target.value as typeof sortKey)}
                      className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
                    >
                      <option value="">{t("recherche.results.sort")}</option>
                      <option value="prix_asc">{t("recherche.results.sortPriceAsc")}</option>
                      <option value="prix_desc">{t("recherche.results.sortPriceDesc")}</option>
                      <option value="sup_asc">{t("recherche.results.sortAreaAsc")}</option>
                      <option value="sup_desc">{t("recherche.results.sortAreaDesc")}</option>
                    </select>
                    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                      {(["grid", "list"] as const).map((v) => (
                        <button key={v} onClick={() => setView(v)}
                          className={`w-8 h-7 flex items-center justify-center rounded-md transition-all cursor-pointer ${view === v ? "bg-white text-[#0A2342]" : "text-gray-400"}`}>
                          <i className={v === "grid" ? "ri-grid-line text-sm" : "ri-list-check-2 text-sm"} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {results.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center reveal">
                    <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-gray-100 mx-auto mb-4">
                      <i className="ri-search-line text-gray-400 text-2xl" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0A2342] mb-2">{t("recherche.empty.noResults")}</h3>
                    <p className="text-sm text-gray-400 mb-4">{t("recherche.empty.noResultsDesc")}</p>
                    <button onClick={resetAll} className="px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap">
                      {t("recherche.empty.modifyFilters")}
                    </button>
                  </div>
                ) : view === "grid" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {results.map((b, idx) => (
                      <Link
                        key={`${b.projetId}-${b.id}`}
                        to={`/projet/${b.projetId}`}
                        className={`reveal delay-${Math.min((idx % 3 + 1) * 100, 300)} bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all group block`}
                      >
                        <div className="relative h-40 overflow-hidden">
                          <img src={b.projetImage} alt={b.projetNom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          <div className="absolute top-2 right-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${DISPO_COLORS[b.disponibilite]}`}>{t(DISPO_KEY_MAP[b.disponibilite] as any)}</span>
                          </div>
                          <div className="absolute bottom-2 left-3">
                            <p className="text-white font-bold text-xs truncate">{b.projetNom}</p>
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-[#0A2342]">{b.type}</span>
                            <span className="text-xs text-gray-400 font-mono">{b.reference}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            <div className="bg-[#F8F8F8] rounded-lg p-2 text-center">
                              <p className="text-[10px] text-gray-400">{t("recherche.card.surface")}</p>
                              <p className="text-sm font-bold text-[#0A2342]">{b.superficie} m²</p>
                            </div>
                            <div className="bg-[#F8F8F8] rounded-lg p-2 text-center">
                              <p className="text-[10px] text-gray-400">{t("recherche.card.floor")}</p>
                              <p className="text-sm font-bold text-[#0A2342]">{b.etage === 0 ? t("recherche.card.rdc") : b.etage}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#C9A227]">{formatPrix(b.prix)}</span>
                            <div className="flex items-center gap-1 text-[10px] text-gray-400">
                              <i className="ri-map-pin-line text-[#C9A227]" />
                              {b.projetWilaya}
                            </div>
                          </div>
                          <div className="mt-2 text-[10px] text-gray-400">{b.projetPromoteur}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {results.map((b, idx) => (
                      <Link
                        key={`${b.projetId}-${b.id}`}
                        to={`/projet/${b.projetId}`}
                        className={`reveal delay-${Math.min((idx % 3 + 1) * 100, 300)} bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 items-center hover:border-[#C9A227]/40 transition-all group`}
                      >
                        <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0">
                          <img src={b.projetImage} alt={b.projetNom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold text-[#0A2342]">{b.type} — {b.projetNom}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${DISPO_COLORS[b.disponibilite]}`}>{t(DISPO_KEY_MAP[b.disponibilite] as any)}</span>
                          </div>
                          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                            <i className="ri-map-pin-line text-[#C9A227]" />{b.projetWilaya} — {b.projetCommune}
                            <span className="mx-1">·</span>
                            <i className="ri-user-star-line text-gray-300" />{b.projetPromoteur}
                          </p>
                          <div className="flex flex-wrap gap-3">
                            <span className="text-xs text-gray-500">{t("recherche.card.surface")} : <strong className="text-[#0A2342]">{b.superficie} m²</strong></span>
                            <span className="text-xs text-gray-500">{t("recherche.card.floor")} : <strong className="text-[#0A2342]">{b.etage === 0 ? t("recherche.card.rdc") : b.etage}</strong></span>
                            <span className="text-xs text-gray-500">Réf. : <strong className="text-[#0A2342] font-mono">{b.reference}</strong></span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-base font-bold text-[#C9A227]">{formatPrix(b.prix)}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{t("recherche.card.pricePerM2", { price: Math.round(b.prix / b.superficie).toLocaleString("fr-DZ") })}</p>
                          {(() => {
                            const pid = getPromoteurId(b.projetPromoteur);
                            return pid ? (
                              <Link
                                to={`/promoteurs/${pid}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] text-[#C9A227] hover:underline font-semibold mt-1 block"
                              >
                                {t("recherche.card.viewPromoteur")}
                              </Link>
                            ) : null;
                          })()}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
