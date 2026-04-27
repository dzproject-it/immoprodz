import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import PrixEvolutionChart from "./components/PrixEvolutionChart";

interface WilayaData {
  id: string;
  nom: string;
  code: string;
  region: "Centre" | "Est" | "Ouest" | "Sud";
  prixMedianM2: number;
  variationAnnuelle: number;
  nbProjets: number;
  nbBiens: number;
  tauxVente: number;
  lat: number;
  lng: number;
  communes: { nom: string; prixM2: number; nbBiens: number; variation: number }[];
}

const WILAYAS: WilayaData[] = [
  {
    id: "alger", nom: "Alger", code: "16", region: "Centre",
    prixMedianM2: 310000, variationAnnuelle: 8.2, nbProjets: 47, nbBiens: 1840, tauxVente: 78,
    lat: 36.7372, lng: 3.0869,
    communes: [
      { nom: "Hydra", prixM2: 420000, nbBiens: 120, variation: 9.5 },
      { nom: "Ben Aknoun", prixM2: 380000, nbBiens: 95, variation: 8.8 },
      { nom: "Bir Mourad Raïs", prixM2: 350000, nbBiens: 140, variation: 7.9 },
      { nom: "Kouba", prixM2: 280000, nbBiens: 210, variation: 6.4 },
      { nom: "El Harrach", prixM2: 220000, nbBiens: 180, variation: 5.2 },
      { nom: "Bab Ezzouar", prixM2: 260000, nbBiens: 165, variation: 7.1 },
    ],
  },
  {
    id: "oran", nom: "Oran", code: "31", region: "Ouest",
    prixMedianM2: 145000, variationAnnuelle: 5.7, nbProjets: 32, nbBiens: 1120, tauxVente: 82,
    lat: 35.6987, lng: -0.6349,
    communes: [
      { nom: "Bir El Djir", prixM2: 165000, nbBiens: 280, variation: 6.2 },
      { nom: "Es Senia", prixM2: 140000, nbBiens: 195, variation: 5.1 },
      { nom: "Aïn El Turck", prixM2: 190000, nbBiens: 88, variation: 7.4 },
      { nom: "Arzew", prixM2: 120000, nbBiens: 145, variation: 4.3 },
      { nom: "Gdyel", prixM2: 110000, nbBiens: 120, variation: 3.8 },
    ],
  },
  {
    id: "constantine", nom: "Constantine", code: "25", region: "Est",
    prixMedianM2: 285000, variationAnnuelle: 6.4, nbProjets: 19, nbBiens: 620, tauxVente: 67,
    lat: 36.3650, lng: 6.6147,
    communes: [
      { nom: "El Khroub", prixM2: 310000, nbBiens: 145, variation: 7.2 },
      { nom: "Hamma Bouziane", prixM2: 270000, nbBiens: 98, variation: 5.9 },
      { nom: "Didouche Mourad", prixM2: 255000, nbBiens: 76, variation: 5.4 },
      { nom: "Aïn Abid", prixM2: 230000, nbBiens: 62, variation: 4.8 },
    ],
  },
  {
    id: "annaba", nom: "Annaba", code: "23", region: "Est",
    prixMedianM2: 220000, variationAnnuelle: 9.1, nbProjets: 14, nbBiens: 480, tauxVente: 68,
    lat: 36.9000, lng: 7.7667,
    communes: [
      { nom: "Annaba Ville", prixM2: 260000, nbBiens: 120, variation: 10.2 },
      { nom: "El Bouni", prixM2: 195000, nbBiens: 145, variation: 8.4 },
      { nom: "Sidi Amar", prixM2: 175000, nbBiens: 98, variation: 7.6 },
      { nom: "Berrahal", prixM2: 155000, nbBiens: 72, variation: 6.1 },
    ],
  },
  {
    id: "setif", nom: "Sétif", code: "19", region: "Est",
    prixMedianM2: 195000, variationAnnuelle: 7.3, nbProjets: 22, nbBiens: 780, tauxVente: 61,
    lat: 36.1898, lng: 5.4106,
    communes: [
      { nom: "Sétif Ville", prixM2: 220000, nbBiens: 210, variation: 8.1 },
      { nom: "El Eulma", prixM2: 175000, nbBiens: 165, variation: 6.4 },
      { nom: "Aïn Arnat", prixM2: 160000, nbBiens: 120, variation: 5.8 },
      { nom: "Bougaa", prixM2: 145000, nbBiens: 88, variation: 4.9 },
    ],
  },
  {
    id: "tipaza", nom: "Tipaza", code: "42", region: "Centre",
    prixMedianM2: 95000, variationAnnuelle: 4.2, nbProjets: 11, nbBiens: 320, tauxVente: 88,
    lat: 36.5894, lng: 2.4444,
    communes: [
      { nom: "Koléa", prixM2: 110000, nbBiens: 95, variation: 5.1 },
      { nom: "Cherchell", prixM2: 130000, nbBiens: 48, variation: 6.2 },
      { nom: "Hadjout", prixM2: 85000, nbBiens: 72, variation: 3.8 },
      { nom: "Fouka", prixM2: 120000, nbBiens: 55, variation: 5.5 },
    ],
  },
  {
    id: "blida", nom: "Blida", code: "09", region: "Centre",
    prixMedianM2: 175000, variationAnnuelle: 5.1, nbProjets: 18, nbBiens: 640, tauxVente: 74,
    lat: 36.4719, lng: 2.8277,
    communes: [
      { nom: "Boufarik", prixM2: 185000, nbBiens: 145, variation: 5.6 },
      { nom: "Larbaa", prixM2: 165000, nbBiens: 120, variation: 4.8 },
      { nom: "Meftah", prixM2: 155000, nbBiens: 98, variation: 4.2 },
      { nom: "Bouinan", prixM2: 145000, nbBiens: 75, variation: 3.9 },
    ],
  },
  {
    id: "bejaia", nom: "Béjaïa", code: "06", region: "Est",
    prixMedianM2: 160000, variationAnnuelle: 6.8, nbProjets: 13, nbBiens: 390, tauxVente: 71,
    lat: 36.7506, lng: 5.0565,
    communes: [
      { nom: "Béjaïa Ville", prixM2: 185000, nbBiens: 98, variation: 7.5 },
      { nom: "Tichy", prixM2: 210000, nbBiens: 55, variation: 8.9 },
      { nom: "Aokas", prixM2: 175000, nbBiens: 42, variation: 7.1 },
      { nom: "El Kseur", prixM2: 140000, nbBiens: 68, variation: 5.4 },
    ],
  },
  {
    id: "tizi-ouzou", nom: "Tizi Ouzou", code: "15", region: "Centre",
    prixMedianM2: 140000, variationAnnuelle: 4.5, nbProjets: 10, nbBiens: 310, tauxVente: 65,
    lat: 36.7167, lng: 4.0500,
    communes: [
      { nom: "Tizi Ouzou Ville", prixM2: 160000, nbBiens: 95, variation: 5.2 },
      { nom: "Azazga", prixM2: 125000, nbBiens: 72, variation: 3.8 },
      { nom: "Draa Ben Khedda", prixM2: 135000, nbBiens: 58, variation: 4.1 },
    ],
  },
  {
    id: "tlemcen", nom: "Tlemcen", code: "13", region: "Ouest",
    prixMedianM2: 125000, variationAnnuelle: 3.9, nbProjets: 9, nbBiens: 280, tauxVente: 59,
    lat: 34.8828, lng: -1.3167,
    communes: [
      { nom: "Tlemcen Ville", prixM2: 145000, nbBiens: 88, variation: 4.5 },
      { nom: "Mansourah", prixM2: 120000, nbBiens: 65, variation: 3.6 },
      { nom: "Chetouane", prixM2: 110000, nbBiens: 52, variation: 3.2 },
    ],
  },
  {
    id: "batna", nom: "Batna", code: "05", region: "Est",
    prixMedianM2: 115000, variationAnnuelle: 3.5, nbProjets: 8, nbBiens: 245, tauxVente: 55,
    lat: 35.5559, lng: 6.1742,
    communes: [
      { nom: "Batna Ville", prixM2: 130000, nbBiens: 95, variation: 4.1 },
      { nom: "Tazoult", prixM2: 105000, nbBiens: 62, variation: 3.0 },
      { nom: "Aïn Touta", prixM2: 95000, nbBiens: 48, variation: 2.8 },
    ],
  },
  {
    id: "biskra", nom: "Biskra", code: "07", region: "Sud",
    prixMedianM2: 75000, variationAnnuelle: 2.8, nbProjets: 5, nbBiens: 145, tauxVente: 48,
    lat: 34.8500, lng: 5.7333,
    communes: [
      { nom: "Biskra Ville", prixM2: 85000, nbBiens: 72, variation: 3.2 },
      { nom: "Tolga", prixM2: 65000, nbBiens: 38, variation: 2.1 },
    ],
  },
];

