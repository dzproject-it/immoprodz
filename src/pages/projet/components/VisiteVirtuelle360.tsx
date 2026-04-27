import { useState, useRef, useEffect, useCallback } from "react";

interface Piece {
  id: string;
  nom: string;
  icon: string;
  image: string;
  description: string;
  superficie: number;
  points: { id: string; x: number; y: number; target: string; label: string }[];
}

interface VisiteVirtuelle360Props {
  nomProjet: string;
}

const PIECES: Piece[] = [
  {
    id: "sejour",
    nom: "Séjour",
    icon: "ri-sofa-line",
    superficie: 32,
    description: "Grand séjour lumineux avec baies vitrées donnant sur la terrasse",
    image: "https://readdy.ai/api/search-image?query=modern%20Algerian%20apartment%20living%20room%20interior%20design%20spacious%20bright%20natural%20light%20panoramic%20wide%20view%20luxury%20furniture%20elegant%20neutral%20tones%20open%20plan%20clean%20minimal&width=1200&height=600&seq=vr360-sejour1&orientation=landscape",
    points: [
      { id: "p1", x: 72, y: 60, target: "cuisine", label: "Aller à la cuisine" },
      { id: "p2", x: 28, y: 55, target: "couloir", label: "Aller au couloir" },
    ],
  },
  {
    id: "cuisine",
    nom: "Cuisine",
    icon: "ri-fridge-line",
    superficie: 18,
    description: "Cuisine moderne entièrement équipée avec plan de travail en granit",
    image: "https://readdy.ai/api/search-image?query=modern%20kitchen%20interior%20Algeria%20apartment%20fully%20equipped%20granite%20countertop%20contemporary%20design%20clean%20white%20cabinets%20bright%20natural%20light%20functional%20layout&width=1200&height=600&seq=vr360-cuisine1&orientation=landscape",
    points: [
      { id: "p3", x: 20, y: 65, target: "sejour", label: "Retour au séjour" },
      { id: "p4", x: 80, y: 60, target: "sdb", label: "Aller à la salle de bain" },
    ],
  },
  {
    id: "chambre",
    nom: "Chambre principale",
    icon: "ri-hotel-bed-line",
    superficie: 22,
    description: "Suite parentale avec dressing intégré et accès balcon privé",
    image: "https://readdy.ai/api/search-image?query=master%20bedroom%20luxury%20apartment%20Algeria%20modern%20interior%20warm%20tones%20elegant%20bed%20linen%20large%20windows%20natural%20light%20built-in%20wardrobe%20balcony%20door%20calm%20serene&width=1200&height=600&seq=vr360-chambre1&orientation=landscape",
    points: [
      { id: "p5", x: 50, y: 70, target: "couloir", label: "Aller au couloir" },
      { id: "p6", x: 85, y: 55, target: "sdb", label: "Aller à la salle de bain" },
    ],
  },
  {
    id: "sdb",
    nom: "Salle de bain",
    icon: "ri-water-percent-line",
    superficie: 10,
    description: "Salle de bain complète avec douche italienne et baignoire îlot",
    image: "https://readdy.ai/api/search-image?query=luxury%20bathroom%20modern%20Algeria%20apartment%20freestanding%20bathtub%20Italian%20shower%20white%20marble%20tiles%20elegant%20fixtures%20natural%20stone%20clean%20minimal%20contemporary&width=1200&height=600&seq=vr360-sdb1&orientation=landscape",
    points: [
      { id: "p7", x: 30, y: 65, target: "chambre", label: "Aller à la chambre" },
      { id: "p8", x: 70, y: 60, target: "couloir", label: "Aller au couloir" },
    ],
  },
  {
    id: "couloir",
    nom: "Entrée & Couloir",
    icon: "ri-door-open-line",
    superficie: 8,
    description: "Entrée spacieuse avec rangements intégrés et accès à toutes les pièces",
    image: "https://readdy.ai/api/search-image?query=modern%20apartment%20entrance%20hallway%20Algeria%20interior%20design%20spacious%20storage%20units%20elegant%20flooring%20natural%20light%20clean%20minimalist&width=1200&height=600&seq=vr360-couloir1&orientation=landscape",
    points: [
      { id: "p9", x: 25, y: 60, target: "sejour", label: "Aller au séjour" },
      { id: "p10", x: 75, y: 60, target: "chambre", label: "Aller à la chambre" },
    ],
  },
  {
    id: "terrasse",
    nom: "Terrasse",
    icon: "ri-plant-line",
    superficie: 15,
    description: "Grande terrasse avec vue panoramique, idéale pour profiter des beaux jours",
    image: "https://readdy.ai/api/search-image?query=luxury%20apartment%20terrace%20balcony%20Algeria%20panoramic%20city%20view%20modern%20outdoor%20furniture%20plants%20clean%20tiles%20bright%20daylight%20premium%20residential&width=1200&height=600&seq=vr360-terrasse1&orientation=landscape",
    points: [
      { id: "p11", x: 50, y: 80, target: "sejour", label: "Retour au séjour" },
    ],
  },
];

