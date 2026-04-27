import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

interface ClusterPoint {
  wilaya: string;
  count: number;
  types: string[];
  projetsIds: string[];
  x: number;
  y: number;
}

const wilayaCoords: Record<string, { x: number; y: number }> = {
  Alger: { x: 52, y: 22 },
  Oran: { x: 12, y: 22 },
  Constantine: { x: 68, y: 18 },
  Annaba: { x: 78, y: 14 },
  Sétif: { x: 62, y: 20 },
  Blida: { x: 49, y: 26 },
  Tipaza: { x: 44, y: 24 },
  Boumerdès: { x: 55, y: 22 },
  "Tizi Ouzou": { x: 58, y: 20 },
  Béjaïa: { x: 64, y: 16 },
  Tlemcen: { x: 8, y: 18 },
  Skikda: { x: 73, y: 14 },
};

const TYPES = ["Tous", "Résidence", "Lotissement", "Local commercial", "Immeuble"];
const GAMMES = ["Toutes", "Économique", "Promotionnel", "Haut standing"];
const DISPOS = ["Toutes", "Disponible", "Réservé"];

export default function CarteInteractive() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [gammeFilter, setGammeFilter] = useState("Toutes");
  const [dispoFilter, setDispoFilter] = useState("Toutes");
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<ClusterPoint | null>(null);

  const filteredProjets = useMemo(() => {
    return projets.filter((p) => {
      const typeOk = typeFilter === "Tous" || p.type === typeFilter;
      const gammeOk = gammeFilter === "Toutes" || p.gamme === gammeFilter;
      const dispoOk = dispoFilter === "Toutes" || p.disponibilite === dispoFilter;
      return typeOk && gammeOk && dispoOk;
    });
  }, [typeFilter, gammeFilter, dispoFilter]);

  const clusters = useMemo<ClusterPoint[]>(() => {
    const map: Record<string, ClusterPoint> = {};
    filteredProjets.forEach((p) => {
      const coords = wilayaCoords[p.wilaya] || { x: 50, y: 50 };
      if (!map[p.wilaya]) {
        map[p.wilaya] = {
          wilaya: p.wilaya,
          count: 0,
          types: [],
          projetsIds: [],
          x: coords.x,
          y: coords.y,
        };
      }
      map[p.wilaya].count += 1;
      map[p.wilaya].projetsIds.push(p.id);
      if (!map[p.wilaya].types.includes(p.type)) {
        map[p.wilaya].types.push(p.type);
      }
    });
    return Object.values(map);
  }, [filteredProjets]);

  const clusterSize = (count: number) => {
    if (count >= 30) return 44;
    if (count >= 15) return 36;
    if (count >= 5) return 30;
    return 24;
  };

  const handleClusterClick = (cluster: ClusterPoint) => {
    if (cluster.count === 1) {
      navigate(`/projet/${cluster.projetsIds[0]}`);
    } else {
      setSelectedCluster(cluster === selectedCluster ? null : cluster);
    }
  };

  const topWilayas = useMemo(() => {
    const map: Record<string, number> = {};
    projets.forEach((p) => {
      map[p.wilaya] = (map[p.wilaya] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);
  }, []);

  return (
    <section className="bg-white py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-3">
            {t("home.map.title")}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] mb-4">
            {t("home.map.heading")}
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            {t("home.map.description")}
          </p>
        </div>

        {/* Filtres */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {/* Type */}
          <div className="flex gap-1 bg-gray-50 rounded-xl p-1">
            {TYPES.map((typeVal) => (
              <button
                key={typeVal}
                onClick={() => { setTypeFilter(typeVal); setSelectedCluster(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  typeFilter === typeVal ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
                }`}
              >
                {typeVal === "Tous" ? t("home.map.filter.allTypes") : typeVal}
              </button>
            ))}
          </div>
          {/* Gamme */}
          <div className="flex gap-1 bg-gray-50 rounded-xl p-1">
            {GAMMES.map((g) => (
              <button
                key={g}
                onClick={() => { setGammeFilter(g); setSelectedCluster(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  gammeFilter === g ? "bg-[#C9A227] text-white" : "text-gray-500 hover:text-[#C9A227]"
                }`}
              >
                {g === "Toutes" ? t("home.map.filter.allGammes") : g}
              </button>
            ))}
          </div>
          {/* Dispo */}
          <div className="flex gap-1 bg-gray-50 rounded-xl p-1">
            {DISPOS.map((d) => (
              <button
                key={d}
                onClick={() => { setDispoFilter(d); setSelectedCluster(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  dispoFilter === d ? "bg-emerald-500 text-white" : "text-gray-500 hover:text-emerald-600"
                }`}
              >
                {d === "Toutes" ? t("home.map.filter.allDispos") : d}
              </button>
            ))}
          </div>
        </div>

        {/* Compteur */}
        <div className="text-center mb-6">
          <span className="text-sm text-gray-500">
            <strong className="text-[#0A2342]">{filteredProjets.length}</strong> {t("home.map.counter.projects")} {" "}
            <strong className="text-[#0A2342]">{clusters.length}</strong> {t("home.map.counter.wilayas")}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Carte */}
          <div className="lg:col-span-2">
            <div className="relative bg-gradient-to-br from-[#F5F5F5] to-gray-100 rounded-2xl overflow-hidden" style={{ aspectRatio: "4/3" }}>
              <img
                src="https://readdy.ai/api/search-image?query=Algeria%20country%20map%20political%20regions%20minimal%20clean%20design%20dark%20blue%20gold%20highlighted%20regions%20modern%20infographic%20cartographic%20style&width=800&height=600&seq=algerie-map-interactive&orientation=landscape"
                alt="Carte de l'Algérie"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0">
                {clusters.map((cluster) => {
                  const size = clusterSize(cluster.count);
                  const isHov = hoveredCluster === cluster.wilaya;
                  const isSel = selectedCluster?.wilaya === cluster.wilaya;
                  return (
                    <button
                      key={cluster.wilaya}
                      onClick={() => handleClusterClick(cluster)}
                      onMouseEnter={() => setHoveredCluster(cluster.wilaya)}
                      onMouseLeave={() => setHoveredCluster(null)}
                      style={{
                        left: `${cluster.x}%`,
                        top: `${cluster.y}%`,
                        width: size,
                        height: size,
                      }}
                      className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-bold text-white cursor-pointer transition-all duration-200 ${
                        isSel
                          ? "ring-4 ring-[#C9A227] ring-offset-2"
                          : ""
                      } ${
                        isHov || isSel
                          ? "scale-125 z-20"
                          : "z-10"
                      } ${
                        cluster.count >= 30
                          ? "bg-[#C9A227] text-[#0A2342]"
                          : cluster.count >= 10
                          ? "bg-[#0A2342]"
                          : "bg-[#0A2342]/80"
                      }`}
                    >
                      <span style={{ fontSize: size > 36 ? 14 : 11 }}>{cluster.count}</span>

                      {/* Tooltip */}
                      {isHov && !isSel && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#0A2342] text-white text-xs px-3 py-2 rounded-xl whitespace-nowrap pointer-events-none z-30">
                          <strong>{cluster.wilaya}</strong> — {cluster.count} projet{cluster.count > 1 ? "s" : ""}
                          <br />
                          <span className="text-gray-300 text-[10px]">{cluster.types.join(", ")}</span>
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#0A2342]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Légende */}
              <div className="absolute bottom-4 left-4 bg-white/90 rounded-xl px-4 py-3">
                <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider mb-2">{t("home.map.legend")}</div>
                {[
                  { color: "bg-[#C9A227]", label: t("home.map.legend.30plus") },
                  { color: "bg-[#0A2342]", label: t("home.map.legend.10to29") },
                  { color: "bg-[#0A2342]/70", label: t("home.map.legend.1to9") },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-2 mb-1">
                    <div className={`w-3 h-3 rounded-full ${l.color}`} />
                    <span className="text-[10px] text-gray-600">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Popup projets sélectionnés */}
            {selectedCluster && (
              <div className="mt-4 bg-white rounded-2xl border border-[#C9A227]/30 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#0A2342]">
                    <i className="ri-map-pin-line text-[#C9A227] mr-2" />
                    {t("home.map.popup.title", { wilaya: selectedCluster.wilaya, count: selectedCluster.count })}
                  </h3>
                  <button
                    onClick={() => setSelectedCluster(null)}
                    className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <i className="ri-close-line" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedCluster.projetsIds.map((pid) => {
                    const p = projets.find((pr) => pr.id === pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        onClick={() => navigate(`/projet/${pid}`)}
                        className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#C9A227]/40 hover:bg-[#C9A227]/5 transition-all cursor-pointer text-left"
                      >
                        <img src={p.image} alt={p.nom} className="w-14 h-12 object-cover object-top rounded-lg flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#0A2342] truncate">{p.nom}</div>
                          <div className="text-xs text-gray-400">{p.commune} · {p.type}</div>
                          <div className="text-xs font-bold text-[#C9A227] mt-0.5">
                            {new Intl.NumberFormat("fr-DZ").format(p.prixMin)} DA
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => navigate(`/promotions?wilaya=${encodeURIComponent(selectedCluster.wilaya)}`)}
                  className="mt-4 w-full py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-semibold hover:bg-[#0A2342]/90 transition-colors cursor-pointer"
                >
                  {t("home.map.popup.seeAll", { wilaya: selectedCluster.wilaya })}
                  <i className="ri-arrow-right-line ml-2" />
                </button>
              </div>
            )}
          </div>

          {/* Sidebar stats + liste wilayas */}
          <div className="space-y-4">
            <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
              <h3 className="font-bold text-base mb-4">{t("home.map.sidebar.summary")}</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: t("home.map.sidebar.displayed"), v: filteredProjets.length },
                  { label: t("home.map.sidebar.active"), v: clusters.length },
                  { label: t("home.map.sidebar.available"), v: filteredProjets.filter((p) => p.disponibilite === "Disponible").length },
                  { label: t("home.map.sidebar.inProgress"), v: filteredProjets.filter((p) => p.avancement < 100).length },
                ].map((s) => (
                  <div key={s.label} className="bg-white/10 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-[#C9A227]">{s.v}</div>
                    <div className="text-xs text-white/60 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-bold text-[#0A2342] text-sm mb-4">{t("home.map.sidebar.topWilayas")}</h3>
              <div className="space-y-2">
                {topWilayas.map(([wilaya, count]) => {
                  const maxCount = topWilayas[0][1];
                  return (
                    <button
                      key={wilaya}
                      onClick={() => navigate(`/promotions?wilaya=${encodeURIComponent(wilaya)}`)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#C9A227]/5 hover:border-[#C9A227]/30 border border-transparent transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-2 h-2 bg-[#C9A227] rounded-full flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-[#0A2342] group-hover:text-[#C9A227] transition-colors text-left">{wilaya}</div>
                          <div className="h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <div
                              className="h-full bg-[#C9A227]/60 rounded-full"
                              style={{ width: `${(count / maxCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-gray-400 ml-3 flex-shrink-0">{count} proj.</span>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => navigate("/promotions")}
                className="mt-4 w-full py-2.5 border border-[#0A2342] text-[#0A2342] rounded-xl text-xs font-semibold hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer"
              >
                {t("home.map.sidebar.seeAllWilayas")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
