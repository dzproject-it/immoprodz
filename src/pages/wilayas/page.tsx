import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { wilayas } from "@/mocks/wilayas";
import { projets } from "@/mocks/projets";
import ProjetsPharesWilaya from "./components/ProjetsPharesWilaya";

// Données enrichies par wilaya
interface WilayaStats {
  code: string;
  nom: string;
  region: string;
  nbProjets: number;
  nbPromoActifs: number;
  prixMoyenM2: number;
  totalBiens: number;
  biensDisponibles: number;
  lat: number;
  lng: number;
}

// Prix moyens par wilaya (DZD / m²) - données réalistes
const PRIX_MOYEN_M2: Record<string, number> = {
  "Alger": 280000,
  "Oran": 185000,
  "Constantine": 165000,
  "Annaba": 155000,
  "Sétif": 140000,
  "Blida": 175000,
  "Tipaza": 160000,
  "Boumerdès": 170000,
  "Tizi Ouzou": 145000,
  "Béjaïa": 135000,
  "Batna": 125000,
  "Jijel": 118000,
  "Skikda": 128000,
  "Guelma": 112000,
  "Souk Ahras": 108000,
  "El Tarf": 105000,
  "Tébessa": 100000,
  "Oum El Bouaghi": 105000,
  "Khenchela": 98000,
  "Mila": 108000,
  "Bordj Bou Arréridj": 112000,
  "M'Sila": 95000,
  "Biskra": 105000,
  "Médéa": 128000,
  "Aïn Defla": 118000,
  "Tissemsilt": 92000,
  "Chlef": 115000,
  "Mostaganem": 128000,
  "Mascara": 110000,
  "Relizane": 105000,
  "Tiaret": 108000,
  "Saïda": 95000,
  "Aïn Témouchent": 118000,
  "Sidi Bel Abbès": 132000,
  "Tlemcen": 148000,
  "Naâma": 78000,
  "El Bayadh": 72000,
  "Djelfa": 88000,
  "Laghouat": 82000,
  "Ouargla": 92000,
  "Ghardaïa": 85000,
  "El Oued": 75000,
  "Béchar": 68000,
  "Adrar": 55000,
  "Tamanrasset": 65000,
  "Illizi": 52000,
  "Tindouf": 48000,
  "In Salah": 50000,
  "Djanet": 55000,
  "Bordj Badji Mokhtar": 45000,
  "In Guezzam": 42000,
  "Touggourt": 78000,
  "El M'Ghair": 72000,
  "El Meniaa": 68000,
  "Timimoun": 58000,
  "Béni Abbès": 52000,
  "Ouled Djellal": 70000,
};

// Coordonnées approximatives pour la mini-carte SVG de chaque wilaya
const WILAYA_COORDS: Record<string, [number, number]> = {
  "Adrar": [27.87, -0.29], "Chlef": [36.17, 1.33], "Laghouat": [33.80, 2.87],
  "Oum El Bouaghi": [35.92, 7.11], "Batna": [35.56, 6.17], "Béjaïa": [36.75, 5.08],
  "Biskra": [34.85, 5.73], "Béchar": [31.62, -2.22], "Blida": [36.47, 2.83],
  "Bouira": [36.38, 3.90], "Tamanrasset": [22.79, 5.52], "Tébessa": [35.40, 8.12],
  "Tlemcen": [34.88, -1.32], "Tiaret": [35.37, 1.32], "Tizi Ouzou": [36.72, 4.04],
  "Alger": [36.74, 3.09], "Djelfa": [34.67, 3.26], "Jijel": [36.82, 5.77],
  "Sétif": [36.19, 5.41], "Saïda": [34.84, 0.15], "Skikda": [36.88, 6.91],
  "Sidi Bel Abbès": [35.19, -0.63], "Annaba": [36.90, 7.75], "Guelma": [36.46, 7.43],
  "Constantine": [36.37, 6.61], "Médéa": [36.26, 2.75], "Mostaganem": [35.93, 0.09],
  "M'Sila": [35.71, 4.54], "Mascara": [35.40, 0.14], "Relizane": [35.74, 0.56],
  "Timimoun": [29.26, 0.24], "Bordj Badji Mokhtar": [21.33, 0.95],
  "Ouled Djellal": [34.42, 5.07], "Béni Abbès": [30.13, -2.17],
  "In Salah": [27.20, 2.47], "In Guezzam": [19.57, 5.77], "Touggourt": [33.10, 6.07],
  "Djanet": [24.56, 9.48], "El M'Ghair": [33.95, 5.92], "El Meniaa": [30.55, 2.82],
};

