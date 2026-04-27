import { useState } from "react";

interface ProjetLivre {
  id: string;
  nom: string;
  wilaya: string;
  commune: string;
  annee: string;
  logements: number;
  type: string;
  superficie: number;
  avant: string;
  apres: string;
  description: string;
  highlights: string[];
}

const PROJETS_LIVRES: ProjetLivre[] = [
  {
    id: "l1",
    nom: "Résidence Kouba Garden",
    wilaya: "Alger",
    commune: "Kouba",
    annee: "2024",
    logements: 72,
    type: "Résidence",
    superficie: 4800,
    avant: "https://readdy.ai/api/search-image?query=construction%20site%20Algeria%20residential%20building%20concrete%20frame%20unfinished%20structure%20workers%20scaffolding%20bare%20terrain%20foundation%20excavation%20work%20in%20progress&width=700&height=500&seq=avant1&orientation=landscape",
    apres: "https://readdy.ai/api/search-image?query=modern%20completed%20luxury%20apartment%20building%20Algeria%20Alger%20Kouba%20white%20facade%20garden%20entrance%20palm%20trees%20residential%20complex%20finished%20delivered&width=700&height=500&seq=apres1&orientation=landscape",
    description: "72 logements de type F3 et F4, livrés en avance sur le calendrier. Espaces verts, parking souterrain, ascenseur double et domotique intégrée.",
    highlights: ["Livraison anticipée", "ISO 9001", "Parking 90 places", "Ascenseur double"],
  },
  {
    id: "l2",
    nom: "Cité Ain Naadja Premium",
    wilaya: "Alger",
    commune: "Ain Naadja",
    annee: "2023",
    logements: 48,
    type: "Résidence",
    superficie: 3200,
    avant: "https://readdy.ai/api/search-image?query=empty%20land%20construction%20site%20Algeria%20Algiers%20residential%20project%20beginning%20excavation%20machinery%20workers%20raw%20terrain%20urban%20development%20beginning&width=700&height=500&seq=avant2&orientation=landscape",
    apres: "https://readdy.ai/api/search-image?query=elegant%20finished%20apartment%20complex%20Algeria%20Algiers%20premium%20white%20modern%20facade%20balconies%20landscaped%20garden%20courtyard%20residential%20delivered%20keys&width=700&height=500&seq=apres2&orientation=landscape",
    description: "Programme haut standing de 48 appartements avec vue panoramique. Finitions premium, terrasses privées, piscine commune sur le toit.",
    highlights: ["Piscine rooftop", "Vue panoramique", "Terrasses privées", "Conforme CNL"],
  },
  {
    id: "l3",
    nom: "Les Villas Sahel Tipaza",
    wilaya: "Tipaza",
    commune: "Hadjout",
    annee: "2023",
    logements: 24,
    type: "Lotissement",
    superficie: 12000,
    avant: "https://readdy.ai/api/search-image?query=empty%20land%20plot%20Algeria%20Tipaza%20coastal%20area%20construction%20beginning%20surveying%20infrastructure%20earthworks%20bare%20land%20near%20sea%20Mediterranean%20coast&width=700&height=500&seq=avant3&orientation=landscape",
    apres: "https://readdy.ai/api/search-image?query=beautiful%20finished%20villas%20Algeria%20Tipaza%20coastal%20Mediterranean%20houses%20white%20architecture%20garden%20lush%20green%20sea%20view%20residential%20completed%20neighborhood&width=700&height=500&seq=apres3&orientation=landscape",
    description: "24 villas individuelles viabilisées à 3 km de la mer. Lotissement sécurisé, axes asphalté, réseaux eau/gaz/électricité complets.",
    highlights: ["3 km de la mer", "Viabilisé 100%", "Sécurisé 24h", "Quartier calme"],
  },
  {
    id: "l4",
    nom: "Centre Commercial Oran West",
    wilaya: "Oran",
    commune: "Es Senia",
    annee: "2022",
    logements: 36,
    type: "Local commercial",
    superficie: 5600,
    avant: "https://readdy.ai/api/search-image?query=commercial%20building%20under%20construction%20Algeria%20Oran%20steel%20frame%20concrete%20skeleton%20industrial%20zone%20workers%20cranes%20construction%20phase&width=700&height=500&seq=avant4&orientation=landscape",
    apres: "https://readdy.ai/api/search-image?query=modern%20commercial%20center%20shopping%20mall%20Algeria%20Oran%20glass%20facade%20exterior%20night%20illumination%20completed%20building%20luxury%20stores%20retail&width=700&height=500&seq=apres4&orientation=landscape",
    description: "36 locaux commerciaux sur 3 niveaux avec parking 120 places. Climatisation centrale, monte-charge, fibre optique, groupes électrogènes.",
    highlights: ["36 locaux", "Parking 120 pl.", "Fibre optique", "Climatisation centrale"],
  },
  {
    id: "l5",
    nom: "Résidence El Khroub Heights",
    wilaya: "Constantine",
    commune: "El Khroub",
    annee: "2022",
    logements: 60,
    type: "Résidence",
    superficie: 4100,
    avant: "https://readdy.ai/api/search-image?query=hilltop%20construction%20site%20Constantine%20Algeria%20apartment%20building%20foundations%20structure%20workers%20concrete%20panoramic%20view%20mountains%20raw%20site&width=700&height=500&seq=avant5&orientation=landscape",
    apres: "https://readdy.ai/api/search-image?query=completed%20luxury%20apartment%20block%20Constantine%20Algeria%20El%20Khroub%20elevated%20position%20panoramic%20view%20mountains%20modern%20architecture%20finished%20delivered%20balconies&width=700&height=500&seq=apres5&orientation=landscape",
    description: "60 appartements sur les hauteurs d'El Khroub avec vue imprenable. Matériaux locaux nobles, grande terrasse commune, garden club.",
    highlights: ["Vue panoramique", "Garden club", "Matériaux nobles", "Certifié RPA 2003"],
  },
  {
    id: "l6",
    nom: "Tour Bureaux Annaba Center",
    wilaya: "Annaba",
    commune: "Annaba",
    annee: "2021",
    logements: 28,
    type: "Local commercial",
    superficie: 3900,
    avant: "https://readdy.ai/api/search-image?query=office%20tower%20construction%20Annaba%20Algeria%20urban%20center%20building%20skeleton%20steel%20concrete%20frame%20workers%20machinery%20city%20development&width=700&height=500&seq=avant6&orientation=landscape",
    apres: "https://readdy.ai/api/search-image?query=modern%20office%20tower%20Annaba%20Algeria%20city%20center%20glass%20facade%20professional%20business%20building%20completed%20architecture%20urban%20premium&width=700&height=500&seq=apres6&orientation=landscape",
    description: "28 espaces de bureaux et plateaux aménageables au cœur d'Annaba. Architecture moderne, domiciliation entreprise, salle de conférence partagée.",
    highlights: ["28 bureaux", "Salle conf.", "Domiciliation", "Centre-ville"],
  },
];

