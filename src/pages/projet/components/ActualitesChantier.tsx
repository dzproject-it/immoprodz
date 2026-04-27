import { useState } from "react";
import { useTranslation } from "react-i18next";

interface ActualiteChantier {
  id: string;
  titre: string;
  description: string;
  date: string;
  avancement: number;
  photos: string[];
  categorie: "Structure" | "Gros œuvre" | "Finitions" | "Viabilisation" | "Livraison";
}

const CATEGORIE_CFG: Record<ActualiteChantier["categorie"], { bg: string; text: string; icon: string }> = {
  "Structure": { bg: "bg-[#0A2342]/10", text: "text-[#0A2342]", icon: "ri-building-2-line" },
  "Gros œuvre": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-hammer-line" },
  "Finitions": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-paint-brush-line" },
  "Viabilisation": { bg: "bg-indigo-50", text: "text-indigo-700", icon: "ri-water-flash-line" },
  "Livraison": { bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", icon: "ri-key-2-line" },
};

const ACTUALITES: ActualiteChantier[] = [
  {
    id: "ac1",
    titre: "Achèvement des fondations et du sous-sol",
    description: "Les travaux de fondations sont terminés à 100%. Le radier général et les voiles de sous-sol ont été coulés selon les normes parasismiques RPA 99. L'équipe d'ingénieurs a validé la conformité de l'ensemble.",
    date: "15/01/2024",
    avancement: 35,
    photos: [
      "https://readdy.ai/api/search-image?query=construction%20site%20foundation%20concrete%20pouring%20Algeria%20residential%20building%20deep%20excavation%20workers%20reinforcement%20steel%20bars%20professional%20photography&width=600&height=400&seq=ch1a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=construction%20site%20foundation%20basement%20concrete%20walls%20Algeria%20building%20site%20reinforced%20concrete%20paraseis&width=600&height=400&seq=ch1b&orientation=landscape",
    ],
    categorie: "Structure",
  },
  {
    id: "ac2",
    titre: "Élévation du bâtiment — Niveau R+3 atteint",
    description: "Le gros œuvre avance rapidement. Les 3 premiers niveaux sont coulés, les dalles et les poteaux sont conformes aux plans d'architecture. La livraison reste prévue pour décembre 2025.",
    date: "08/03/2024",
    avancement: 55,
    photos: [
      "https://readdy.ai/api/search-image?query=construction%20site%20building%20elevation%20concrete%20floor%20slabs%20Algeria%20residential%20floors%20under%20construction%20scaffolding%20cranes%20urban&width=600&height=400&seq=ch2a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=construction%20site%20Algeria%20mid%20rise%20building%20R%203%20concrete%20structure%20columns%20beams%20formwork%20workers%20safety%20equipment&width=600&height=400&seq=ch2b&orientation=landscape",
      "https://readdy.ai/api/search-image?query=aerial%20view%20construction%20site%20building%20floors%20progress%20Algeria%20urban%20city%20environment%20residential%20complex&width=600&height=400&seq=ch2c&orientation=landscape",
    ],
    categorie: "Gros œuvre",
  },
  {
    id: "ac3",
    titre: "Réseau d'assainissement et viabilisation en cours",
    description: "Les travaux de viabilisation avancent bien. Les réseaux d'eau, électricité et assainissement ont été posés aux niveaux inférieurs. Les branchements aux réseaux publics seront effectués en mai 2024.",
    date: "22/04/2024",
    avancement: 65,
    photos: [
      "https://readdy.ai/api/search-image?query=construction%20site%20plumbing%20electrical%20wiring%20infrastructure%20Algeria%20residential%20building%20pipes%20conduits%20installation%20workers%20technical&width=600&height=400&seq=ch3a&orientation=landscape",
    ],
    categorie: "Viabilisation",
  },
  {
    id: "ac4",
    titre: "Début des travaux de finitions — 5ème et 6ème étages",
    description: "Les finitions ont débuté sur les premiers niveaux livrés. Pose des revêtements de sol en marbre et en carrelage de qualité, installation des menuiseries aluminium et pose des faux plafonds en plâtre.",
    date: "10/06/2024",
    avancement: 75,
    photos: [
      "https://readdy.ai/api/search-image?query=apartment%20interior%20finishing%20work%20Algeria%20luxury%20tiles%20marble%20floor%20installation%20workers%20quality%20residential%20building&width=600&height=400&seq=ch4a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=construction%20interior%20finishing%20aluminum%20windows%20installation%20apartment%20building%20Algeria%20premium%20residential%20quality&width=600&height=400&seq=ch4b&orientation=landscape",
    ],
    categorie: "Finitions",
  },
];

interface PhotoLightboxProps {
  photos: string[];
  initialIndex: number;
  onClose: () => void;
}

function PhotoLightbox({ photos, initialIndex, onClose }: PhotoLightboxProps) {
  const [idx, setIdx] = useState(initialIndex);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90" onClick={onClose}>
      <button
        className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
        onClick={onClose}
      >
        <i className="ri-close-line text-lg" />
      </button>
      <button
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer disabled:opacity-30"
        onClick={(e) => { e.stopPropagation(); setIdx((i) => Math.max(0, i - 1)); }}
        disabled={idx === 0}
      >
        <i className="ri-arrow-left-s-line text-xl" />
      </button>
      <img
        src={photos[idx]}
        alt={`Photo ${idx + 1}`}
        className="max-w-4xl max-h-[80vh] w-full object-contain rounded-xl mx-16"
        onClick={(e) => e.stopPropagation()}
      />
      <button
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer disabled:opacity-30"
        onClick={(e) => { e.stopPropagation(); setIdx((i) => Math.min(photos.length - 1, i + 1)); }}
        disabled={idx === photos.length - 1}
      >
        <i className="ri-arrow-right-s-line text-xl" />
      </button>
      <div className="absolute bottom-4 flex items-center gap-2">
        {photos.map((_, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setIdx(i); }}
            className={`w-2 h-2 rounded-full cursor-pointer transition-all ${i === idx ? "bg-[#C9A227] w-4" : "bg-white/40"}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function ActualitesChantier({ avancementActuel }: { avancementActuel: number }) {
  const { t } = useTranslation();
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null);
  const [expanded, setExpanded] = useState<string | null>("ac4");

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("projet.chantier.title")}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">{t("projet.chantier.subtitle")}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">{t("projet.chantier.globalProgress")}</p>
          <p className="text-2xl font-bold text-[#C9A227]">{avancementActuel}%</p>
        </div>
      </div>

      {/* Progress bar global */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-500">{t("projet.chantier.progressLabel")}</span>
          <span className="text-xs text-gray-400">{t("projet.chantier.lastUpdate")} : 10/06/2024</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-3">
          <div
            className="h-3 rounded-full transition-all duration-1000"
            style={{
              width: `${avancementActuel}%`,
              background: "linear-gradient(90deg, #0A2342 0%, #C9A227 100%)",
            }}
          />
        </div>
        <div className="flex justify-between">
          {[0, 25, 50, 75, 100].map((p) => (
            <div key={p} className="flex flex-col items-center">
              <div className={`w-2 h-2 rounded-full ${avancementActuel >= p ? "bg-[#C9A227]" : "bg-gray-200"}`} />
              <span className="text-[9px] text-gray-400 mt-0.5">{p}%</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-3 mt-4">
          {(["Structure", "Gros œuvre", "Viabilisation", "Finitions"] as const).map((cat) => {
            const cfg = CATEGORIE_CFG[cat];
            const hasUpdate = ACTUALITES.some((a) => a.categorie === cat);
            return (
              <div key={cat} className={`flex items-center gap-2 p-2.5 rounded-lg ${cfg.bg}`}>
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  <i className={`${cfg.icon} ${cfg.text} text-sm`} />
                </div>
                <div>
                  <p className={`text-[10px] font-bold ${cfg.text}`}>{cat}</p>
                  <p className="text-[9px] text-gray-400">{hasUpdate ? t("projet.chantier.updated") : t("projet.chantier.upcoming")}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline des actualités */}
      <div className="space-y-4">
        {[...ACTUALITES].reverse().map((actu, idx) => {
          const cfg = CATEGORIE_CFG[actu.categorie];
          const isExpanded = expanded === actu.id;
          const isLatest = idx === 0;

          return (
            <div key={actu.id} className={`bg-white rounded-xl border overflow-hidden transition-all ${isLatest ? "border-[#C9A227]/40" : "border-gray-100"}`}>
              {/* Header */}
              <button
                onClick={() => setExpanded(isExpanded ? null : actu.id)}
                className="w-full px-5 py-4 flex items-center gap-4 text-left cursor-pointer hover:bg-gray-50/50 transition-colors"
              >
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${cfg.bg}`}>
                  <i className={`${cfg.icon} ${cfg.text} text-lg`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-bold text-[#0A2342]">{actu.titre}</p>
                    {isLatest && (
                      <span className="text-[10px] font-bold bg-[#C9A227] text-[#0A2342] px-2 py-0.5 rounded-full whitespace-nowrap">
                        {t("projet.chantier.latest")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${cfg.bg} ${cfg.text}`}>
                      {actu.categorie}
                    </span>
                    <span className="text-xs text-gray-400">
                      <i className="ri-calendar-line mr-1" />{actu.date}
                    </span>
                    <span className="text-xs font-bold text-[#C9A227]">
                      {actu.avancement}% {t("projet.chantier.progress")}
                    </span>
                    <span className="text-xs text-gray-400">
                      {actu.photos.length} {t("projet.chantier.photos")}
                    </span>
                  </div>
                </div>
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  <i className={`ri-arrow-down-s-line text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                </div>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="px-5 pb-5">
                  <div className="h-px bg-gray-100 mb-4" />
                  <p className="text-sm text-gray-600 leading-relaxed mb-4">{actu.description}</p>

                  {/* Progress bar for this update */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs text-gray-400 whitespace-nowrap">{t("projet.chantier.atDate")}</span>
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-1.5 bg-[#C9A227] rounded-full"
                        style={{ width: `${actu.avancement}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#C9A227] whitespace-nowrap">{actu.avancement}%</span>
                  </div>

                  {/* Photos grid */}
                  <div className={`grid gap-3 ${actu.photos.length === 1 ? "grid-cols-1" : actu.photos.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                    {actu.photos.map((photo, i) => (
                      <div
                        key={i}
                        className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group"
                        onClick={() => setLightbox({ photos: actu.photos, index: i })}
                      >
                        <img src={photo} alt={`${actu.titre} — ${t("projet.chantier.photos")} ${i + 1}`} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/0 group-hover:bg-white/90 transition-all">
                            <i className="ri-zoom-in-line text-[#0A2342] opacity-0 group-hover:opacity-100 transition-opacity text-lg" />
                          </div>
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

      {lightbox && (
        <PhotoLightbox
          photos={lightbox.photos}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
