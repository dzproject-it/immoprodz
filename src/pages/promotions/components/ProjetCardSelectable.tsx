import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Projet } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { toast } from "@/hooks/useToast";

interface ProjetCardSelectableProps {
  projet: Projet;
  isSelected: boolean;
  canAdd: boolean;
  onToggle: (id: string) => void;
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
      toast(t("promo.card.favorite") + " " + t("promo.card.added"), "success", 2800);
    } else {
      toast(t("promo.card.favorite") + " " + t("promo.card.removed"), "info", 2500);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="absolute top-3 left-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors cursor-pointer z-10"
      title={fav ? t("promo.card.removeFav") : t("promo.card.addFav")}
    >
      <i className={`${fav ? "ri-heart-fill text-rose-500" : "ri-heart-line text-gray-500"} text-sm`} />
    </button>
  );
}

export default function ProjetCardSelectable({ projet, isSelected, canAdd, onToggle }: ProjetCardSelectableProps) {
  const { t } = useTranslation();
  const isDisabled = !isSelected && !canAdd;

  const typeKey: Record<string, string> = {
    "Résidence": "promo.type.residence",
    "Immeuble": "promo.type.immeuble",
    "Lotissement": "promo.type.lotissement",
    "Local commercial": "promo.type.local",
  };
  const dispoKey: Record<string, string> = {
    "Disponible": "promo.dispo.disponible",
    "Réservé": "promo.dispo.reserve",
    "Vendu": "promo.dispo.vendu",
  };

  return (
    <div
      className={`relative rounded-2xl overflow-hidden flex flex-col transition-all duration-300 bg-white border-2 ${
        isSelected
          ? "border-[#C9A227] ring-2 ring-[#C9A227]/20"
          : isDisabled
          ? "border-gray-100 opacity-60"
          : "border-gray-100 hover:-translate-y-1"
      }`}
    >
      {/* Checkbox overlay */}
      <button
        onClick={() => onToggle(projet.id)}
        title={isSelected ? t("promo.compare.remove") : canAdd ? t("promo.compare.add") : t("promo.compare.max")}
        className={`absolute top-3 right-3 z-20 w-7 h-7 flex items-center justify-center rounded-lg border-2 transition-all cursor-pointer ${
          isSelected
            ? "bg-[#C9A227] border-[#C9A227]"
            : isDisabled
            ? "bg-white/80 border-gray-300 cursor-not-allowed"
            : "bg-white/90 border-gray-300 hover:border-[#C9A227]"
        }`}
      >
        {isSelected && <i className="ri-check-line text-[#0A2342] text-sm font-bold" />}
      </button>

      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={projet.image}
          alt={projet.nom}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <FavoriButton projetId={projet.id} />
        {projet.isNew && (
          <div className="absolute top-3 right-10 z-10">
            <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342] whitespace-nowrap">
              <i className="ri-sparkling-line text-[9px]" />{t("promo.card.new").toUpperCase()}
            </span>
          </div>
        )}
        <div className="absolute bottom-3 left-3">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              projet.disponibilite === "Disponible"
                ? "bg-green-500/90 text-white"
                : projet.disponibilite === "Réservé"
                ? "bg-orange-400/90 text-white"
                : "bg-red-500/90 text-white"
            }`}
          >
            {t(dispoKey[projet.disponibilite] as any)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col">
        <span className="inline-block text-xs font-semibold text-[#C9A227] bg-[#C9A227]/10 px-3 py-1 rounded-full mb-3 self-start">
          {t(typeKey[projet.type] as any)}
        </span>
        <h3 className="font-bold text-base text-[#0A2342] mb-1.5 leading-tight line-clamp-1">{projet.nom}</h3>
        <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-map-pin-line text-[#C9A227]" />
          </div>
          <span>{projet.wilaya} – {projet.commune}</span>
        </div>
        {(() => {
          const dispo = projet.biens.filter((b) => b.disponibilite === "Disponible").length;
          return dispo > 0 ? (
            <div className="flex items-center gap-1.5 mb-3">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1">
                <i className="ri-key-line text-xs" />{dispo} {t("promo.card.available").toLowerCase()}
              </span>
            </div>
          ) : (
            <div className="mb-3">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-400">{t("promo.card.complete")}</span>
            </div>
          );
        })()}

        {/* Avancement */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs text-gray-400">{t("promo.card.progress")}</span>
            <span className="text-xs font-semibold text-[#C9A227]">{projet.avancement}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-gray-100">
            <div className="h-1.5 bg-[#C9A227] rounded-full" style={{ width: `${projet.avancement}%` }} />
          </div>
        </div>

        <div className="text-sm text-gray-500 mb-5">
          {t("promo.card.from")}{" "}
          <span className="font-bold text-base text-[#0A2342]">{formatPrix(projet.prixMin)}</span>
        </div>

        <div className="mt-auto flex gap-2">
          <Link
            to={`/projet/${projet.id}`}
            className="flex-1 text-center py-2.5 rounded-xl text-sm font-semibold border border-[#C9A227] text-[#C9A227] hover:bg-[#C9A227] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {t("promo.card.viewDetails")}
          </Link>
          <button
            onClick={() => onToggle(projet.id)}
            disabled={isDisabled}
            className={`flex-1 text-center py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
              isSelected
                ? "bg-[#C9A227] text-[#0A2342]"
                : "bg-[#0A2342] text-white hover:bg-[#0d2d54]"
            }`}
          >
            {isSelected ? (
              <><i className="ri-check-line mr-1" />{t("promo.card.selected")}</>
            ) : (
              <><i className="ri-layout-column-line mr-1" />{t("promo.card.compare")}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
