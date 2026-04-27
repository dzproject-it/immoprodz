import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import ShareButton from "@/components/base/ShareButton";
import { type Projet } from "@/mocks/projets";
import { useProjets } from "@/hooks/useProjets";
import { wilayas } from "@/mocks/wilayas";

function getWilayaRegion(wilayaNom: string): string {
  return wilayas.find((w) => w.nom === wilayaNom)?.region ?? "";
}
import ComparaisonCarteBarre from "./components/ComparaisonCarteBarre";
import AlgeriaSVGMap, { RegionFilter, MapMode } from "./components/AlgeriaSVGMap";

const MAX_COMPARAISON = 3;

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

const TYPES_KEYS = ["Tous", "Résidence", "Lotissement", "Local commercial", "Immeuble"];
const GAMMES_KEYS = ["Toutes", "Économique", "Promotionnel", "Haut standing"];
const DISPOS_KEYS = ["Toutes", "Disponible", "Réservé", "Vendu"];

const PRIX_SHORTCUTS = [
  { label: "< 15M", val: "15000000" },
  { label: "< 30M", val: "30000000" },
  { label: "< 60M", val: "60000000" },
];

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function CartePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { projets } = useProjets();
  const TYPES = [t("carte.filter.tous"), t("carte.filter.residence"), t("carte.filter.lotissement"), t("carte.filter.local"), t("carte.filter.immeuble")];
  const GAMMES = [t("carte.filter.toutes"), t("carte.filter.economique"), t("carte.filter.promotionnel"), t("carte.filter.hautStanding")];
  const DISPOS = [t("carte.filter.toutes"), t("carte.filter.disponible"), t("carte.filter.reserve"), t("carte.filter.vendu")];
  const [typeFilter, setTypeFilter] = useState(TYPES_KEYS[0]);
  const [gammeFilter, setGammeFilter] = useState(GAMMES_KEYS[0]);
  const [dispoFilter, setDispoFilter] = useState(DISPOS_KEYS[0]);
  const [wilayaFilter, setWilayaFilter] = useState("");
  const [prixMax, setPrixMax] = useState("");
  const [selectedProjet, setSelectedProjet] = useState<Projet | null>(null);
  const [sidebarTab, setSidebarTab] = useState<"liste" | "details">("liste");
  const [panelOpen, setPanelOpen] = useState(true);
  const [comparaison, setComparaison] = useState<Projet[]>([]);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("Toutes");
  const [mapMode, setMapMode] = useState<MapMode>("carte");
  const listRef = useRef<HTMLDivElement>(null);

  const toggleComparaison = (p: Projet) => {
    setComparaison((prev) => {
      if (prev.find((x) => x.id === p.id)) return prev.filter((x) => x.id !== p.id);
      if (prev.length >= MAX_COMPARAISON) return prev;
      return [...prev, p];
    });
  };
  const isInComparaison = (id: string) => comparaison.some((p) => p.id === id);
  const canAddComparaison = comparaison.length < MAX_COMPARAISON;

  const filtered = useMemo(() => {
    return projets.filter((p) => {
      const typeIdx = TYPES.indexOf(typeFilter);
      const gammeIdx = GAMMES.indexOf(gammeFilter);
      const dispoIdx = DISPOS.indexOf(dispoFilter);
      const typeOk = typeIdx <= 0 || p.type === TYPES_KEYS[typeIdx];
      const gammeOk = gammeIdx <= 0 || p.gamme === GAMMES_KEYS[gammeIdx];
      const dispoOk = dispoIdx <= 0 || p.disponibilite === DISPOS_KEYS[dispoIdx];
      const wilayaOk = !wilayaFilter || p.wilaya === wilayaFilter;
      const prixOk = !prixMax || p.prixMin <= Number(prixMax);
      // Filtre région
      const regionOk = regionFilter === "Toutes" || getWilayaRegion(p.wilaya) === regionFilter;
      return typeOk && gammeOk && dispoOk && wilayaOk && prixOk && regionOk;
    });
  }, [typeFilter, gammeFilter, dispoFilter, wilayaFilter, prixMax, regionFilter]);

  const handleProjetClick = useCallback((p: Projet) => {
    setSelectedProjet(p);
    setSidebarTab("details");
  }, []);

  const handleResetFilters = () => {
    setTypeFilter(TYPES_KEYS[0]);
    setGammeFilter(GAMMES_KEYS[0]);
    setDispoFilter(DISPOS_KEYS[0]);
    setWilayaFilter("");
    setPrixMax("");
    setRegionFilter("Toutes");
    setSelectedProjet(null);
  };

  const activeFilterCount = [
    typeFilter !== TYPES_KEYS[0],
    gammeFilter !== GAMMES_KEYS[0],
    dispoFilter !== DISPOS_KEYS[0],
    !!wilayaFilter,
    !!prixMax,
    regionFilter !== "Toutes",
  ].filter(Boolean).length;

  useEffect(() => {
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [filtered]);

  return (
    <div className="h-screen flex flex-col bg-[#F8F8F8] font-['Poppins',sans-serif] overflow-hidden">
      <Navbar forceScrolled />

      {/* Top filter bar */}
      <div className="bg-[#0A2342] pt-20 pb-0 px-4 md:px-8 shrink-0">
        <div className="max-w-full flex items-center gap-3 py-3 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0 mr-2">
            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
              <i className="ri-map-2-line text-[#C9A227] text-sm" />
            </div>
            <span className="text-white font-bold text-sm whitespace-nowrap">{t("carte.title")}</span>
            <span className="px-2 py-0.5 bg-[#C9A227] text-[#0A2342] text-xs font-bold rounded-full whitespace-nowrap">
              {filtered.length === 1
                ? t("carte.projects_count", { count: filtered.length })
                : t("carte.projects_count_plural", { count: filtered.length })}
            </span>
          </div>
          <div className="w-px h-6 bg-white/20 shrink-0" />

          {/* Type */}
          <div className="flex gap-1 shrink-0">
            {TYPES.map((tp) => (
              <button key={tp} onClick={() => setTypeFilter(tp)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${typeFilter === tp ? "bg-white text-[#0A2342]" : "text-white/60 hover:text-white hover:bg-white/10"}`}
              >{tp}</button>
            ))}
          </div>
          <div className="w-px h-6 bg-white/20 shrink-0" />

          {/* Gamme */}
          <div className="flex gap-1 shrink-0">
            {GAMMES.map((g) => (
              <button key={g} onClick={() => setGammeFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${gammeFilter === g ? "bg-[#C9A227] text-[#0A2342]" : "text-white/60 hover:text-white hover:bg-white/10"}`}
              >{g}</button>
            ))}
          </div>
          <div className="w-px h-6 bg-white/20 shrink-0" />

          {/* Dispo */}
          <div className="flex gap-1 shrink-0">
            {DISPOS.map((d) => (
              <button key={d} onClick={() => setDispoFilter(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${dispoFilter === d ? "bg-emerald-500 text-white" : "text-white/60 hover:text-white hover:bg-white/10"}`}
              >{d}</button>
            ))}
          </div>
          <div className="w-px h-6 bg-white/20 shrink-0" />

          {/* Wilaya */}
          <select
            value={wilayaFilter}
            onChange={(e) => setWilayaFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white/10 border border-white/20 text-white rounded-lg focus:outline-none focus:border-[#C9A227] cursor-pointer shrink-0 min-w-36"
          >
            <option value="" className="text-[#0A2342] bg-white">{t("carte.filters.allWilayas")}</option>
            {wilayas.slice(0, 20).map((w) => (
              <option key={w.code} value={w.nom} className="text-[#0A2342] bg-white">{w.nom}</option>
            ))}
          </select>

          {activeFilterCount > 0 && (
            <button onClick={handleResetFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <i className="ri-refresh-line text-xs" />
              {t("carte.filters.reset", { count: activeFilterCount })}
            </button>
          )}
        </div>
      </div>

      {/* Main layout: map + sidebar */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map area */}
        <div className="flex-1 relative overflow-hidden">
          <AlgeriaSVGMap
            projets={filtered}
            selectedProjet={selectedProjet}
            onProjetSelect={handleProjetClick}
            regionFilter={regionFilter}
            onRegionFilter={setRegionFilter}
            mapMode={mapMode}
            onMapModeChange={setMapMode}
          />

          {/* Légende */}
          <div className="absolute bottom-6 left-4 bg-white/95 rounded-xl px-4 py-3 text-xs z-10"
            style={{ boxShadow: "0 2px 16px rgba(10,35,66,0.12)" }}>
            <p className="font-bold text-gray-500 uppercase tracking-wider mb-2 text-[9px]">{t("carte.legend.title")}</p>
            {[
              { color: "bg-emerald-500", label: t("carte.legend.allAvailable") },
              { color: "bg-[#C9A227]", label: t("carte.legend.partialAvailable") },
              { color: "bg-[#0A2342]", label: t("carte.legend.reserved") },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-2 mb-1.5">
                <div className={`w-3 h-3 rounded-full ${l.color}`} />
                <span className="text-gray-600">{l.label}</span>
              </div>
            ))}
            <div className="mt-2 pt-2 border-t border-gray-100">
              <p className="text-[9px] text-gray-400">{t("carte.legend.hint")}</p>
            </div>
          </div>

          {/* Barre de comparaison */}
          <ComparaisonCarteBarre
            selection={comparaison}
            onRemove={(id) => setComparaison((prev) => prev.filter((p) => p.id !== id))}
            onClear={() => setComparaison([])}
          />

          {/* Vue liste */}
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            {selectedProjet && (
              <button
                onClick={() => { setSelectedProjet(null); setSidebarTab("liste"); }}
                className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl text-[#0A2342] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                style={{ boxShadow: "0 2px 16px rgba(10,35,66,0.12)" }}
              >
                <i className="ri-map-2-line text-[#C9A227]" />
                {t("carte.sidebar.globalView")}
              </button>
            )}
            <Link
              to="/promotions"
              className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl text-[#0A2342] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              style={{ boxShadow: "0 2px 16px rgba(10,35,66,0.12)" }}
            >
              <i className="ri-list-check-2" />
              {t("carte.sidebar.listView")}
            </Link>
          </div>

          {/* Toggle sidebar mobile */}
          <button
            onClick={() => setPanelOpen((o) => !o)}
            className="absolute top-4 left-4 lg:hidden flex items-center gap-2 px-3 py-2 bg-[#0A2342] text-white rounded-xl text-xs font-bold cursor-pointer z-10"
          >
            <i className={panelOpen ? "ri-close-line" : "ri-list-unordered"} />
            {panelOpen ? t("carte.sidebar.hide") : t("carte.sidebar.list")}
          </button>
        </div>

        {/* Sidebar */}
        <div
          className={`${panelOpen ? "w-full lg:w-96" : "w-0 overflow-hidden"} shrink-0 bg-white border-l border-gray-100 flex flex-col transition-all duration-300 absolute lg:relative right-0 top-0 bottom-0 z-20`}
          style={{ maxWidth: "100vw" }}
        >
          {/* Panel header */}
          <div className="px-4 py-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-[#0A2342]">
                  {selectedProjet
                    ? t("carte.sidebar.details")
                    : `${filtered.length} ${filtered.length === 1 ? t("carte.projects_count", { count: filtered.length }) : t("carte.projects_count_plural", { count: filtered.length })}`
                  }
                </p>
                {selectedProjet && (
                  <button
                    onClick={() => { setSelectedProjet(null); setSidebarTab("liste"); }}
                    className="text-[10px] text-[#C9A227] hover:underline cursor-pointer mt-0.5 flex items-center gap-1"
                  >
                    <i className="ri-arrow-left-line text-[10px]" />
                    {t("carte.sidebar.backToList")}
                  </button>
                )}
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="lg:hidden w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <i className="ri-close-line text-lg" />
              </button>
            </div>

            {!selectedProjet && (
              <>
                {comparaison.length === 0 && (
                  <p className="text-[10px] text-gray-400 flex items-center gap-1 mb-2">
                    <i className="ri-checkbox-line text-[#C9A227]" />
                    {t("carte.sidebar.compareHint")}
                  </p>
                )}
                {comparaison.length > 0 && (
                  <div className="flex items-center gap-2 mb-2 p-2 bg-[#C9A227]/10 rounded-lg">
                    <i className="ri-layout-column-line text-[#C9A227] text-sm" />
                    <p className="text-[10px] text-[#0A2342] font-semibold">
                      {comparaison.length === 1
                        ? t("carte.sidebar.selected", { count: comparaison.length })
                        : t("carte.sidebar.selected_plural", { count: comparaison.length })}
                    </p>
                  </div>
                )}
                <div className="flex gap-2 flex-wrap">
                  {PRIX_SHORTCUTS.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setPrixMax(prixMax === s.val ? "" : s.val)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${prixMax === s.val ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Scrollable content */}
          <div ref={listRef} className="flex-1 overflow-y-auto">
            {!selectedProjet ? (
              filtered.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-gray-50 mx-auto mb-4">
                    <i className="ri-building-2-line text-gray-300 text-2xl" />
                  </div>
                  <p className="text-sm font-semibold text-gray-400 mb-1">{t("carte.sidebar.noResults")}</p>
                  <p className="text-xs text-gray-300">{t("carte.sidebar.modifyFilters")}</p>
                  <button onClick={handleResetFilters}
                    className="mt-4 px-4 py-2 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-xs cursor-pointer whitespace-nowrap"
                  >
                    {t("carte.sidebar.reset")}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {filtered.map((p) => {
                    const inComp = isInComparaison(p.id);
                    const blocked = !canAddComparaison && !inComp;
                    const dispoColor = p.disponibilite === "Disponible"
                      ? "bg-emerald-50 text-emerald-600"
                      : p.disponibilite === "Réservé"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-rose-50 text-rose-500";
                    const dispoKey = p.disponibilite === "Disponible" ? "promo.dispo.disponible" : p.disponibilite === "Réservé" ? "promo.dispo.reserve" : "promo.dispo.vendu";
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center gap-3 px-4 py-3 transition-colors group ${blocked ? "opacity-50" : "hover:bg-gray-50/80"}`}
                      >
                        <button
                          onClick={() => !blocked && toggleComparaison(p)}
                          className={`w-5 h-5 shrink-0 rounded border-2 flex items-center justify-center transition-all cursor-pointer ${
                            inComp ? "bg-[#C9A227] border-[#C9A227]" :
                            blocked ? "border-gray-200 cursor-not-allowed" :
                            "border-gray-300 hover:border-[#C9A227]"
                          }`}
                        >
                          {inComp && <i className="ri-check-line text-[#0A2342] text-[10px]" />}
                        </button>

                        <button
                          onClick={() => handleProjetClick(p)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-14 h-12 rounded-xl overflow-hidden shrink-0">
                            <img
                              src={p.image}
                              alt={p.nom}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                            <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                              <i className="ri-map-pin-line text-[9px] text-[#C9A227]" />
                              {p.commune}, {p.wilaya}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${dispoColor}`}>
                                {t(dispoKey as any)}
                              </span>
                              <span className="text-[10px] font-bold text-[#C9A227]">{t("carte.details.des")} {formatDZD(p.prixMin)}</span>
                            </div>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <ProjetDetails projet={selectedProjet} onNavigate={navigate} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Projet Details Panel ────────────────────────────────────────────────────

function ProjetDetails({ projet, onNavigate }: { projet: Projet; onNavigate: (path: string) => void }) {
  const { t } = useTranslation();
  const detailDispoKey = projet.disponibilite === "Disponible" ? "promo.dispo.disponible" : projet.disponibilite === "Réservé" ? "promo.dispo.reserve" : "promo.dispo.vendu";
  const detailGammeKey = projet.gamme === "Haut standing" ? "promo.gamme.hautstanding" : projet.gamme === "Promotionnel" ? "promo.gamme.promotionnel" : "promo.gamme.economique";
  const available = projet.biens.filter((b) => b.disponibilite === "Disponible");

  return (
    <div className="p-4 space-y-4">
      {/* Image */}
      <div className="relative h-44 rounded-2xl overflow-hidden">
        <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-white font-bold text-sm">{projet.nom}</p>
          <p className="text-white/70 text-[10px] flex items-center gap-1 mt-0.5">
            <i className="ri-map-pin-line" /> {projet.commune}, {projet.wilaya}
          </p>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
            projet.gamme === "Haut standing" ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/20 text-white"
          }`}>
            {t(detailGammeKey as any)}
          </span>
        </div>
        <div className="absolute top-3 left-3">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
            projet.disponibilite === "Disponible" ? "bg-emerald-500 text-white" :
            projet.disponibilite === "Réservé" ? "bg-amber-400 text-white" :
            "bg-rose-500 text-white"
          }`}>
            {t(detailDispoKey as any)}
          </span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: t("carte.details.progress"), val: `${projet.avancement}%`, icon: "ri-loader-4-line", color: "text-emerald-600" },
          { label: t("carte.details.delivery"), val: projet.datelivraison, icon: "ri-calendar-line", color: "text-[#0A2342]" },
          { label: t("carte.details.priceMin"), val: `${(projet.prixMin / 1_000_000).toFixed(0)}M DA`, icon: "ri-price-tag-3-line", color: "text-[#C9A227]" },
          { label: t("carte.details.available"), val: `${available.length} biens`, icon: "ri-key-line", color: "text-emerald-600" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-gray-50 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <i className={`${kpi.icon} ${kpi.color} text-xs`} />
              <span className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">{kpi.label}</span>
            </div>
            <p className={`text-sm font-bold ${kpi.color}`}>{kpi.val}</p>
          </div>
        ))}
      </div>

      {/* Barre avancement */}
      <div>
        <div className="flex justify-between text-[10px] text-gray-400 mb-1">
          <span>{t("carte.details.progress")}</span>
          <span className="font-bold text-emerald-600">{projet.avancement}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-2 rounded-full"
            style={{ width: `${projet.avancement}%`, background: "linear-gradient(90deg, #0A2342, #C9A227)" }}
          />
        </div>
      </div>

      {/* Localisation */}
      <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-3 py-2.5">
        <i className="ri-map-pin-2-line text-[#C9A227]" />
        <span>{projet.commune}, {t("carte.details.wilayaDe")} {projet.wilaya}</span>
        <span className="ml-auto text-[10px] text-gray-400 font-mono">
          {projet.lat.toFixed(4)}°N {projet.lng.toFixed(4)}°E
        </span>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">{projet.description}</p>

      {/* Biens disponibles */}
      {available.length > 0 && (
        <div>
          <p className="text-xs font-bold text-[#0A2342] mb-2">{t("carte.details.availableBiens", { count: available.length })}</p>
          <div className="space-y-1.5">
            {available.slice(0, 3).map((b) => (
              <div key={b.id} className="flex items-center justify-between bg-emerald-50 px-3 py-2 rounded-lg">
                <span className="text-xs font-semibold text-[#0A2342]">{b.type} — {b.superficie}m²</span>
                <span className="text-xs font-bold text-[#C9A227]">{(b.prix / 1_000_000).toFixed(0)}M DA</span>
              </div>
            ))}
            {available.length > 3 && (
              <p className="text-[10px] text-gray-400 text-center">{t("carte.details.moreBiens", { count: available.length - 3 })}</p>
            )}
          </div>
        </div>
      )}

      {/* CTAs */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={() => onNavigate(`/projet/${projet.id}`)}
          className="flex-1 py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
        >
          <i className="ri-eye-line" /> {t("carte.details.viewProject")}
        </button>
        <button
          onClick={() => onNavigate(`/promotions?wilaya=${encodeURIComponent(projet.wilaya)}`)}
          className="flex-1 py-3 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#0A2342] font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
        >
          <i className="ri-map-pin-line" /> {projet.wilaya}
        </button>
        <ShareButton
          title={projet.nom}
          description={`${projet.type} à ${projet.commune}, ${projet.wilaya}`}
          url={`${window.location.origin}/projet/${projet.id}`}
          variant="icon"
        />
      </div>
    </div>
  );
}
