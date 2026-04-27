import { useState, useRef, useEffect } from "react";

interface Piece3D {
  id: string;
  nom: string;
  icon: string;
  superficie: number;
  couleur: string;
  x: number;
  y: number;
  w: number;
  h: number;
  description: string;
  materiaux: string[];
  finitions: string;
  image: string;
  voisines: string[];
}

const PIECES_3D: Piece3D[] = [
  {
    id: "entree",
    nom: "Entrée",
    icon: "ri-door-open-line",
    superficie: 6,
    couleur: "#e8f4f8",
    x: 5, y: 5, w: 18, h: 15,
    description: "Hall d'entrée avec placard intégré et accès à toutes les pièces.",
    materiaux: ["Carrelage 60×60 gris clair", "Plafond 2.80m"],
    finitions: "Peinture blanc cassé · Porte blindée",
    image: "https://readdy.ai/api/search-image?query=modern%20apartment%20entrance%20hallway%20Algeria%20interior%20elegant%20minimalist%20storage%20built-in%20wardrobe%20natural%20light%20marble%20floor&width=900&height=500&seq=3d-entree&orientation=landscape",
    voisines: ["sejour", "couloir"],
  },
  {
    id: "sejour",
    nom: "Séjour / Salle à manger",
    icon: "ri-sofa-line",
    superficie: 38,
    couleur: "#fef9ec",
    x: 5, y: 20, w: 40, h: 42,
    description: "Grand espace de vie en open-plan avec baies vitrées et accès terrasse.",
    materiaux: ["Parquet chêne massif", "Grandes baies vitrées", "Plafond 2.80m"],
    finitions: "Peinture sablée · Moulures plafond · Faux plafond LED",
    image: "https://readdy.ai/api/search-image?query=spacious%20open-plan%20living%20dining%20room%20Algeria%20luxury%20apartment%20modern%20design%20warm%20tones%20oak%20floor%20large%20windows%20panoramic%20view%20bright%20elegant&width=900&height=500&seq=3d-sejour&orientation=landscape",
    voisines: ["entree", "cuisine", "terrasse", "couloir"],
  },
  {
    id: "cuisine",
    nom: "Cuisine",
    icon: "ri-fridge-line",
    superficie: 16,
    couleur: "#f0f8f0",
    x: 45, y: 20, w: 28, h: 22,
    description: "Cuisine ouverte sur le séjour, entièrement équipée, plan de travail en quartz.",
    materiaux: ["Carrelage 45×45 blanc", "Plan de travail quartz", "Électroménager encastré"],
    finitions: "Façades laquées · Crédence mosaïque · LED sous-meubles",
    image: "https://readdy.ai/api/search-image?query=modern%20open%20kitchen%20Algeria%20apartment%20fully%20equipped%20quartz%20countertop%20white%20lacquered%20cabinets%20integrated%20appliances%20clean%20bright%20contemporary&width=900&height=500&seq=3d-cuisine&orientation=landscape",
    voisines: ["sejour", "couloir"],
  },
  {
    id: "terrasse",
    nom: "Terrasse",
    icon: "ri-plant-line",
    superficie: 18,
    couleur: "#edf7ed",
    x: 5, y: 62, w: 25, h: 18,
    description: "Terrasse privative avec vue dégagée, dalles en béton ciré et garde-corps inox.",
    materiaux: ["Dalles béton ciré extérieur", "Garde-corps inox", "Éclairage solaire LED"],
    finitions: "Revêtement antidérapant · Prises extérieures · Prise d'eau",
    image: "https://readdy.ai/api/search-image?query=private%20terrace%20balcony%20luxury%20apartment%20Algeria%20panoramic%20city%20view%20modern%20outdoor%20polished%20concrete%20floor%20stainless%20railing%20daylight%20premium&width=900&height=500&seq=3d-terrasse&orientation=landscape",
    voisines: ["sejour"],
  },
  {
    id: "couloir",
    nom: "Couloir & Dégagement",
    icon: "ri-arrow-right-line",
    superficie: 8,
    couleur: "#f5f5f5",
    x: 45, y: 42, w: 28, h: 12,
    description: "Couloir central donnant accès aux chambres, salle de bain et WC.",
    materiaux: ["Carrelage 60×60 gris", "Plafond faux plafond plâtre"],
    finitions: "Peinture gris perle · Éclairage encastré · Portes en bois laqué",
    image: "https://readdy.ai/api/search-image?query=modern%20apartment%20corridor%20hallway%20Algeria%20elegant%20minimalist%20recessed%20lighting%20wood%20doors%20gray%20tile%20floor%20bright%20clean&width=900&height=500&seq=3d-couloir&orientation=landscape",
    voisines: ["entree", "sejour", "cuisine", "chambre1", "chambre2", "sdb", "wc"],
  },
  {
    id: "chambre1",
    nom: "Chambre principale",
    icon: "ri-hotel-bed-line",
    superficie: 22,
    couleur: "#f9f0fb",
    x: 5, y: 62, w: 0, h: 0,
    description: "Suite parentale avec dressing walk-in et salle de bain privative.",
    materiaux: ["Parquet stratifié chêne", "Dressing modulable", "Fenêtre double vitrage"],
    finitions: "Peinture lin · Moulures · Spots encastrés",
    image: "https://readdy.ai/api/search-image?query=master%20bedroom%20Algeria%20luxury%20apartment%20modern%20interior%20warm%20neutral%20tones%20walk-in%20closet%20double%20glazed%20window%20parquet%20floor%20elegant%20serene&width=900&height=500&seq=3d-chambre1&orientation=landscape",
    voisines: ["couloir", "sdb"],
  },
  {
    id: "chambre2",
    nom: "Chambre 2",
    icon: "ri-hotel-bed-line",
    superficie: 15,
    couleur: "#f0f4fb",
    x: 5, y: 62, w: 0, h: 0,
    description: "Chambre enfant / bureau avec placards intégrés et vue sur jardin.",
    materiaux: ["Parquet stratifié", "Placard intégré 180cm", "Fenêtre double vitrage"],
    finitions: "Peinture blanc · Jalousies bois · Spots LED",
    image: "https://readdy.ai/api/search-image?query=child%20bedroom%20study%20room%20Algeria%20apartment%20modern%20bright%20white%20walls%20built-in%20closet%20parquet%20floor%20natural%20light%20clean%20minimal&width=900&height=500&seq=3d-chambre2&orientation=landscape",
    voisines: ["couloir"],
  },
  {
    id: "sdb",
    nom: "Salle de bain",
    icon: "ri-water-percent-line",
    superficie: 11,
    couleur: "#e8f0fb",
    x: 73, y: 42, w: 22, h: 22,
    description: "Salle de bain complète avec douche italienne, baignoire îlot et double vasque.",
    materiaux: ["Marbre blanc veiné", "Douche italienne 90×90", "Baignoire îlot 170cm"],
    finitions: "Robinetterie dorée · Miroir LED · VMC hygroréglable",
    image: "https://readdy.ai/api/search-image?query=luxury%20bathroom%20Algeria%20apartment%20freestanding%20bathtub%20Italian%20shower%20white%20marble%20double%20sink%20gold%20fixtures%20LED%20mirror%20bright%20modern&width=900&height=500&seq=3d-sdb&orientation=landscape",
    voisines: ["couloir", "chambre1"],
  },
  {
    id: "wc",
    nom: "WC invités",
    icon: "ri-ancient-gate-line",
    superficie: 3,
    couleur: "#f8f8f8",
    x: 73, y: 64, w: 22, h: 8,
    description: "WC séparé pour les invités avec lave-mains suspendu.",
    materiaux: ["Carrelage mural blanc", "WC suspendu", "Lave-mains suspendu"],
    finitions: "Robinetterie chromée · Miroir · Sèche-mains",
    image: "https://readdy.ai/api/search-image?query=modern%20guest%20toilet%20WC%20Algeria%20apartment%20minimalist%20white%20wall%20mounted%20sink%20suspended%20toilet%20chrome%20fixtures%20clean%20compact&width=900&height=500&seq=3d-wc&orientation=landscape",
    voisines: ["couloir"],
  },
];