const REGION_COLORS: Record<string, { bg: string; text: string; badge: string }> = {
  "Centre": { bg: "bg-emerald-50", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700" },
  "Est":    { bg: "bg-amber-50",   text: "text-amber-700",   badge: "bg-amber-100 text-amber-700" },
  "Ouest":  { bg: "bg-violet-50",  text: "text-violet-700",  badge: "bg-violet-100 text-violet-700" },
  "Sud":    { bg: "bg-orange-50",  text: "text-orange-700",  badge: "bg-orange-100 text-orange-700" },
  "Nord":   { bg: "bg-sky-50",     text: "text-sky-700",     badge: "bg-sky-100 text-sky-700" },
};

const REGIONS_FILTER = ["Toutes", "Centre", "Est", "Ouest", "Sud"] as const;

export default function WilayasPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("Toutes");
  const [sortBy, setSortBy] = useState<"projets" | "prix" | "nom">("projets");
  const [selectedWilaya, setSelectedWilaya] = useState<WilayaStats | null>(null);
  const [activePanel, setActivePanel] = useState<"fiche" | "projets">("fiche");

  // Calcul des stats par wilaya
  const wilayaStats = useMemo<WilayaStats[]>(() => {
    return wilayas.map((w) => {
      const projetsDansWilaya = projets.filter((p) => p.wilaya === w.nom);
      const promoteurs = new Set(projetsDansWilaya.map((p) => p.promoteur));
      const tousLesBiens = projetsDansWilaya.flatMap((p) => p.biens);
      const biensDispos = tousLesBiens.filter((b) => b.disponibilite === "Disponible");
      const coords = WILAYA_COORDS[w.nom];
      return {
        code: w.code,
        nom: w.nom,
        region: w.region,
        nbProjets: projetsDansWilaya.length,
        nbPromoActifs: promoteurs.size,
        prixMoyenM2: PRIX_MOYEN_M2[w.nom] ?? 80000,
        totalBiens: tousLesBiens.length,
        biensDisponibles: biensDispos.length,
        lat: coords ? coords[0] : 28,
        lng: coords ? coords[1] : 2,
      };
    });
  }, []);

  const filtered = useMemo(() => {
    return wilayaStats
      .filter((w) => {
        const searchOk = !search || w.nom.toLowerCase().includes(search.toLowerCase()) || w.code.includes(search);
        const regionOk = regionFilter === "Toutes" || w.region === regionFilter;
        return searchOk && regionOk;
      })
      .sort((a, b) => {
        if (sortBy === "projets") return b.nbProjets - a.nbProjets;
        if (sortBy === "prix") return b.prixMoyenM2 - a.prixMoyenM2;
        return a.nom.localeCompare(b.nom);
      });
  }, [wilayaStats, search, regionFilter, sortBy]);

  const totalProjets = wilayaStats.reduce((s, w) => s + w.nbProjets, 0);
  const wilayasActives = wilayaStats.filter((w) => w.nbProjets > 0).length;
  const prixMoyenNational = Math.round(
    wilayaStats.reduce((s, w) => s + w.prixMoyenM2, 0) / wilayaStats.length
  );

  return (
    <div className="min-h-screen bg-[#F8F8F8] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-28 pb-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <nav className="flex items-center gap-2 text-xs text-white/50 mb-6 animate-[fadeInDown_0.4s_ease]">
            <Link to="/" className="hover:text-[#C9A227] transition-colors">{t("wil.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white/80">{t("wil.breadcrumb.page")}</span>
          </nav>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="animate-[fadeInUp_0.5s_ease]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
                  <i className="ri-map-2-line text-[#C9A227] text-lg" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">{t("wil.hero.title")}</h1>
              </div>
              <p className="text-white/60 text-sm max-w-xl">{t("wil.hero.subtitle")}</p>
            </div>
            <div className="flex gap-6 animate-[fadeInUp_0.6s_ease]">
              {[
                { val: `${wilayasActives}`, label: t("wil.hero.stat.active"), icon: "ri-map-pin-line" },
                { val: `${totalProjets}`, label: t("wil.hero.stat.projets"), icon: "ri-building-2-line" },
                { val: `${(prixMoyenNational / 1000).toFixed(0)}k DA/m²`, label: t("wil.hero.stat.prix"), icon: "ri-price-tag-3-line" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <i className={`${s.icon} text-[#C9A227] text-sm`} />
                    <p className="text-2xl font-bold text-white">{s.val}</p>
                  </div>
                  <p className="text-xs text-white/40">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Filtres */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-8 flex flex-col sm:flex-row gap-4 items-center reveal">
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <i className="ri-search-line text-gray-400 text-sm" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("wil.filter.search")}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#F8F8F8] rounded-xl border border-gray-100 focus:outline-none focus:border-[#C9A227] text-sm"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {REGIONS_FILTER.map((r) => {
              const rColors = r !== "Toutes" ? REGION_COLORS[r] : null;
              return (
                <button
                  key={r}
                  onClick={() => setRegionFilter(r)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    regionFilter === r
                      ? "bg-[#0A2342] text-white"
                      : rColors ? `${rColors.bg} ${rColors.text}` : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-gray-400">{t("wil.filter.sortBy")}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 text-xs bg-[#F8F8F8] border border-gray-100 rounded-xl focus:outline-none focus:border-[#C9A227] cursor-pointer"
            >
              <option value="projets">{t("wil.filter.sort.projets")}</option>
              <option value="prix">{t("wil.filter.sort.prix")}</option>
              <option value="nom">{t("wil.filter.sort.nom")}</option>
            </select>
          </div>
        </div>

        {/* Grille principale */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Liste wilayas */}
          <div className="lg:col-span-2">
            <p className="text-xs text-gray-400 mb-4">{filtered.length} {filtered.length !== 1 ? t("wil.results.countPlural") : t("wil.results.count")}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((w, idx) => {
                const rColors = REGION_COLORS[w.region] ?? REGION_COLORS["Sud"];
                const isSelected = selectedWilaya?.code === w.code;
                return (
                  <button
                    key={w.code}
                    onClick={() => setSelectedWilaya(isSelected ? null : w)}
                    className={`reveal delay-${Math.min((idx % 2 + 1) * 100, 200)} text-left bg-white rounded-2xl p-5 border transition-all cursor-pointer group ${
                      isSelected
                        ? "border-[#C9A227] ring-2 ring-[#C9A227]/20"
                        : "border-gray-100 hover:border-[#C9A227]/40"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342] text-[#C9A227] font-bold text-sm">
                          {w.code}
                        </div>
                        <div>
                          <h3 className="font-bold text-[#0A2342] text-sm group-hover:text-[#C9A227] transition-colors">{w.nom}</h3>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${rColors.badge}`}>
                            {w.region}
                          </span>
                        </div>
                      </div>
                      <i className={`ri-arrow-right-s-line text-gray-300 group-hover:text-[#C9A227] transition-colors text-lg ${isSelected ? "rotate-90" : ""}`} />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-[#F8F8F8] rounded-xl px-3 py-2">
                        <p className="text-[9px] text-gray-400 uppercase tracking-wider">{t("wil.card.projets")}</p>
                        <p className={`text-lg font-bold ${w.nbProjets > 0 ? "text-[#0A2342]" : "text-gray-300"}`}>
                          {w.nbProjets}
                        </p>
                      </div>
                      <div className="bg-[#F8F8F8] rounded-xl px-3 py-2">
                        <p className="text-[9px] text-gray-400 uppercase tracking-wider">{t("wil.card.promoteurs")}</p>
                        <p className={`text-lg font-bold ${w.nbPromoActifs > 0 ? "text-[#0A2342]" : "text-gray-300"}`}>
                          {w.nbPromoActifs}
                        </p>
                      </div>
                      <div className="bg-[#F8F8F8] rounded-xl px-3 py-2 col-span-2">
                        <p className="text-[9px] text-gray-400 uppercase tracking-wider">{t("wil.card.prixMoyen")}</p>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-sm font-bold text-[#C9A227]">
                            {(w.prixMoyenM2 / 1000).toFixed(0)}k DA/m²
                          </p>
                          {w.biensDisponibles > 0 && (
                            <span className="text-[9px] bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">
                              {w.biensDisponibles} {t("wil.card.biensDispo")}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-1 rounded-full bg-gradient-to-r from-[#0A2342] to-[#C9A227]"
                            style={{ width: `${Math.min(100, (w.prixMoyenM2 / 300000) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {w.nbProjets > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400">{w.totalBiens} {t("wil.card.totalBiens")}</span>
                        <span className="text-[10px] text-[#C9A227] font-semibold flex items-center gap-1">
                          <i className="ri-eye-line text-[10px]" />
                          {t("wil.card.viewFiche")}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fiche détaillée wilaya sélectionnée */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 space-y-4">
              {selectedWilaya && (
                <div className="flex items-center gap-1 bg-white border border-gray-100 rounded-2xl p-1">
                  {[
                    { key: "fiche", label: t("wil.panel.fiche"), icon: "ri-map-pin-2-line" },
                    { key: "projets", label: t("wil.panel.projets"), icon: "ri-building-2-line" },
                  ].map((tp) => (
                    <button
                      key={tp.key}
                      onClick={() => setActivePanel(tp.key as typeof activePanel)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        activePanel === tp.key ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
                      }`}
                    >
                      <i className={tp.icon} />
                      {tp.label}
                    </button>
                  ))}
                </div>
              )}

              {selectedWilaya ? (
                activePanel === "fiche" ? (
                  <WilayaFiche wilaya={selectedWilaya} />
                ) : (
                  <ProjetsPharesWilaya wilayaSelectionnee={selectedWilaya.nom} />
                )
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center reveal">
                  <div className="w-16 h-16 flex items-center justify-center bg-[#0A2342]/5 rounded-2xl mx-auto mb-4">
                    <i className="ri-map-pin-2-line text-[#0A2342]/30 text-2xl" />
                  </div>
                  <p className="font-bold text-[#0A2342] mb-2 text-sm">{t("wil.empty.title")}</p>
                  <p className="text-xs text-gray-400 leading-relaxed">{t("wil.empty.desc")}</p>

                  <div className="mt-6 text-left">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">{t("wil.empty.topTitle")}</p>
                    <div className="space-y-2">
                      {wilayaStats
                        .filter((w) => w.nbProjets > 0)
                        .sort((a, b) => b.nbProjets - a.nbProjets)
                        .slice(0, 5)
                        .map((w, i) => (
                          <button
                            key={w.code}
                            onClick={() => setSelectedWilaya(w)}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-left"
                          >
                            <span className="w-5 h-5 flex items-center justify-center rounded-full bg-[#C9A227]/10 text-[#C9A227] text-[10px] font-bold flex-shrink-0">
                              {i + 1}
                            </span>
                            <span className="text-xs font-semibold text-[#0A2342] flex-1">{w.nom}</span>
                            <span className="text-[10px] text-gray-400">{w.nbProjets} {t("wil.card.projets").toLowerCase()}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

// ─── Fiche Wilaya détaillée ────────────────────────────────────────────────

function WilayaFiche({ wilaya }: { wilaya: WilayaStats }) {
  const { t } = useTranslation();
  const projetsDansWilaya = projets.filter((p) => p.wilaya === wilaya.nom);
  const rColors = REGION_COLORS[wilaya.region] ?? REGION_COLORS["Sud"];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="relative h-48 bg-[#0A2342] overflow-hidden">
        <iframe
          title={`Carte ${wilaya.nom}`}
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${(wilaya.lng - 1).toFixed(2)},${(wilaya.lat - 0.8).toFixed(2)},${(wilaya.lng + 1).toFixed(2)},${(wilaya.lat + 0.8).toFixed(2)}&layer=mapnik&marker=${wilaya.lat},${wilaya.lng}`}
          className="w-full h-full border-0"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 to-transparent pointer-events-none" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227] text-[#0A2342] font-bold text-xs">
                {wilaya.code}
              </span>
              <h2 className="text-white font-bold text-lg">{wilaya.nom}</h2>
            </div>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${rColors.badge}`}>
              {t("wil.fiche.region")} {wilaya.region}
            </span>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(wilaya.nom + " Algérie")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-semibold backdrop-blur transition-colors cursor-pointer"
          >
            <i className="ri-external-link-line text-xs" />
            {t("wil.fiche.googleMaps")}
          </a>
        </div>
      </div>

      <div className="p-5 border-b border-gray-50">
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: "ri-building-2-line", label: t("wil.fiche.projets"), val: `${wilaya.nbProjets}`, color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
            { icon: "ri-user-star-line", label: t("wil.fiche.promoteurs"), val: `${wilaya.nbPromoActifs}`, color: "text-violet-600", bg: "bg-violet-50" },
            { icon: "ri-price-tag-3-line", label: t("wil.fiche.prixMoyen"), val: `${(wilaya.prixMoyenM2 / 1000).toFixed(0)}k DA`, color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
            { icon: "ri-key-line", label: t("wil.fiche.biensDispo"), val: `${wilaya.biensDisponibles}`, color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-xl px-3 py-3`}>
              <div className="flex items-center gap-1.5 mb-1">
                <i className={`${s.icon} ${s.color} text-xs`} />
                <span className="text-[9px] text-gray-400 uppercase tracking-wider">{s.label}</span>
              </div>
              <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
            </div>
          ))}
        </div>
      </div>

      {projetsDansWilaya.length > 0 ? (
        <div className="p-5">
          <p className="text-xs font-bold text-[#0A2342] uppercase tracking-wider mb-3">{t("wil.fiche.projetsTitle")}</p>
          <div className="space-y-3">
            {projetsDansWilaya.map((p) => (
              <Link
                key={p.id}
                to={`/projet/${p.id}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#C9A227]/30 hover:bg-[#F8F8F8] transition-all group"
              >
                <div className="w-12 h-10 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                  <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                    <i className="ri-map-pin-line text-[9px] text-[#C9A227]" />
                    {p.commune}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                    p.disponibilite === "Disponible" ? "bg-emerald-100 text-emerald-700" :
                    p.disponibilite === "Réservé" ? "bg-amber-100 text-amber-700" :
                    "bg-rose-100 text-rose-600"
                  }`}>
                    {p.disponibilite}
                  </span>
                  <p className="text-[10px] text-[#C9A227] font-semibold mt-1">
                    {(p.prixMin / 1_000_000).toFixed(0)}M DA
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <Link
            to={`/carte?wilaya=${encodeURIComponent(wilaya.nom)}`}
            className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            <i className="ri-map-pin-line" />
            {t("wil.fiche.viewMap")}
          </Link>
        </div>
      ) : (
        <div className="p-6 text-center">
          <div className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-xl mx-auto mb-3">
            <i className="ri-building-2-line text-gray-300 text-lg" />
          </div>
          <p className="text-sm font-semibold text-gray-400 mb-1">{t("wil.fiche.noProjects")}</p>
          <p className="text-xs text-gray-300">{t("wil.fiche.noProjectsDesc")}</p>
          <Link
            to="/contact"
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#C9A227] hover:underline font-semibold"
          >
            <i className="ri-add-line text-xs" />
            {t("wil.fiche.addProject")}
          </Link>
        </div>
      )}
    </div>
  );
}
