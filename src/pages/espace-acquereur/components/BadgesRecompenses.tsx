import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";

const VISITES_KEY = "immopromdz_visites";
const BROCHURES_KEY = "immopromdz_brochures";
const HISTORIQUE_KEY = "immopromdz_historique_projets";
const ALERTES_KEY = "immopromdz_alertes";
const DOCUMENTS_KEY = "immopromdz_documents";
const BADGES_SEEN_KEY = "immopromdz_badges_seen";

interface Badge {
  id: string;
  nom: string;
  description: string;
  icon: string;
  couleur: string;
  bgCouleur: string;
  categorie: "exploration" | "engagement" | "dossier" | "fidélité";
  points: number;
  condition: (data: BadgeData) => boolean;
  niveau?: "bronze" | "argent" | "or";
}

interface BadgeData {
  nbFavoris: number;
  nbVisites: number;
  nbBrochures: number;
  nbConsultes: number;
  nbAlertes: number;
  nbDocuments: number;
}

const BADGES: Badge[] = [
  // Exploration
  {
    id: "premier_projet",
    nom: "Premier regard",
    description: "Vous avez consulté votre premier projet",
    icon: "ri-eye-line",
    couleur: "text-amber-600",
    bgCouleur: "bg-amber-50 border-amber-200",
    categorie: "exploration",
    points: 10,
    niveau: "bronze",
    condition: (d) => d.nbConsultes >= 1,
  },
  {
    id: "explorateur",
    nom: "Explorateur",
    description: "Vous avez consulté 3 projets ou plus",
    icon: "ri-compass-3-line",
    couleur: "text-amber-600",
    bgCouleur: "bg-amber-50 border-amber-200",
    categorie: "exploration",
    points: 25,
    niveau: "argent",
    condition: (d) => d.nbConsultes >= 3,
  },
  {
    id: "grand_explorateur",
    nom: "Grand explorateur",
    description: "Vous avez consulté 5 projets ou plus",
    icon: "ri-map-2-line",
    couleur: "text-[#C9A227]",
    bgCouleur: "bg-[#C9A227]/10 border-[#C9A227]/30",
    categorie: "exploration",
    points: 50,
    niveau: "or",
    condition: (d) => d.nbConsultes >= 5,
  },
  // Engagement
  {
    id: "premier_favori",
    nom: "Coup de cœur",
    description: "Vous avez ajouté votre premier favori",
    icon: "ri-heart-line",
    couleur: "text-rose-500",
    bgCouleur: "bg-rose-50 border-rose-200",
    categorie: "engagement",
    points: 15,
    niveau: "bronze",
    condition: (d) => d.nbFavoris >= 1,
  },
  {
    id: "collectionneur",
    nom: "Collectionneur",
    description: "Vous avez 3 projets en favoris",
    icon: "ri-heart-3-line",
    couleur: "text-rose-500",
    bgCouleur: "bg-rose-50 border-rose-200",
    categorie: "engagement",
    points: 30,
    niveau: "argent",
    condition: (d) => d.nbFavoris >= 3,
  },
  {
    id: "premiere_visite",
    nom: "Première visite",
    description: "Vous avez demandé votre première visite",
    icon: "ri-calendar-check-line",
    couleur: "text-emerald-600",
    bgCouleur: "bg-emerald-50 border-emerald-200",
    categorie: "engagement",
    points: 30,
    niveau: "argent",
    condition: (d) => d.nbVisites >= 1,
  },
  {
    id: "visiteur_assidu",
    nom: "Visiteur assidu",
    description: "Vous avez effectué 3 visites ou plus",
    icon: "ri-walk-line",
    couleur: "text-emerald-600",
    bgCouleur: "bg-emerald-50 border-emerald-200",
    categorie: "engagement",
    points: 50,
    niveau: "or",
    condition: (d) => d.nbVisites >= 3,
  },
  {
    id: "premiere_brochure",
    nom: "Bien informé",
    description: "Vous avez téléchargé votre première brochure",
    icon: "ri-file-download-line",
    couleur: "text-[#0A2342]",
    bgCouleur: "bg-[#0A2342]/5 border-[#0A2342]/15",
    categorie: "engagement",
    points: 20,
    niveau: "bronze",
    condition: (d) => d.nbBrochures >= 1,
  },
  {
    id: "premiere_alerte",
    nom: "Aux aguets",
    description: "Vous avez activé votre première alerte",
    icon: "ri-notification-3-line",
    couleur: "text-violet-600",
    bgCouleur: "bg-violet-50 border-violet-200",
    categorie: "engagement",
    points: 20,
    niveau: "bronze",
    condition: (d) => d.nbAlertes >= 1,
  },
  // Dossier
  {
    id: "dossier_partiel",
    nom: "Dossier en cours",
    description: "Vous avez uploadé au moins un document",
    icon: "ri-folder-open-line",
    couleur: "text-sky-600",
    bgCouleur: "bg-sky-50 border-sky-200",
    categorie: "dossier",
    points: 20,
    niveau: "bronze",
    condition: (d) => d.nbDocuments >= 1,
  },
  {
    id: "dossier_complet",
    nom: "Dossier complet",
    description: "Vous avez uploadé 4 documents ou plus",
    icon: "ri-shield-check-line",
    couleur: "text-sky-600",
    bgCouleur: "bg-sky-50 border-sky-200",
    categorie: "dossier",
    points: 75,
    niveau: "or",
    condition: (d) => d.nbDocuments >= 4,
  },
  // Fidélité
  {
    id: "multi_engagement",
    nom: "Acheteur sérieux",
    description: "Favoris + visite + brochure réalisés",
    icon: "ri-star-line",
    couleur: "text-[#C9A227]",
    bgCouleur: "bg-[#C9A227]/10 border-[#C9A227]/30",
    categorie: "fidélité",
    points: 100,
    niveau: "or",
    condition: (d) => d.nbFavoris >= 1 && d.nbVisites >= 1 && d.nbBrochures >= 1,
  },
  {
    id: "power_user",
    nom: "Power User",
    description: "Plus de 5 projets consultés et favoris actifs",
    icon: "ri-vip-crown-line",
    couleur: "text-[#C9A227]",
    bgCouleur: "bg-[#C9A227]/15 border-[#C9A227]/40",
    categorie: "fidélité",
    points: 150,
    niveau: "or",
    condition: (d) => d.nbConsultes >= 5 && d.nbFavoris >= 2,
  },
];