const PLAN_VISIBLE = PIECES_3D.filter((p) => p.w > 0 && p.h > 0);

interface SimulateurVisite3DProps {
  nomProjet: string;
}

export default function SimulateurVisite3D({ nomProjet }: SimulateurVisite3DProps) {
  const [expanded, setExpanded] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState<string>("sejour");
  const [viewMode, setViewMode] = useState<"plan" | "3d" | "liste">("plan");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const piece = PIECES_3D.find((p) => p.id === selectedPiece)!;
  const totalSuperficie = PIECES_3D.reduce((s, p) => s + p.superficie, 0);

  useEffect(() => {
    setImageLoaded(false);
  }, [selectedPiece]);

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 overflow-hidden ${isFullscreen ? "fixed inset-0 z-50 rounded-none flex flex-col" : ""}`}>
      {/* Header toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center bg-[#0A2342]/5 rounded-xl">
            <i className="ri-layout-masonry-line text-[#0A2342] text-lg" />
          </div>
          <div className="text-left">
            <p className="font-bold text-[#0A2342] text-sm">Simulation visite 3D & Plans</p>
            <p className="text-xs text-gray-400">{PIECES_3D.length} pièces · {totalSuperficie} m² · Plans interactifs</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1 text-xs font-semibold text-[#0A2342] bg-[#C9A227]/15 px-2.5 py-1 rounded-full text-[#C9A227]">
            <i className="ri-layout-masonry-line text-xs" />
            3D
          </span>
          <div className="w-7 h-7 flex items-center justify-center">
            <i className={expanded ? "ri-arrow-up-s-line text-gray-400 text-xl" : "ri-arrow-down-s-line text-gray-400 text-xl"} />
          </div>
        </div>
      </button>

      {expanded && (
        <div className={`border-t border-gray-100 ${isFullscreen ? "flex-1 flex flex-col overflow-hidden" : ""}`}>

          {/* Toolbar */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-wrap gap-2">
            <div className="flex items-center gap-1 bg-[#F8F8F8] rounded-xl p-1">
              {[
                { key: "plan", icon: "ri-layout-2-line", label: "Plan 2D" },
                { key: "3d", icon: "ri-layout-masonry-line", label: "Vue 3D" },
                { key: "liste", icon: "ri-list-check-2", label: "Liste" },
              ].map((m) => (
                <button
                  key={m.key}
                  onClick={() => setViewMode(m.key as typeof viewMode)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${viewMode === m.key ? "bg-white text-[#0A2342] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                >
                  <i className={m.icon} />
                  {m.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMeasureMode(!measureMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${measureMode ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
              >
                <i className="ri-ruler-line" />
                Mesures
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-semibold text-gray-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className={isFullscreen ? "ri-fullscreen-exit-line" : "ri-fullscreen-line"} />
                {isFullscreen ? "Réduire" : "Plein écran"}
              </button>
            </div>
          </div>

          <div className={`flex flex-col lg:flex-row ${isFullscreen ? "flex-1 overflow-hidden" : ""}`}>

            {/* ─── VUE PLAN 2D ─── */}
            {viewMode === "plan" && (
              <div className={`flex-1 p-4 ${isFullscreen ? "overflow-auto" : ""}`}>
                <div className="relative bg-[#F8F8F8] rounded-2xl overflow-hidden" style={{ paddingBottom: "58%" }}>
                  <div className="absolute inset-3">
                    {/* Grille de fond */}
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage: "linear-gradient(#999 1px, transparent 1px), linear-gradient(90deg, #999 1px, transparent 1px)",
                        backgroundSize: "4% 4%",
                      }}
                    />

                    {/* Label projet */}
                    <div className="absolute top-2 left-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider z-10">{nomProjet}</div>
                    <div className="absolute bottom-2 right-2 text-[9px] text-gray-400 z-10">Échelle : 1/100</div>

                    {/* Pièces */}
                    {PLAN_VISIBLE.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPiece(p.id)}
                        className="absolute rounded-lg border-2 transition-all cursor-pointer group"
                        style={{
                          left: `${p.x}%`,
                          top: `${p.y}%`,
                          width: `${p.w}%`,
                          height: `${p.h}%`,
                          backgroundColor: selectedPiece === p.id ? "#C9A227" + "40" : p.couleur,
                          borderColor: selectedPiece === p.id ? "#C9A227" : "#ccc",
                        }}
                      >
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-1">
                          <i className={`${p.icon} text-[11px] ${selectedPiece === p.id ? "text-[#C9A227]" : "text-gray-500"} group-hover:text-[#C9A227] transition-colors`} />
                          <span className={`text-[9px] font-bold mt-0.5 leading-tight text-center ${selectedPiece === p.id ? "text-[#C9A227]" : "text-gray-600"} group-hover:text-[#C9A227] transition-colors`}>
                            {p.nom.split(" ")[0]}
                          </span>
                          {measureMode && (
                            <span className="text-[8px] text-gray-500 mt-0.5">{p.superficie} m²</span>
                          )}
                        </div>
                        {/* Porte schématique */}
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-0.5 bg-gray-400" />
                      </button>
                    ))}

                    {/* Légende orientation */}
                    <div className="absolute top-2 right-2 flex flex-col items-center gap-0.5 z-10">
                      <div className="w-6 h-6 flex items-center justify-center bg-white rounded-full border border-gray-200">
                        <i className="ri-compass-3-line text-[#0A2342] text-xs" />
                      </div>
                      <span className="text-[8px] font-bold text-gray-400">N</span>
                    </div>
                  </div>
                </div>

                {/* Légende surfaces */}
                {measureMode && (
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {PLAN_VISIBLE.map((p) => (
                      <div key={p.id} className={`text-center p-2 rounded-lg text-[10px] cursor-pointer transition-all ${selectedPiece === p.id ? "bg-[#C9A227]/20 text-[#C9A227] font-bold" : "bg-gray-100 text-gray-500"}`} onClick={() => setSelectedPiece(p.id)}>
                        <p className="font-semibold truncate">{p.nom.split(" ")[0]}</p>
                        <p className="text-[9px]">{p.superficie} m²</p>
                      </div>
                    ))}
                    <div className="text-center p-2 rounded-lg bg-[#0A2342]/5 text-[10px]">
                      <p className="font-bold text-[#0A2342]">{totalSuperficie}</p>
                      <p className="text-[9px] text-gray-500">m² total</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ─── VUE 3D ─── */}
            {viewMode === "3d" && (
              <div className={`flex-1 relative overflow-hidden ${isFullscreen ? "" : "h-64 sm:h-80"}`} style={!isFullscreen ? {} : { minHeight: 320 }}>
                <img
                  ref={imgRef}
                  src={piece.image}
                  alt={piece.nom}
                  className={`w-full h-full object-cover object-top transition-opacity duration-500 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
                  onLoad={() => setImageLoaded(true)}
                />
                {!imageLoaded && (
                  <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
                    <i className="ri-loader-4-line animate-spin text-gray-400 text-2xl" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 via-transparent to-transparent" />

                {/* Info overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 flex items-center justify-center bg-[#C9A227] rounded-full">
                          <i className={`${piece.icon} text-white text-xs`} />
                        </div>
                        <h4 className="text-white font-bold text-sm">{piece.nom}</h4>
                        <span className="text-[#C9A227] font-bold text-sm">{piece.superficie} m²</span>
                      </div>
                      <p className="text-white/70 text-xs max-w-sm">{piece.description}</p>
                    </div>
                  </div>
                </div>

                {/* Navigation vers pièces voisines */}
                <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                  {piece.voisines.slice(0, 3).map((vId) => {
                    const v = PIECES_3D.find((p) => p.id === vId);
                    if (!v) return null;
                    return (
                      <button
                        key={vId}
                        onClick={() => setSelectedPiece(vId)}
                        className="flex items-center gap-1.5 bg-black/40 hover:bg-[#C9A227] text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap group"
                      >
                        <i className={`${v.icon} text-[10px]`} />
                        {v.nom.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ─── VUE LISTE ─── */}
            {viewMode === "liste" && (
              <div className={`flex-1 p-4 ${isFullscreen ? "overflow-auto" : "max-h-80 overflow-y-auto"}`}>
                <div className="space-y-2">
                  {PIECES_3D.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPiece(p.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${selectedPiece === p.id ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-gray-200 bg-white"}`}
                    >
                      <div className={`w-9 h-9 flex items-center justify-center rounded-xl shrink-0 ${selectedPiece === p.id ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-500"}`}>
                        <i className={`${p.icon} text-sm`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#0A2342] truncate">{p.nom}</p>
                        <p className="text-xs text-gray-400 truncate">{p.finitions}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-[#C9A227]">{p.superficie} m²</p>
                        <p className="text-[10px] text-gray-400">{p.materiaux.length} matériaux</p>
                      </div>
                    </button>
                  ))}
                  <div className="flex items-center justify-between p-3 bg-[#0A2342]/5 rounded-xl">
                    <span className="text-sm font-bold text-[#0A2342]">Surface totale habitable</span>
                    <span className="text-lg font-black text-[#C9A227]">{totalSuperficie} m²</span>
                  </div>
                </div>
              </div>
            )}

            {/* ─── Panneau détail pièce (sidebar) ─── */}
            <div className={`border-t lg:border-t-0 lg:border-l border-gray-100 p-4 ${isFullscreen ? "w-full lg:w-80 overflow-auto" : "lg:w-72"}`}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
                  <i className={`${piece.icon} text-[#C9A227] text-base`} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0A2342]">{piece.nom}</p>
                  <p className="text-xs text-[#C9A227] font-semibold">{piece.superficie} m²</p>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed mb-4">{piece.description}</p>

              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Matériaux</p>
                  <div className="space-y-1.5">
                    {piece.materiaux.map((m) => (
                      <div key={m} className="flex items-center gap-2 text-xs text-gray-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#C9A227] shrink-0" />
                        {m}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Finitions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {piece.finitions.split(" · ").map((f) => (
                      <span key={f} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{f}</span>
                    ))}
                  </div>
                </div>

                {/* Pièces adjacentes */}
                {piece.voisines.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Accès direct</p>
                    <div className="flex flex-wrap gap-1.5">
                      {piece.voisines.map((vId) => {
                        const v = PIECES_3D.find((p) => p.id === vId);
                        if (!v) return null;
                        return (
                          <button
                            key={vId}
                            onClick={() => setSelectedPiece(vId)}
                            className="flex items-center gap-1 text-[10px] bg-[#0A2342]/5 hover:bg-[#C9A227]/15 text-[#0A2342] px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <i className={`${v.icon} text-[9px]`} />
                            {v.nom.split(" ")[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Nav en grille */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Toutes les pièces</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {PIECES_3D.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPiece(p.id)}
                      className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border transition-all cursor-pointer ${selectedPiece === p.id ? "border-[#C9A227] bg-[#C9A227]/10" : "border-gray-100 hover:border-gray-200"}`}
                    >
                      <div className={`w-6 h-6 flex items-center justify-center rounded-lg ${selectedPiece === p.id ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-500"}`}>
                        <i className={`${p.icon} text-[10px]`} />
                      </div>
                      <span className={`text-[9px] font-semibold text-center leading-tight ${selectedPiece === p.id ? "text-[#C9A227]" : "text-gray-500"}`}>
                        {p.nom.split(" ")[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 bg-[#F8F8F8] border-t border-gray-100">
            <p className="text-[10px] text-gray-400 text-center">
              Plans et visualisations à titre indicatif — {nomProjet}. Les surfaces et finitions peuvent varier selon le type de bien choisi.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