const TYPES = ["Tous", "Résidence", "Lotissement", "Local commercial"];

export default function ProjetsLivres() {
  const [activeId, setActiveId] = useState<string>(PROJETS_LIVRES[0].id);
  const [compareMode, setCompareMode] = useState<Record<string, "avant" | "apres">>({});
  const [filterType, setFilterType] = useState("Tous");
  const [showGallery, setShowGallery] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const filtered = filterType === "Tous"
    ? PROJETS_LIVRES
    : PROJETS_LIVRES.filter((p) => p.type === filterType);

  const getView = (id: string) => compareMode[id] || "apres";
  const toggleView = (id: string) => {
    setCompareMode((prev) => ({ ...prev, [id]: prev[id] === "avant" ? "apres" : "avant" }));
  };

  const active = PROJETS_LIVRES.find((p) => p.id === activeId) || PROJETS_LIVRES[0];

  const openGallery = (idx: number) => {
    setGalleryIdx(idx);
    setShowGallery(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0A2342] dark:text-white flex items-center gap-2">
            <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#C9A227]/10">
              <i className="ri-building-2-line text-[#C9A227] text-xs" />
            </div>
            Projets livrés — {PROJETS_LIVRES.length} réalisations
          </h2>
          <p className="text-xs text-gray-400 mt-1">Galerie avant/après des projets finalisés et remis aux acquéreurs</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filterType === t ? "bg-[#0A2342] dark:bg-[#C9A227] text-white dark:text-[#0A2342]" : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:bg-gray-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Hero du projet sélectionné */}
      <div className="bg-[#0A2342] rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Avant/Après slider */}
          <div className="relative h-72 lg:h-80 overflow-hidden">
            <div className="absolute inset-0">
              {/* Image principale */}
              <img
                src={getView(active.id) === "avant" ? active.avant : active.apres}
                alt={`${active.nom} — ${getView(active.id) === "avant" ? "Avant" : "Après"}`}
                className="w-full h-full object-cover object-top transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/60 to-transparent" />
            </div>

            {/* Toggle avant/après */}
            <div className="absolute top-4 left-4 flex rounded-xl overflow-hidden border border-white/30">
              {(["avant", "apres"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setCompareMode((prev) => ({ ...prev, [active.id]: v }))}
                  className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    getView(active.id) === v ? "bg-[#C9A227] text-[#0A2342]" : "bg-[#0A2342]/60 text-white/70 hover:text-white"
                  }`}
                >
                  {v === "avant" ? "Avant travaux" : "Après livraison"}
                </button>
              ))}
            </div>

            {/* Badge livraison */}
            <div className="absolute bottom-4 right-4 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <i className="ri-check-double-line" />
              Livré {active.annee}
            </div>

            {/* Expand */}
            <button
              onClick={() => openGallery(0)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors cursor-pointer"
              title="Agrandir"
            >
              <i className="ri-fullscreen-line text-sm" />
            </button>
          </div>

          {/* Infos projet */}
          <div className="p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold text-[#C9A227] bg-[#C9A227]/20 px-2.5 py-1 rounded-full">{active.type}</span>
                <span className="text-xs font-bold text-white/60">{active.annee}</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-1">{active.nom}</h3>
              <p className="text-white/60 text-xs flex items-center gap-1.5 mb-4">
                <i className="ri-map-pin-line text-[#C9A227]" />
                {active.commune}, Wilaya de {active.wilaya}
              </p>
              <p className="text-white/70 text-sm leading-relaxed mb-4">{active.description}</p>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: active.type === "Lotissement" ? "Parcelles" : "Logements", val: active.logements, icon: "ri-home-4-line" },
                  { label: "Superficie totale", val: `${active.superficie.toLocaleString()} m²`, icon: "ri-ruler-2-line" },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white/10 rounded-xl px-4 py-3 flex items-center gap-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
                      <i className={`${kpi.icon} text-[#C9A227] text-sm`} />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase tracking-wider">{kpi.label}</p>
                      <p className="text-sm font-bold text-white">{kpi.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {active.highlights.map((h) => (
                  <span key={h} className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-white/70 flex items-center gap-1">
                    <i className="ri-check-line text-[#C9A227]" />
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {/* Compare btn */}
            <button
              onClick={() => toggleView(active.id)}
              className="mt-4 flex items-center justify-center gap-2 py-2.5 border border-white/20 rounded-xl text-sm font-semibold text-white/70 hover:text-white hover:border-white/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-exchange-line text-[#C9A227]" />
              {getView(active.id) === "apres" ? "Voir avant les travaux" : "Voir après la livraison"}
            </button>
          </div>
        </div>
      </div>

      {/* Grille des projets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => {
          const isActive = p.id === activeId;
          const view = getView(p.id);
          return (
            <div
              key={p.id}
              className={`rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                isActive ? "border-[#C9A227]" : "border-gray-100 dark:border-gray-700 hover:border-[#C9A227]/40"
              }`}
              onClick={() => setActiveId(p.id)}
            >
              {/* Image avec toggle */}
              <div className="relative h-44 overflow-hidden group">
                <img
                  src={view === "avant" ? p.avant : p.apres}
                  alt={p.nom}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {/* Mini toggle */}
                <div className="absolute top-2 left-2 flex rounded-lg overflow-hidden border border-white/30 text-[10px]">
                  {(["avant", "apres"] as const).map((v) => (
                    <button
                      key={v}
                      onClick={(e) => { e.stopPropagation(); setCompareMode((prev) => ({ ...prev, [p.id]: v })); }}
                      className={`px-2 py-1 font-bold transition-all cursor-pointer ${
                        view === v ? "bg-[#C9A227] text-[#0A2342]" : "bg-black/40 text-white/70 hover:text-white"
                      }`}
                    >
                      {v === "avant" ? "Avant" : "Après"}
                    </button>
                  ))}
                </div>

                {/* Badge livraison */}
                <div className="absolute bottom-2 right-2 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                  {p.annee}
                </div>

                {isActive && (
                  <div className="absolute inset-0 ring-2 ring-[#C9A227] ring-inset rounded-2xl" />
                )}
              </div>

              {/* Infos */}
              <div className="p-4 bg-white dark:bg-gray-900">
                <p className="text-sm font-bold text-[#0A2342] dark:text-white truncate">{p.nom}</p>
                <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                  <i className="ri-map-pin-line text-[#C9A227] text-[10px]" />
                  {p.commune}, {p.wilaya}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <i className="ri-home-4-line text-[#C9A227]" />
                    <span className="font-semibold text-[#0A2342] dark:text-white">{p.logements}</span>
                    {p.type === "Lotissement" ? "parcelles" : "logements"}
                  </div>
                  <span className="text-xs font-semibold text-[#0A2342] dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-md">{p.type}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-gray-400 text-sm">Aucun projet dans cette catégorie</div>
      )}

      {/* Lightbox galerie */}
      {showGallery && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setShowGallery(false)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-white font-bold">{active.nom}</p>
                <p className="text-white/50 text-xs">{getView(active.id) === "avant" ? "Avant travaux" : "Après livraison"}</p>
              </div>
              <button
                onClick={() => setShowGallery(false)}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
              >
                <i className="ri-close-line text-lg" />
              </button>
            </div>

            {/* Image */}
            <div className="relative h-[60vh] rounded-2xl overflow-hidden">
              <img
                src={galleryIdx === 0 ? active.apres : active.avant}
                alt={active.nom}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {[0, 1].map((i) => (
                  <button
                    key={i}
                    onClick={() => setGalleryIdx(i)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      galleryIdx === i ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/20 text-white hover:bg-white/30"
                    }`}
                  >
                    {i === 0 ? "Après livraison" : "Avant travaux"}
                  </button>
                ))}
              </div>
            </div>

            {/* Highlights */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
              {active.highlights.map((h) => (
                <span key={h} className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-white/70 flex items-center gap-1">
                  <i className="ri-check-line text-[#C9A227]" />
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