const CATEGORIES = [
  { id: "all", label: "Tous", icon: "ri-apps-line" },
  { id: "exploration", label: "Exploration", icon: "ri-compass-3-line" },
  { id: "engagement", label: "Engagement", icon: "ri-heart-line" },
  { id: "dossier", label: "Dossier", icon: "ri-folder-open-line" },
  { id: "fidélité", label: "Fidélité", icon: "ri-star-line" },
];

const NIVEAU_CONFIG = {
  bronze: { label: "Bronze", color: "text-amber-600", bg: "bg-amber-100" },
  argent: { label: "Argent", color: "text-gray-500", bg: "bg-gray-200" },
  or: { label: "Or", color: "text-[#C9A227]", bg: "bg-[#C9A227]/20" },
};

function getData(): BadgeData {
  const getArr = (key: string) => {
    try {
      const r = localStorage.getItem(key);
      return r ? JSON.parse(r) : [];
    } catch { return []; }
  };
  return {
    nbFavoris: getArr("immopromdz_favoris").length,
    nbVisites: getArr(VISITES_KEY).length,
    nbBrochures: getArr(BROCHURES_KEY).length,
    nbConsultes: getArr(HISTORIQUE_KEY).length,
    nbAlertes: getArr(ALERTES_KEY).length,
    nbDocuments: getArr(DOCUMENTS_KEY).filter((d: { statut?: string }) => d.statut === "uploaded").length,
  };
}

