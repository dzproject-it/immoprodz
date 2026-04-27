import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Projet } from "@/mocks/projets";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { toast } from "@/hooks/useToast";

interface ProjetCardProps {
  projet: Projet;
  variant?: "light" | "dark";
}

function FavoriButton({ projetId }: { projetId: string }) {
  const { t } = useTranslation();
  const { isFavori, toggleFavori } = useFavoris();
  const fav = isFavori(projetId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavori(projetId);
    if (!fav) {
      toast(t("card.favAdded"), "success", 2800);
    } else {
      toast(t("card.favRemoved"), "info", 2500);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="absolute top-3 left-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors cursor-pointer z-10"
      title={fav ? t("card.removeFav") : t("card.addFav")}
    >
      <i className={`${fav ? "ri-heart-fill text-rose-500" : "ri-heart-line text-gray-500"} text-sm`} />
    </button>
  );
}

export function formatPrix(prix: number): string {
  if (prix >= 1000000) {
    return `${(prix / 1000000).toFixed(0)} M DA`;
  }
  return `${prix.toLocaleString("fr-DZ")} DA`;
}

const TYPE_KEY_MAP: Record<string, string> = {
  "Résidence": "promo.type.residence",
  "Immeuble": "promo.type.immeuble",
  "Lotissement": "promo.type.lotissement",
  "Local commercial": "promo.type.local",
};

const DISPO_KEY_MAP: Record<string, string> = {
  "Disponible": "promo.dispo.disponible",
  "Réservé": "promo.dispo.reserve",
  "Vendu": "promo.dispo.vendu",
};

export default function ProjetCard({ projet, variant = "light" }: ProjetCardProps) {
  const { t } = useTranslation(["home", "promotions"]);
  const isDark = variant === "dark";

  const dispoKey = DISPO_KEY_MAP[projet.disponibilite] ?? "promo.dispo.disponible";
  const typeKey = TYPE_KEY_MAP[projet.type] ?? "promo.type.residence";

  return (
    <div
      className={`rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-lg ${
        isDark ? "bg-[#0A2342]" : "bg-white border border-gray-100"
      }`}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={projet.image}
          alt={projet.nom}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <FavoriButton projetId={projet.id} />
        {projet.isNew && (
          <div className="absolute top-3 left-12 z-10">
            <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342] whitespace-nowrap">
              <i className="ri-sparkling-line text-[9px]" />
              {t("promo.card.new").toUpperCase()}
            </span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full ${
              projet.disponibilite === "Disponible"
                ? "bg-green-500/90 text-white"
                : projet.disponibilite === "Réservé"
                ? "bg-orange-400/90 text-white"
                : "bg-red-500/90 text-white"
            }`}
          >
            {t(dispoKey as any)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col">
        <span className="inline-block text-xs font-semibold text-[#C9A227] bg-[#C9A227]/10 px-3 py-1 rounded-full mb-3 self-start">
          {t(typeKey as any)}
        </span>

        <h3 className={`font-bold text-lg mb-2 leading-tight ${isDark ? "text-white" : "text-[#0A2342]"}`}>
          {projet.nom}
        </h3>

        <div className={`flex items-center gap-1.5 text-sm mb-2 ${isDark ? "text-white/60" : "text-gray-500"}`}>
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-map-pin-line text-[#C9A227]" />
          </div>
          <span>{projet.wilaya} – {projet.commune}</span>
        </div>

        {(() => {
          const dispo = projet.biens.filter((b) => b.disponibilite === "Disponible").length;
          return (
            <div className="mb-3">
              {dispo > 0 ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                  <i className="ri-key-line text-xs" />
                  {dispo} {t("promo.card.available").toLowerCase()}
                </span>
              ) : (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-400">
                  {t("promo.card.complete")}
                </span>
              )}
            </div>
          );
        })()}

        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className={`text-xs ${isDark ? "text-white/50" : "text-gray-400"}`}>
              {t("card.progress")}
            </span>
            <span className="text-xs font-semibold text-[#C9A227]">{projet.avancement}%</span>
          </div>
          <div className={`h-1.5 rounded-full ${isDark ? "bg-white/10" : "bg-gray-100"}`}>
            <div
              className="h-1.5 bg-[#C9A227] rounded-full transition-all"
              style={{ width: `${projet.avancement}%` }}
            />
          </div>
        </div>

        <div className={`text-sm mb-5 ${isDark ? "text-white/60" : "text-gray-500"}`}>
          {t("card.from")}{" "}
          <span className={`font-bold text-base ${isDark ? "text-[#C9A227]" : "text-[#0A2342]"}`}>
            {formatPrix(projet.prixMin)}
          </span>
        </div>

        <Link
          to={`/projet/${projet.id}`}
          className={`mt-auto block text-center py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isDark
              ? "bg-[#C9A227] text-[#0A2342] hover:bg-[#b8911e]"
              : "border border-[#C9A227] text-[#C9A227] hover:bg-[#C9A227] hover:text-white"
          }`}
        >
          {t("card.viewProject")}
        </Link>
      </div>
    </div>
  );
}