function formatDZD(n: number): string {
  if (n >= 1000) return `${Math.round(n / 1000)}k DA`;
  return `${n} DA`;
}

function getPrixColor(prix: number, min: number, max: number): string {
  const ratio = (prix - min) / (max - min);
  if (ratio >= 0.8) return "#0A2342";
  if (ratio >= 0.6) return "#1a3a5c";
  if (ratio >= 0.4) return "#C9A227";
  if (ratio >= 0.2) return "#e8b84b";
  return "#f5d78e";
}

function getPrixBg(prix: number, min: number, max: number): string {
  const ratio = (prix - min) / (max - min);
  if (ratio >= 0.8) return "bg-[#0A2342]";
  if (ratio >= 0.6) return "bg-[#1a3a5c]";
  if (ratio >= 0.4) return "bg-[#C9A227]";
  if (ratio >= 0.2) return "bg-amber-300";
  return "bg-amber-100";
}

function getPrixTextColor(prix: number, min: number, max: number): string {
  const ratio = (prix - min) / (max - min);
  if (ratio >= 0.4) return "text-white";
  return "text-[#0A2342]";
}

const REGION_COLORS: Record<string, string> = {
  Centre: "bg-[#0A2342] text-white",
  Est: "bg-[#C9A227] text-[#0A2342]",
  Ouest: "bg-emerald-600 text-white",
  Sud: "bg-amber-100 text-amber-800",
};

