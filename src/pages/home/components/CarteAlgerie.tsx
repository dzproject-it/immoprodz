import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface WilayaPoint {
  nom: string;
  projets: number;
  x: number;
  y: number;
}

const wilayasVedettes: WilayaPoint[] = [
  { nom: "Alger", projets: 48, x: 52, y: 22 },
  { nom: "Oran", projets: 31, x: 12, y: 22 },
  { nom: "Constantine", projets: 27, x: 68, y: 18 },
  { nom: "Annaba", projets: 22, x: 78, y: 14 },
  { nom: "Sétif", projets: 19, x: 62, y: 20 },
  { nom: "Blida", projets: 17, x: 49, y: 26 },
  { nom: "Tipaza", projets: 14, x: 44, y: 24 },
  { nom: "Boumerdès", projets: 12, x: 55, y: 22 },
  { nom: "Tizi Ouzou", projets: 11, x: 58, y: 20 },
  { nom: "Béjaïa", projets: 9, x: 64, y: 16 },
];

export default function CarteAlgerie() {
  const [hovered, setHovered] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleWilayaClick = (nom: string) => {
    navigate(`/promotions?wilaya=${encodeURIComponent(nom)}`);
  };

  return (
    <section className="bg-white py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div>
            <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-3">
              Géolocalisation
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] mb-5 leading-tight">
              Trouvez votre projet <br />
              <em className="text-[#C9A227] not-italic font-extrabold">partout en Algérie</em>
            </h2>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Explorez nos promotions immobilières réparties sur les 58 wilayas du pays.
              Cliquez sur une wilaya pour découvrir les projets disponibles dans votre région.
            </p>

            <div className="space-y-3">
              {wilayasVedettes.slice(0, 6).map((w) => (
                <button
                  key={w.nom}
                  onClick={() => handleWilayaClick(w.nom)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-100 hover:border-[#C9A227] hover:bg-[#C9A227]/5 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#C9A227] rounded-full" />
                    <span className="text-[#0A2342] font-medium text-sm group-hover:text-[#C9A227] transition-colors">
                      Wilaya de {w.nom}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{w.projets} projets</span>
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className="ri-arrow-right-s-line text-gray-400 group-hover:text-[#C9A227]" />
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => navigate("/promotions")}
              className="mt-6 inline-flex items-center gap-2 text-[#C9A227] font-semibold text-sm hover:underline cursor-pointer"
            >
              Voir toutes les wilayas
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-arrow-right-line" />
              </div>
            </button>
          </div>

          {/* Right: Map visual */}
          <div className="relative">
            <div className="relative bg-gradient-to-br from-[#F5F5F5] to-gray-100 rounded-2xl overflow-hidden aspect-[4/3]">
              <img
                src="https://readdy.ai/api/search-image?query=Algeria%20country%20map%20political%20regions%20minimal%20clean%20design%20dark%20blue%20gold%20highlighted%20regions%20modern%20infographic%20cartographic%20style&width=800&height=600&seq=algerie-map&orientation=landscape"
                alt="Carte de l'Algérie"
                className="w-full h-full object-cover object-top"
              />
              {/* Overlay with points */}
              <div className="absolute inset-0">
                {wilayasVedettes.map((w) => (
                  <button
                    key={w.nom}
                    onClick={() => handleWilayaClick(w.nom)}
                    onMouseEnter={() => setHovered(w.nom)}
                    onMouseLeave={() => setHovered(null)}
                    style={{ left: `${w.x}%`, top: `${w.y}%` }}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                  >
                    <div
                      className={`w-4 h-4 rounded-full border-2 border-white transition-all duration-200 ${
                        hovered === w.nom
                          ? "bg-[#C9A227] scale-150"
                          : "bg-[#C9A227]/70 scale-100"
                      }`}
                    />
                    {hovered === w.nom && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#0A2342] text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg">
                        <strong>{w.nom}</strong> – {w.projets} projets
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#0A2342]" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center gap-4 justify-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#C9A227]" />
                <span className="text-xs text-gray-500">Wilaya avec projets actifs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-300" />
                <span className="text-xs text-gray-500">Bientôt disponible</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