export default function VisiteVirtuelle360({ nomProjet }: VisiteVirtuelle360Props) {
  const [expanded, setExpanded] = useState(false);
  const [pieceActive, setPieceActive] = useState<string>("sejour");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lastX, setLastX] = useState(0);
  const [showHotspots, setShowHotspots] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);

  const piece = PIECES.find((p) => p.id === pieceActive) || PIECES[0];

  const navigateTo = useCallback((targetId: string) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setPieceActive(targetId);
      setRotation(0);
      setIsTransitioning(false);
    }, 400);
  }, [isTransitioning]);

  // Drag pour simuler rotation panoramique
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastX(e.clientX);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const delta = e.clientX - lastX;
    setRotation((r) => r + delta * 0.3);
    setLastX(e.clientX);
  }, [isDragging, lastX]);

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setLastX(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const delta = e.touches[0].clientX - lastX;
    setRotation((r) => r + delta * 0.4);
    setLastX(e.touches[0].clientX);
  };

  const handleTouchEnd = () => setIsDragging(false);

  // Auto-rotation douce quand inactif
  useEffect(() => {
    if (!expanded || isDragging) {
      cancelAnimationFrame(animFrameRef.current);
      return;
    }
    const tick = () => {
      setRotation((r) => r + 0.05);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => {
      animFrameRef.current = requestAnimationFrame(tick);
    }, 3000);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [expanded, isDragging, pieceActive]);

  // Offset de parallaxe en fonction de la rotation
  const bgOffsetX = ((rotation % 360) / 360) * 100;

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 overflow-hidden ${isFullscreen ? "fixed inset-0 z-50 rounded-none" : ""}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center bg-rose-50 rounded-xl">
            <i className="ri-vip-crown-line text-rose-500 text-lg" />
          </div>
          <div className="text-left">
            <p className="font-bold text-[#0A2342] text-sm">Visite virtuelle 360°</p>
            <p className="text-xs text-gray-400">{PIECES.length} pièces — Navigation interactive</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1 text-xs font-semibold text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
            360°
          </span>
          <div className="w-7 h-7 flex items-center justify-center">
            <i className={expanded ? "ri-arrow-up-s-line text-gray-400 text-xl" : "ri-arrow-down-s-line text-gray-400 text-xl"} />
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100">
          {/* Viewer 360° principal */}
          <div
            ref={containerRef}
            className={`relative overflow-hidden select-none ${isFullscreen ? "h-[60vh]" : "h-64 sm:h-80"}`}
            style={{ cursor: isDragging ? "grabbing" : "grab" }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Image panoramique avec effet de parallaxe */}
            <div
              className={`absolute inset-0 transition-opacity duration-400 ${isTransitioning ? "opacity-0" : "opacity-100"}`}
              style={{
                backgroundImage: `url(${piece.image})`,
                backgroundSize: "200% 100%",
                backgroundPosition: `${50 + bgOffsetX * 0.15}% center`,
                backgroundRepeat: "no-repeat",
                filter: isDragging ? "none" : "none",
              }}
            />

            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 via-transparent to-[#0A2342]/20" />

            {/* Indicateur de rotation */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/40 text-white/80 px-3 py-1.5 rounded-full text-xs">
              <i className="ri-rotate-lock-line text-xs" />
              <span>Glissez pour pivoter</span>
              <span className="text-white/50">|</span>
              <span>{Math.round(Math.abs(rotation) % 360)}°</span>
            </div>

            {/* Hotspots de navigation */}
            {showHotspots && !isTransitioning && piece.points.map((pt) => {
              const targetPiece = PIECES.find((p) => p.id === pt.target);
              return (
                <button
                  key={pt.id}
                  onClick={(e) => { e.stopPropagation(); navigateTo(pt.target); }}
                  className="absolute flex flex-col items-center gap-1 group cursor-pointer"
                  style={{ left: `${pt.x}%`, top: `${pt.y}%`, transform: "translate(-50%, -50%)" }}
                >
                  <div className="w-10 h-10 flex items-center justify-center bg-white/90 rounded-full border-2 border-[#C9A227] group-hover:scale-110 transition-transform">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className={targetPiece?.icon || "ri-arrow-right-circle-line"} style={{ color: "#C9A227" }} />
                    </div>
                  </div>
                  <span className="text-[10px] bg-[#0A2342]/80 text-white px-2 py-0.5 rounded-full whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                    {pt.label}
                  </span>
                </button>
              );
            })}

            {/* Infos de la pièce */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 flex items-center justify-center bg-[#C9A227] rounded-full">
                      <i className={`${piece.icon} text-white text-xs`} />
                    </div>
                    <h4 className="text-white font-bold text-sm">{piece.nom}</h4>
                    <span className="text-white/60 text-xs">{piece.superficie} m²</span>
                  </div>
                  <p className="text-white/70 text-xs hidden sm:block">{piece.description}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowHotspots(!showHotspots); }}
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${showHotspots ? "bg-[#C9A227] text-white" : "bg-white/20 text-white/70"}`}
                    title="Afficher/masquer les points de navigation"
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-map-pin-2-line text-sm" />
                    </div>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setIsFullscreen(!isFullscreen); }}
                    className="p-2 bg-white/20 rounded-xl text-white/70 hover:bg-white/30 transition-colors cursor-pointer"
                    title="Plein écran"
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={isFullscreen ? "ri-fullscreen-exit-line text-sm" : "ri-fullscreen-line text-sm"} />
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Transition overlay */}
            {isTransitioning && (
              <div className="absolute inset-0 bg-[#0A2342]/80 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-10 h-10 flex items-center justify-center mx-auto mb-2">
                    <i className="ri-refresh-line text-2xl animate-spin" />
                  </div>
                  <p className="text-sm font-semibold">Chargement...</p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation par pièce */}
          <div className="p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Navigation par pièce</p>
            <div className="grid grid-cols-3 gap-2">
              {PIECES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => navigateTo(p.id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all cursor-pointer ${
                    pieceActive === p.id
                      ? "border-[#C9A227] bg-[#C9A227]/10"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className={`w-8 h-8 flex items-center justify-center rounded-xl ${
                    pieceActive === p.id ? "bg-[#C9A227] text-white" : "bg-gray-100 text-gray-500"
                  }`}>
                    <i className={`${p.icon} text-sm`} />
                  </div>
                  <span className={`text-[10px] font-semibold text-center leading-tight ${
                    pieceActive === p.id ? "text-[#C9A227]" : "text-gray-500"
                  }`}>
                    {p.nom}
                  </span>
                  <span className="text-[9px] text-gray-400">{p.superficie} m²</span>
                </button>
              ))}
            </div>

            {/* Plan schématique */}
            <div className="mt-4 bg-[#F8F8F8] rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1.5">
                <i className="ri-layout-2-line text-[#C9A227]" />
                Plan de l&apos;appartement — {PIECES.reduce((acc, p) => acc + p.superficie, 0)} m² total
              </p>
              <div className="grid grid-cols-6 gap-1 text-[9px]">
                {/* Représentation schématique simplifiée */}
                {[
                  { id: "sejour", label: "Séjour", cols: "col-span-3 row-span-2", h: "h-14" },
                  { id: "cuisine", label: "Cuisine", cols: "col-span-3", h: "h-7" },
                  { id: "sdb", label: "SDB", cols: "col-span-3", h: "h-7" },
                  { id: "chambre", label: "Ch. principale", cols: "col-span-3 row-span-2", h: "h-14" },
                  { id: "couloir", label: "Couloir", cols: "col-span-3", h: "h-7" },
                  { id: "terrasse", label: "Terrasse", cols: "col-span-3", h: "h-7" },
                ].map((room) => (
                  <button
                    key={room.id}
                    onClick={() => navigateTo(room.id)}
                    className={`${room.cols} ${room.h} flex items-center justify-center rounded-lg border-2 transition-all cursor-pointer font-semibold ${
                      pieceActive === room.id
                        ? "border-[#C9A227] bg-[#C9A227]/20 text-[#C9A227]"
                        : "border-gray-200 bg-white text-gray-400 hover:border-gray-300"
                    }`}
                  >
                    {room.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[10px] text-gray-400 mt-3 text-center">
              Visite virtuelle simulée — Les images sont à titre indicatif pour {nomProjet}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