export default function CarteDesPrixPage() {
  const { t } = useTranslation();
  useScrollReveal();
  const [selectedWilaya, setSelectedWilaya] = useState<WilayaData | null>(null);
  const [filterRegion, setFilterRegion] = useState<"all" | "Centre" | "Est" | "Ouest" | "Sud">("all");
  const [sortBy, setSortBy] = useState<"prix" | "variation" | "projets" | "taux">("prix");
  const [viewMode, setViewMode] = useState<"heatmap" | "liste" | "communes">("heatmap");
  const [search, setSearch] = useState("");

  const minPrix = Math.min(...WILAYAS.map((w) => w.prixMedianM2));
  const maxPrix = Math.max(...WILAYAS.map((w) => w.prixMedianM2));

  const filtered = useMemo(() => {
    let list = WILAYAS;
    if (filterRegion !== "all") list = list.filter((w) => w.region === filterRegion);
    if (search) list = list.filter((w) => w.nom.toLowerCase().includes(search.toLowerCase()));
    return [...list].sort((a, b) => {
      if (sortBy === "prix") return b.prixMedianM2 - a.prixMedianM2;
      if (sortBy === "variation") return b.variationAnnuelle - a.variationAnnuelle;
      if (sortBy === "projets") return b.nbProjets - a.nbProjets;
      return b.tauxVente - a.tauxVente;
    });
  }, [filterRegion, sortBy, search]);

  const avgPrix = Math.round(WILAYAS.reduce((s, w) => s + w.prixMedianM2, 0) / WILAYAS.length);
  const avgVariation = (WILAYAS.reduce((s, w) => s + w.variationAnnuelle, 0) / WILAYAS.length).toFixed(1);
  const topWilaya = [...WILAYAS].sort((a, b) => b.prixMedianM2 - a.prixMedianM2)[0];
  const topVariation = [...WILAYAS].sort((a, b) => b.variationAnnuelle - a.variationAnnuelle)[0];

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-24 pb-10 px-4 animate-[fadeInDown_0.5s_ease]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link to="/" className="text-white/40 hover:text-white/70 text-sm transition-colors cursor-pointer">{t("cdp.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line text-white/30 text-sm" />
            <span className="text-white/70 text-sm">{t("cdp.title")}</span>
          </div>
          <div className="flex items-start gap-4 flex-wrap mb-6">
            <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 shrink-0">
              <i className="ri-map-2-line text-[#C9A227] text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{t("cdp.title")}</h1>
              <p className="text-white/50 text-sm mt-1">{t("cdp.subtitle")}</p>
            </div>
          </div>

          {/* KPIs nationaux */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: t("cdp.kpi.national"), val: `${formatDZD(avgPrix)}/m²`, icon: "ri-price-tag-3-line", color: "text-[#C9A227]" },
              { label: t("cdp.kpi.hausse"), val: `+${avgVariation}%`, icon: "ri-line-chart-line", color: "text-emerald-400" },
              { label: t("cdp.kpi.chere"), val: topWilaya.nom, icon: "ri-building-2-line", color: "text-white/80" },
              { label: t("cdp.kpi.forteHausse"), val: `${topVariation.nom} +${topVariation.variationAnnuelle}%`, icon: "ri-arrow-up-line", color: "text-emerald-400" },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 rounded-xl p-3">
                <i className={`${s.icon} ${s.color} text-lg`} />
                <p className="text-white font-bold text-base mt-1">{s.val}</p>
                <p className="text-white/40 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Contrôles */}
        <div className="flex items-center gap-3 flex-wrap reveal">
          <div className="relative flex-1 min-w-48">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("cdp.search")}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white"
            />
          </div>

          <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1">
            {(["all", "Centre", "Est", "Ouest", "Sud"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setFilterRegion(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${filterRegion === r ? "bg-[#0A2342] text-white" : "text-gray-400 hover:text-gray-600"}`}
              >
                {r === "all" ? t("cdp.region.all") : r}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white"
          >
            <option value="prix">{t("cdp.sort.prix")}</option>
            <option value="variation">{t("cdp.sort.variation")}</option>
            <option value="projets">{t("cdp.sort.projets")}</option>
            <option value="taux">{t("cdp.sort.taux")}</option>
          </select>

          <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1">
            {[
              { key: "heatmap", icon: "ri-map-2-line", label: t("cdp.view.heatmap") },
              { key: "liste", icon: "ri-list-check-2", label: t("cdp.view.liste") },
              { key: "communes", icon: "ri-building-line", label: t("cdp.view.communes") },
            ].map((v) => (
              <button
                key={v.key}
                onClick={() => setViewMode(v.key as typeof viewMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${viewMode === v.key ? "bg-[#0A2342] text-white" : "text-gray-400 hover:text-gray-600"}`}
              >
                <i className={v.icon} /> {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Légende heatmap */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 reveal">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("cdp.legende")}</span>
            <div className="flex items-center gap-2 flex-1 min-w-48">
              <span className="text-xs text-gray-400">{formatDZD(minPrix)}</span>
              <div className="flex-1 h-3 rounded-full overflow-hidden flex">
                {["bg-amber-100", "bg-amber-300", "bg-[#C9A227]", "bg-[#1a3a5c]", "bg-[#0A2342]"].map((c, i) => (
                  <div key={i} className={`flex-1 ${c}`} />
                ))}
              </div>
              <span className="text-xs text-gray-400">{formatDZD(maxPrix)}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> {t("cdp.hausse.forte")}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> {t("cdp.hausse.moderee")}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300 inline-block" /> {t("cdp.hausse.stable")}</span>
            </div>
          </div>
        </div>

        {/* Vue Heatmap */}
        {viewMode === "heatmap" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {filtered.map((w) => {
                  const bgColor = getPrixColor(w.prixMedianM2, minPrix, maxPrix);
                  const isSelected = selectedWilaya?.id === w.id;
                  const ratio = (w.prixMedianM2 - minPrix) / (maxPrix - minPrix);
                  const textColor = ratio >= 0.4 ? "text-white" : "text-[#0A2342]";
                  const subTextColor = ratio >= 0.4 ? "text-white/60" : "text-gray-500";

                  return (
                    <button
                      key={w.id}
                      onClick={() => setSelectedWilaya(isSelected ? null : w)}
                      className={`relative p-4 rounded-2xl transition-all cursor-pointer text-left group ${isSelected ? "ring-2 ring-[#C9A227] ring-offset-2 scale-105" : "hover:scale-102 hover:opacity-90"}`}
                      style={{ backgroundColor: bgColor }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white/20 ${textColor}`}>{w.code}</span>
                        <span className={`text-[10px] font-bold ${w.variationAnnuelle >= 7 ? "text-emerald-300" : w.variationAnnuelle >= 5 ? "text-amber-300" : "text-white/60"}`}>
                          +{w.variationAnnuelle}%
                        </span>
                      </div>
                      <p className={`text-sm font-bold ${textColor} mb-0.5`}>{w.nom}</p>
                      <p className={`text-xs font-bold ${textColor}`}>{formatDZD(w.prixMedianM2)}</p>
                      <p className={`text-[10px] ${subTextColor}`}>/m²</p>
                      <div className={`absolute bottom-2 right-2 text-[9px] ${subTextColor}`}>
                        {w.nbProjets} {t("cdp.projets")}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl overflow-hidden border border-gray-100" style={{ height: "320px" }}>
                <iframe
                  title="Carte des prix Algérie"
                  src={`https://maps.google.com/maps?q=${selectedWilaya ? encodeURIComponent(selectedWilaya.nom + ", Algeria") : "Algeria"}&t=m&z=${selectedWilaya ? 11 : 5}&output=embed&iwloc=near`}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="space-y-4">
              {selectedWilaya ? (
                <>
                  <div
                    className="rounded-2xl p-5 text-white"
                    style={{ backgroundColor: getPrixColor(selectedWilaya.prixMedianM2, minPrix, maxPrix) }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${REGION_COLORS[selectedWilaya.region]}`}>{selectedWilaya.region}</span>
                      <button onClick={() => setSelectedWilaya(null)} className="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 cursor-pointer">
                        <i className="ri-close-line text-white text-xs" />
                      </button>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-1">{selectedWilaya.nom}</h2>
                    <p className="text-3xl font-bold text-white">{formatDZD(selectedWilaya.prixMedianM2)}<span className="text-base font-normal opacity-70">/m²</span></p>
                    <div className="flex items-center gap-1 mt-1">
                      <i className="ri-arrow-up-line text-emerald-300 text-sm" />
                      <span className="text-emerald-300 font-bold text-sm">+{selectedWilaya.variationAnnuelle}%</span>
                      <span className="text-white/50 text-xs">{t("cdp.detail.sur12mois")}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: t("cdp.detail.projets"), val: selectedWilaya.nbProjets, icon: "ri-building-2-line" },
                      { label: t("cdp.detail.biens"), val: selectedWilaya.nbBiens.toLocaleString(), icon: "ri-home-2-line" },
                      { label: t("cdp.detail.taux"), val: `${selectedWilaya.tauxVente}%`, icon: "ri-percent-line" },
                      { label: "Wilaya", val: `N°${selectedWilaya.code}`, icon: "ri-map-pin-line" },
                    ].map((kpi) => (
                      <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-3">
                        <i className={`${kpi.icon} text-[#C9A227] text-sm`} />
                        <p className="text-sm font-bold text-[#0A2342] mt-1">{kpi.val}</p>
                        <p className="text-[10px] text-gray-400">{kpi.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 p-4">
                    <h3 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider mb-3">{t("cdp.detail.communes")}</h3>
                    <div className="space-y-2">
                      {selectedWilaya.communes.map((c) => (
                        <div key={c.nom} className="flex items-center gap-3">
                          <div
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: getPrixColor(c.prixM2, minPrix, maxPrix) }}
                          />
                          <span className="text-xs text-gray-600 flex-1 truncate">{c.nom}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0A2342]">{formatDZD(c.prixM2)}</span>
                            <span className={`text-[10px] font-bold ${c.variation >= 7 ? "text-emerald-600" : c.variation >= 5 ? "text-amber-600" : "text-gray-400"}`}>
                              +{c.variation}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <PrixEvolutionChart
                    wilayaNom={selectedWilaya.nom}
                    prixActuel={selectedWilaya.prixMedianM2}
                    variation={selectedWilaya.variationAnnuelle}
                  />

                  <Link
                    to="/promotions"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-building-2-line" /> {t("cdp.detail.voir")} {selectedWilaya.nom}
                  </Link>
                </>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
                  <div className="w-14 h-14 flex items-center justify-center mx-auto mb-3 bg-[#C9A227]/10 rounded-2xl">
                    <i className="ri-map-pin-2-line text-[#C9A227] text-2xl" />
                  </div>
                  <p className="text-sm font-semibold text-[#0A2342] mb-1">{t("cdp.select.wilaya")}</p>
                  <p className="text-xs text-gray-400">{t("cdp.select.wilaya.desc")}</p>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <h3 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider mb-3">{t("cdp.classement")}</h3>
                <div className="space-y-2">
                  {[...WILAYAS].sort((a, b) => b.prixMedianM2 - a.prixMedianM2).slice(0, 5).map((w, idx) => (
                    <button
                      key={w.id}
                      onClick={() => setSelectedWilaya(w)}
                      className="w-full flex items-center gap-3 cursor-pointer hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors"
                    >
                      <span className="text-xs font-bold text-gray-400 w-4">#{idx + 1}</span>
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: getPrixColor(w.prixMedianM2, minPrix, maxPrix) }}
                      />
                      <span className="text-xs text-gray-600 flex-1 text-left">{w.nom}</span>
                      <span className="text-xs font-bold text-[#0A2342]">{formatDZD(w.prixMedianM2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Vue Liste */}
        {viewMode === "liste" && (
          <div className="space-y-3">
            {filtered.map((w) => {
              const bgCls = getPrixBg(w.prixMedianM2, minPrix, maxPrix);
              const txtCls = getPrixTextColor(w.prixMedianM2, minPrix, maxPrix);
              return (
                <div
                  key={w.id}
                  onClick={() => setSelectedWilaya(selectedWilaya?.id === w.id ? null : w)}
                  className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all hover:border-[#C9A227]/40 ${selectedWilaya?.id === w.id ? "border-[#C9A227]" : "border-gray-100"}`}
                >
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className={`${bgCls} ${txtCls} rounded-xl px-4 py-3 text-center shrink-0 min-w-24`}>
                      <p className="text-lg font-bold">{formatDZD(w.prixMedianM2)}</p>
                      <p className="text-[10px] opacity-70">/m²</p>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="text-sm font-bold text-[#0A2342]">{w.nom}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${REGION_COLORS[w.region]}`}>{w.region}</span>
                        <span className={`text-xs font-bold ${w.variationAnnuelle >= 7 ? "text-emerald-600" : w.variationAnnuelle >= 5 ? "text-amber-600" : "text-gray-400"}`}>
                          <i className="ri-arrow-up-line" />+{w.variationAnnuelle}%{t("cdp.sur12mois")}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-400 flex-wrap">
                        <span><i className="ri-building-2-line mr-1" />{w.nbProjets} {t("cdp.projets")}</span>
                        <span><i className="ri-home-2-line mr-1" />{w.nbBiens.toLocaleString()} biens</span>
                        <span><i className="ri-percent-line mr-1" />{w.tauxVente}% vendus</span>
                      </div>
                    </div>

                    <div className="shrink-0 w-32">
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${((w.prixMedianM2 - minPrix) / (maxPrix - minPrix)) * 100}%`,
                            backgroundColor: getPrixColor(w.prixMedianM2, minPrix, maxPrix),
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                        <span>{formatDZD(minPrix)}</span>
                        <span>{formatDZD(maxPrix)}</span>
                      </div>
                    </div>

                    <Link
                      to="/promotions"
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-eye-line" /> {t("cdp.detail.voir").split(" ")[0]}
                    </Link>
                  </div>

                  {selectedWilaya?.id === w.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{t("cdp.detail.communes")}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {w.communes.map((c) => (
                          <div key={c.nom} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                            <span className="text-xs text-gray-600 truncate">{c.nom}</span>
                            <div className="text-right shrink-0 ml-2">
                              <p className="text-xs font-bold text-[#0A2342]">{formatDZD(c.prixM2)}</p>
                              <p className={`text-[9px] font-bold ${c.variation >= 7 ? "text-emerald-600" : "text-amber-600"}`}>+{c.variation}%</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Vue Communes */}
        {viewMode === "communes" && (
          <div className="space-y-4">
            {filtered.map((w) => (
              <div key={w.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
                <div
                  className="flex items-center justify-between px-5 py-3 cursor-pointer"
                  style={{ backgroundColor: getPrixColor(w.prixMedianM2, minPrix, maxPrix) + "22" }}
                  onClick={() => setSelectedWilaya(selectedWilaya?.id === w.id ? null : w)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getPrixColor(w.prixMedianM2, minPrix, maxPrix) }}
                    />
                    <span className="text-sm font-bold text-[#0A2342]">{w.nom}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${REGION_COLORS[w.region]}`}>{w.region}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-[#0A2342]">{formatDZD(w.prixMedianM2)}/m²</span>
                    <span className="text-xs font-bold text-emerald-600">+{w.variationAnnuelle}%</span>
                    <i className={`ri-arrow-down-s-line text-gray-400 transition-transform ${selectedWilaya?.id === w.id ? "rotate-180" : ""}`} />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 p-4">
                  {w.communes.map((c) => {
                    const cBg = getPrixBg(c.prixM2, minPrix, maxPrix);
                    const cTxt = getPrixTextColor(c.prixM2, minPrix, maxPrix);
                    return (
                      <div key={c.nom} className={`${cBg} ${cTxt} rounded-xl p-3`}>
                        <p className="text-xs font-bold truncate mb-1">{c.nom}</p>
                        <p className="text-base font-bold">{formatDZD(c.prixM2)}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[9px] opacity-70">/m²</span>
                          <span className={`text-[10px] font-bold ${c.variation >= 7 ? "text-emerald-300" : "text-amber-300"}`}>+{c.variation}%</span>
                        </div>
                        <p className="text-[9px] opacity-60 mt-0.5">{c.nbBiens} biens</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Comparatif régional */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 reveal">
          <h2 className="text-sm font-bold text-[#0A2342] mb-5 flex items-center gap-2">
            <i className="ri-bar-chart-grouped-line text-[#C9A227]" /> {t("cdp.comparatif")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {(["Centre", "Est", "Ouest", "Sud"] as const).map((region) => {
              const regionWilayas = WILAYAS.filter((w) => w.region === region);
              const avgRegion = Math.round(regionWilayas.reduce((s, w) => s + w.prixMedianM2, 0) / regionWilayas.length);
              const avgVar = (regionWilayas.reduce((s, w) => s + w.variationAnnuelle, 0) / regionWilayas.length).toFixed(1);
              const totalProjets = regionWilayas.reduce((s, w) => s + w.nbProjets, 0);
              return (
                <div key={region} className="bg-gray-50 rounded-xl p-4">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${REGION_COLORS[region]}`}>{region}</span>
                  <p className="text-xl font-bold text-[#0A2342] mt-2">{formatDZD(avgRegion)}</p>
                  <p className="text-xs text-gray-400">{t("cdp.comparatif.median")}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs">
                    <span className="text-emerald-600 font-bold">+{avgVar}%{t("cdp.sur12mois")}</span>
                    <span className="text-gray-400">{totalProjets} {t("cdp.projets")}</span>
                  </div>
                  <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-1.5 rounded-full bg-[#C9A227]"
                      style={{ width: `${(avgRegion / maxPrix) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