export default function BadgesRecompenses() {
  const { t } = useTranslation();
  const { favoris } = useFavoris();
  const [catFiltre, setCatFiltre] = useState("all");
  const [newBadge, setNewBadge] = useState<Badge | null>(null);

  const data = getData();
  data.nbFavoris = favoris.length;

  const badgesObtenu = BADGES.filter((b) => b.condition(data));
  const badgesNonObtenu = BADGES.filter((b) => !b.condition(data));
  const totalPoints = badgesObtenu.reduce((s, b) => s + b.points, 0);
  const maxPoints = BADGES.reduce((s, b) => s + b.points, 0);
  const progression = Math.round((totalPoints / maxPoints) * 100);

  // Détecte les nouveaux badges
  useEffect(() => {
    const seen: string[] = JSON.parse(localStorage.getItem(BADGES_SEEN_KEY) || "[]");
    const newOnes = badgesObtenu.filter((b) => !seen.includes(b.id));
    if (newOnes.length > 0) {
      setNewBadge(newOnes[0]);
      const updated = [...seen, ...newOnes.map((b) => b.id)];
      localStorage.setItem(BADGES_SEEN_KEY, JSON.stringify(updated));
    }
  }, []);

  const filteredObtenu = catFiltre === "all"
    ? badgesObtenu
    : badgesObtenu.filter((b) => b.categorie === catFiltre);

  const filteredNonObtenu = catFiltre === "all"
    ? badgesNonObtenu
    : badgesNonObtenu.filter((b) => b.categorie === catFiltre);

  return (
    <div className="space-y-6">
      {/* Notification nouveau badge */}
      {newBadge && (
        <div className="flex items-center gap-4 p-4 bg-[#C9A227]/10 border-2 border-[#C9A227]/40 rounded-2xl animate-pulse reveal">
          <div className={`w-12 h-12 flex items-center justify-center rounded-xl border ${newBadge.bgCouleur} flex-shrink-0`}>
            <i className={`${newBadge.icon} ${newBadge.couleur} text-xl`} />
          </div>
          <div className="flex-1">
            <p className="text-[#C9A227] font-bold text-sm">{t("acq.badges.newUnlocked")}</p>
            <p className="text-[#0A2342] font-semibold text-xs">{newBadge.nom}</p>
            <p className="text-gray-500 text-xs">{newBadge.description}</p>
          </div>
          <button
            onClick={() => setNewBadge(null)}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/50 hover:bg-white transition-colors cursor-pointer flex-shrink-0"
          >
            <i className="ri-close-line text-gray-500 text-sm" />
          </button>
        </div>
      )}

      {/* Score global */}
      <div className="bg-gradient-to-r from-[#0A2342] to-[#0d2d54] rounded-2xl p-6 text-white reveal">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/50 text-xs mb-1">{t("acq.badges.progressScore")}</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-[#C9A227]">{totalPoints}</span>
              <span className="text-white/40 text-sm mb-1">/ {maxPoints} pts</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white/50 text-xs mb-1">{t("acq.badges.earned")}</p>
            <p className="text-2xl font-black text-white">{badgesObtenu.length}<span className="text-white/40 text-base">/{BADGES.length}</span></p>
          </div>
        </div>
        <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${progression}%`, background: "linear-gradient(90deg, #C9A227, #f0c84a)" }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-white/40 mt-1">
          <span>{t("acq.badges.beginner")}</span>
          <span className="text-[#C9A227] font-semibold">{progression}%</span>
          <span>{t("acq.badges.master")}</span>
        </div>

        {/* Niveaux résumé */}
        <div className="flex gap-3 mt-4">
          {(["bronze", "argent", "or"] as const).map((niv) => {
            const count = badgesObtenu.filter((b) => b.niveau === niv).length;
            const total = BADGES.filter((b) => b.niveau === niv).length;
            const cfg = NIVEAU_CONFIG[niv];
            return (
              <div key={niv} className="flex-1 text-center bg-white/10 rounded-xl py-2.5">
                <p className={`text-sm font-black ${cfg.color}`}>{count}<span className="text-white/30 text-xs">/{total}</span></p>
                <p className="text-white/40 text-[10px]">{cfg.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filtres catégories */}
      <div className="flex gap-2 overflow-x-auto pb-1 reveal">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCatFiltre(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              catFiltre === cat.id
                ? "bg-[#0A2342] text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            <div className="w-3 h-3 flex items-center justify-center">
              <i className={cat.icon} />
            </div>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Badges obtenus */}
      {filteredObtenu.length > 0 && (
        <div className="reveal">
          <h4 className="text-xs font-bold text-[#0A2342] uppercase tracking-wider mb-3 flex items-center gap-2">
            <i className="ri-medal-line text-[#C9A227]" />
            {t("acq.badges.earned")} ({filteredObtenu.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredObtenu.map((badge) => {
              const niveauCfg = badge.niveau ? NIVEAU_CONFIG[badge.niveau] : null;
              return (
                <div
                  key={badge.id}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 ${badge.bgCouleur} relative overflow-hidden`}
                >
                  <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-white flex-shrink-0">
                    <i className={`${badge.icon} ${badge.couleur} text-xl`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-xs font-bold text-[#0A2342]">{badge.nom}</p>
                      {niveauCfg && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${niveauCfg.bg} ${niveauCfg.color}`}>
                          {niveauCfg.label}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 leading-tight">{badge.description}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className={`text-sm font-black ${badge.couleur}`}>+{badge.points}</p>
                    <p className="text-[9px] text-gray-400">pts</p>
                  </div>
                  {/* Checkmark */}
                  <div className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center bg-emerald-500 rounded-full">
                    <i className="ri-check-line text-white text-[10px]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Badges non obtenus */}
      {filteredNonObtenu.length > 0 && (
        <div className="reveal">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <i className="ri-lock-line" />
            {t("acq.badges.toUnlock")} ({filteredNonObtenu.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredNonObtenu.map((badge) => {
              const niveauCfg = badge.niveau ? NIVEAU_CONFIG[badge.niveau] : null;
              return (
                <div
                  key={badge.id}
                  className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-100 bg-gray-50 relative overflow-hidden opacity-60"
                >
                  <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-gray-200 flex-shrink-0">
                    <i className={`${badge.icon} text-gray-400 text-xl`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-xs font-bold text-gray-500">{badge.nom}</p>
                      {niveauCfg && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-200 text-gray-400">
                          {niveauCfg.label}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 leading-tight">{badge.description}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="text-sm font-black text-gray-300">+{badge.points}</p>
                    <p className="text-[9px] text-gray-300">pts</p>
                  </div>
                  <div className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center bg-gray-300 rounded-full">
                    <i className="ri-lock-line text-white text-[10px]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Prochaine étape */}
      {filteredNonObtenu.length > 0 && (
        <div className="bg-[#C9A227]/10 rounded-xl p-4 border border-[#C9A227]/20 reveal">
          <p className="text-xs font-bold text-[#0A2342] mb-2 flex items-center gap-1.5">
            <i className="ri-direction-line text-[#C9A227]" />
            {t("acq.badges.nextBadges")}
          </p>
          {filteredNonObtenu.slice(0, 2).map((badge) => (
            <div key={badge.id} className="flex items-center gap-2 mb-1.5 last:mb-0">
              <div className="w-5 h-5 flex items-center justify-center bg-[#C9A227]/20 rounded-lg flex-shrink-0">
                <i className={`${badge.icon} text-[#C9A227] text-xs`} />
              </div>
              <p className="text-xs text-gray-600 flex-1">{badge.nom} — {badge.description}</p>
              <span className="text-xs font-bold text-[#C9A227]">+{badge.points} pts</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
